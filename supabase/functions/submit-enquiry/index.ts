const allowedOrigins = [
  'https://pestdefence.in'
];
const allowedHostnames = new Set([
  'pestdefence.in'
]);

function response(
  body: Record<string, unknown>,
  status: number,
  origin: string,
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Vary': 'Origin',
    },
  });
}

Deno.serve(async (req) => {
  const requestOrigin = req.headers.get('origin');
  if (requestOrigin && !allowedOrigins.includes(requestOrigin)) {
    return new Response(JSON.stringify({ error: 'Request not allowed.' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const origin = requestOrigin || allowedOrigins[0];
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Vary': 'Origin',
      },
    });
  }
  if (req.method !== 'POST') {
    return response({ error: 'Method not allowed.' }, 405, origin);
  }

  try {
    const body = await req.json();
    const name = String(body.name ?? '').trim();
    const phone = String(body.phone ?? '').trim();
    const email = String(body.email ?? '').trim();
    const customerAddress = String(body.customer_address ?? '').trim();
    const propertyType = String(body.property_type ?? '').trim();
    const turnstileToken = String(body.turnstile_token ?? '').trim();

    if (
      !name || name.length > 120 ||
      !/^[+0-9()\-\s]{8,20}$/.test(phone) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !customerAddress || customerAddress.length > 1000 ||
      !propertyType || propertyType.length > 120
    ) {
      return response({ error: 'Please check the form details and try again.' }, 400, origin);
    }

    const turnstileSecret = Deno.env.get('TURNSTILE_SECRET_KEY');
    if (!turnstileSecret) {
      console.error('TURNSTILE_SECRET_KEY is not configured.');
      return response({ error: 'Enquiry service is not configured.' }, 500, origin);
    }
    if (!turnstileToken) {
      return response({ error: 'Complete the security check and try again.' }, 400, origin);
    }

    const verificationBody = new FormData();
    verificationBody.set('secret', turnstileSecret);
    verificationBody.set('response', turnstileToken);
    const verificationResponse = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      { method: 'POST', body: verificationBody },
    );
    if (!verificationResponse.ok) {
      console.error('Turnstile verification returned HTTP', verificationResponse.status);
      return response({ error: 'The security check could not be verified. Please try again.' }, 502, origin);
    }
    const verification = await verificationResponse.json();
    if (!verification.success || !allowedHostnames.has(verification.hostname)) {
      return response({ error: 'The security check failed. Please try again.' }, 403, origin);
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const resendKey = Deno.env.get('RESEND_API_KEY');
    const toEmail = Deno.env.get('ENQUIRY_TO_EMAIL');
    const fromEmail = Deno.env.get('ENQUIRY_FROM_EMAIL');

    if (!supabaseUrl || !serviceKey || !resendKey || !toEmail || !fromEmail) {
      console.error('One or more required function secrets are missing.');
      return response({ error: 'Enquiry service is not configured.' }, 500, origin);
    }

    const dbHeaders = {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
    };
    const insertResponse = await fetch(`${supabaseUrl}/rest/v1/enquiries`, {
      method: 'POST',
      headers: { ...dbHeaders, Prefer: 'return=representation' },
      body: JSON.stringify({
        name,
        phone,
        email,
        customer_address: customerAddress,
        property_type: propertyType,
      }),
    });
    if (!insertResponse.ok) {
      console.error('Could not save enquiry. HTTP', insertResponse.status);
      return response({ error: 'Could not save your enquiry. Please try again.' }, 500, origin);
    }

    const [enquiry] = await insertResponse.json();
    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `Website enquiry from ${name}`,
        text: [
          `Name: ${name}`,
          `Phone: ${phone}`,
          `Email: ${email}`,
          `Address: ${customerAddress}`,
          `Property type: ${propertyType}`,
          `Enquiry ID: ${enquiry.id}`,
        ].join('\n'),
      }),
    });

    const updateStatus = async (status: string, notifiedAt?: string) => {
      const params = new URLSearchParams({ id: `eq.${enquiry.id}` });
      const updateResponse = await fetch(
        `${supabaseUrl}/rest/v1/enquiries?${params.toString()}`,
        {
          method: 'PATCH',
          headers: dbHeaders,
          body: JSON.stringify({
            notification_status: status,
            ...(notifiedAt ? { notified_at: notifiedAt } : {}),
          }),
        },
      );
      if (!updateResponse.ok) {
        console.error('Could not update notification status. HTTP', updateResponse.status);
      }
    };

    if (!emailResponse.ok) {
      console.error('Resend email failed. HTTP', emailResponse.status);
      await updateStatus('failed');
      return response({ ok: true, emailSent: false }, 200, origin);
    }

    await updateStatus('sent', new Date().toISOString());
    return response({ ok: true, emailSent: true }, 200, origin);
  } catch (error) {
    console.error('Enquiry function failed.', error);
    return response({ error: 'Could not process your enquiry. Please try again.' }, 500, origin);
  }
});
