import { createClient } from 'npm:@supabase/supabase-js@2';

const allowedOrigins = new Set([
  'https://pestdefence.in',
  'http://127.0.0.1:8765',
  'http://localhost:8765'
]);
const allowedHostnames = new Set([
  'pestdefence.in',
  '127.0.0.1',
  'localhost'
]);

function headersFor(origin: string) {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Headers': 'apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json',
    'Vary': 'Origin'
  };
  if (allowedOrigins.has(origin)) headers['Access-Control-Allow-Origin'] = origin;
  return headers;
}

function respond(body: unknown, status: number, origin: string) {
  return new Response(JSON.stringify(body), { status, headers: headersFor(origin) });
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get('origin') || '';
  if (origin && !allowedOrigins.has(origin)) {
    return new Response('Origin not allowed', { status: 403 });
  }
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: headersFor(origin) });
  }
  if (request.method !== 'POST') {
    return respond({ error: 'Method not allowed.' }, 405, origin);
  }

  let payload: Record<string, unknown>;
  try {
    payload = await request.json();
  } catch {
    return respond({ error: 'Request must contain valid JSON.' }, 400, origin);
  }

  const certificateId = String(payload.certificate_id || '').trim().toUpperCase();
  const rawPhone = String(payload.phone || '').replace(/\D/g, '');
  const turnstileToken = String(payload.turnstile_token || '');
  if (!/^[A-Z0-9][A-Z0-9/-]{2,63}$/.test(certificateId) || rawPhone.length < 10 || rawPhone.length > 13) {
    return respond({ error: 'Enter a valid certificate ID and registered mobile number.' }, 400, origin);
  }
  if (!turnstileToken) {
    return respond({ error: 'Complete the security check and try again.' }, 400, origin);
  }

  const turnstileSecret = Deno.env.get('TURNSTILE_SECRET_KEY');
  if (!turnstileSecret) {
    console.error('TURNSTILE_SECRET_KEY is not configured.');
    return respond({ error: 'The protected lookup is not configured.' }, 503, origin);
  }
  const verificationBody = new FormData();
  verificationBody.set('secret', turnstileSecret);
  verificationBody.set('response', turnstileToken);
  let verificationResponse: Response;
  try {
    verificationResponse = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: verificationBody
    });
  } catch (error) {
    console.error('Turnstile verification request failed.', error);
    return respond({ error: 'The security check could not be verified. Please try again.' }, 502, origin);
  }
  if (!verificationResponse.ok) {
    console.error('Turnstile verification returned HTTP', verificationResponse.status);
    return respond({ error: 'The security check could not be verified. Please try again.' }, 502, origin);
  }
  let verification: { success?: boolean; hostname?: string };
  try {
    verification = await verificationResponse.json();
  } catch (error) {
    console.error('Turnstile verification returned invalid JSON.', error);
    return respond({ error: 'The security check could not be verified. Please try again.' }, 502, origin);
  }
  if (!verification.success || !allowedHostnames.has(verification.hostname)) {
    return respond({ error: 'The security check failed. Please try again.' }, 403, origin);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Supabase server credentials are not configured.');
    return respond({ error: 'The protected lookup is not configured.' }, 503, origin);
  }

  try {
    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
    const { data, error } = await admin
      .from('warranty_certificates')
      .select('certificate_id, client_name, location, service_type, start_date, expiry_date, next_inspection, status, property_type, inspection_history')
      .eq('certificate_id', certificateId)
      .eq('phone', rawPhone.slice(-10))
      .maybeSingle();

    if (error) {
      console.error('Warranty certificate query failed.', error);
      return respond({ error: 'The warranty lookup could not be completed. Please try again later.' }, 500, origin);
    }
    return respond(data ? [data] : [], 200, origin);
  } catch (error) {
    console.error('Warranty certificate query failed.', error);
    return respond({ error: 'The warranty lookup could not be completed. Please try again later.' }, 500, origin);
  }
});
