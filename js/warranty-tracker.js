(function () {
  'use strict';

  var config = {
    // Configure a published CSV or JSON URL only for data that is safe to expose publicly.
    // Public Sheets can be downloaded by anyone; do not publish customer phone numbers or records there.
    googleSheetsUrl: '',
    // Point this to a Supabase Edge Function that verifies certificate_id + phone server-side
    // and returns only the matching certificate. Never query a public customer table from here.
    // Template: 'https://PROJECT.supabase.co/functions/v1/warranty-lookup'
    supabaseRestUrl: 'https://xoqgrmycmbxftbprqyql.supabase.co/functions/v1/warranty-lookup',
    // Public project key only; never put the service-role key in this file.
    supabaseAnonKey: 'sb_publishable_bvO2f03qlLgeL1H5OBZf8Q_ABRsvs8S',
    turnstileSiteKey: '0x4AAAAAAGos8bpMuU-FE-qB',
    sampleRecords: [
      {
        certificate_id: 'SPC-2026-1042',
        phone: '9000001042',
        client_name: 'Demo Homeowner',
        location: 'Beawar, Rajasthan',
        service_type: 'Post-Construction Anti-Termite Treatment',
        start_date: '2026-04-15',
        expiry_date: '2027-04-14',
        next_inspection: '2027-01-15',
        status: 'active',
        notes: 'DEMO RECORD ONLY — not a real customer certificate.',
        inspection_history: [
          { date: '2026-04-15', label: 'Initial treatment completed' },
          { date: '2026-07-15', label: 'Periodic inspection completed' }
        ],
        property_type: 'Residential home'
      },
      {
        certificate_id: 'SPC-2025-0098',
        phone: '9000000098',
        client_name: 'Demo Warehouse Ltd.',
        location: 'Jaipur, Rajasthan',
        service_type: 'Commercial Pest AMC',
        start_date: '2025-06-01',
        expiry_date: '2026-06-01',
        next_inspection: '2026-12-15',
        status: 'expired',
        notes: 'DEMO RECORD ONLY — not a real customer certificate.',
        inspection_history: [
          { date: '2025-06-01', label: 'Initial service completed' },
          { date: '2025-09-01', label: 'Periodic inspection completed' },
          { date: '2026-01-01', label: 'Periodic inspection completed' }
        ],
        property_type: 'Warehouse'
      }
    ]
  };
  var isLocalPreview = window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';
  if (isLocalPreview) {
    config.supabaseRestUrl = '';
    config.supabaseAnonKey = '';
    config.turnstileSiteKey = '';
  }

  // Required CSV columns: certificate_id, phone, client_name, location, service_type,
  // start_date, expiry_date, next_inspection, status, notes.
  // `property_type` and `inspection_history` are optional; history may be JSON in JSON data.
  var requiredColumns = [
    'certificate_id', 'phone', 'client_name', 'location', 'service_type',
    'start_date', 'expiry_date', 'next_inspection', 'status', 'notes'
  ];
  var form = document.getElementById('warranty-lookup-form');
  if (!form) return;

  var idInput = document.getElementById('warranty-id');
  var phoneInput = document.getElementById('warranty-phone');
  var result = document.getElementById('warranty-result');
  var notice = document.getElementById('warranty-notice');
  var sourceNotice = document.getElementById('warranty-source-note');
  var demoButton = document.getElementById('warranty-demo');
  var whatsappNumber = '919024362605';
  var turnstileToken = '';
  var turnstileWidgetId = null;
  var captchaContainer = null;
  var records = config.sampleRecords;

  function normalizePhone(value) {
    return String(value || '').replace(/\D/g, '').slice(-10);
  }

  function parseCsv(text) {
    var rows = [];
    var row = [];
    var field = '';
    var quoted = false;
    for (var i = 0; i < text.length; i++) {
      var char = text[i];
      if (char === '"' && quoted && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        quoted = !quoted;
      } else if (char === ',' && !quoted) {
        row.push(field);
        field = '';
      } else if ((char === '\n' || char === '\r') && !quoted) {
        if (char === '\r' && text[i + 1] === '\n') i++;
        row.push(field);
        if (row.some(function (cell) { return cell.trim(); })) rows.push(row);
        row = [];
        field = '';
      } else {
        field += char;
      }
    }
    if (field || row.length) {
      row.push(field);
      rows.push(row);
    }
    var headers = (rows.shift() || []).map(function (header) { return header.trim(); });
    if (headers.length) headers[0] = headers[0].replace(/^\uFEFF/, '');
    var missing = requiredColumns.filter(function (header) { return headers.indexOf(header) < 0; });
    if (missing.length) throw new Error('The data source is missing columns: ' + missing.join(', '));
    return rows.map(function (cells) {
      var record = {};
      headers.forEach(function (header, index) { record[header] = (cells[index] || '').trim(); });
      return record;
    });
  }

  function parseJsonData(data) {
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.data)) return data.data;
    if (data && Array.isArray(data.records)) return data.records;
    throw new Error('The JSON data source must return an array of records.');
  }

  async function loadRecords(id, phone, captcha) {
    if (config.googleSheetsUrl) {
      var response = await fetch(config.googleSheetsUrl, { credentials: 'omit' });
      if (!response.ok) throw new Error('Could not load the configured Google Sheets source.');
      var contentType = response.headers.get('content-type') || '';
      var text = await response.text();
      return contentType.indexOf('json') >= 0 || /^[\s]*[\[{]/.test(text)
        ? parseJsonData(JSON.parse(text))
        : parseCsv(text);
    }
    if (config.supabaseRestUrl) {
      var headers = { 'Content-Type': 'application/json' };
      if (config.supabaseAnonKey) headers.apikey = config.supabaseAnonKey;
      var supabaseResponse = await fetch(config.supabaseRestUrl, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({ certificate_id: id, phone: phone, turnstile_token: captcha }),
        credentials: 'omit'
      });
      if (!supabaseResponse.ok) {
        throw new Error('The protected warranty lookup failed (HTTP ' + supabaseResponse.status + '). Please try again later.');
      }
      return parseJsonData(await supabaseResponse.json());
    }
    return config.sampleRecords;
  }

  function dateValue(value) {
    var text = String(value || '').trim();
    var dayMonthYear = /^(\d{2})-(\d{2})-(\d{4})$/.exec(text);
    if (dayMonthYear) {
      var day = Number(dayMonthYear[1]);
      var month = Number(dayMonthYear[2]);
      var year = Number(dayMonthYear[3]);
      var dayMonthDate = new Date(year, month - 1, day);
      if (dayMonthDate.getFullYear() !== year || dayMonthDate.getMonth() !== month - 1 || dayMonthDate.getDate() !== day) return null;
      return dayMonthDate;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
    var parsed = new Date(text + 'T00:00:00');
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  function dateLabel(value) {
    var date = dateValue(value);
    if (!date) return 'Not available';
    return ('0' + date.getDate()).slice(-2) + '-' +
      ('0' + (date.getMonth() + 1)).slice(-2) + '-' + date.getFullYear();
  }

  function deriveStatus(record, today) {
    var expiry = dateValue(record.expiry_date);
    var nextCheck = dateValue(record.next_inspection);
    if (!expiry) {
      var storedStatus = String(record.status || '').toLowerCase();
      if (storedStatus === 'expired') return { key: 'expired', label: 'Expired' };
      if (storedStatus === 'scheduled_due' || storedStatus === 'due') return { key: 'due', label: 'Scheduled Checkup Due' };
      if (storedStatus === 'renewal_open' || storedStatus === 'renewal') return { key: 'renewal', label: 'Renewal Open' };
    }
    var daysToExpiry = expiry ? Math.ceil((expiry - today) / 86400000) : -1;
    if (daysToExpiry < 0) return { key: 'expired', label: 'Expired' };
    if (nextCheck && nextCheck <= today) return { key: 'due', label: 'Scheduled Checkup Due' };
    if (daysToExpiry <= 30) return { key: 'renewal', label: 'Renewal Open' };
    return { key: 'active', label: 'Active Warranty' };
  }

  function remainingText(expiry, today) {
    var end = dateValue(expiry);
    if (!end || end < today) return 'Coverage period has ended';
    var days = Math.ceil((end - today) / 86400000);
    if (days === 0) return 'Expires today';
    var months = Math.floor(days / 30);
    var remainingDays = days % 30;
    return (months ? months + ' month' + (months === 1 ? '' : 's') : '') +
      (months && remainingDays ? ' ' : '') +
      (remainingDays ? remainingDays + ' day' + (remainingDays === 1 ? '' : 's') : '');
  }

  function timelineItems(record, today) {
    var history = record.inspection_history;
    if (typeof history === 'string') {
      try {
        history = JSON.parse(history);
      } catch (error) {
        throw new Error('Inspection history data is invalid. Please contact Pest Defence.');
      }
    }
    if (history != null && !Array.isArray(history)) {
      throw new Error('Inspection history must be a list of dated service entries.');
    }
    if (!history) history = [];
    var items = [{ date: record.start_date, label: 'Initial treatment completed' }];
    history.forEach(function (event) {
      if (event && event.date && event.date !== record.start_date) {
        items.push({ date: event.date, label: event.label || 'Periodic inspection completed' });
      }
    });
    if (record.next_inspection) {
      var isPast = dateValue(record.next_inspection) < today;
      items.push({
        date: record.next_inspection,
        label: isPast ? 'Scheduled checkup date (past)' : 'Next scheduled checkup',
        upcoming: !isPast
      });
    }
    return items.sort(function (a, b) { return (dateValue(a.date) || 0) - (dateValue(b.date) || 0); });
  }

  function addDetail(list, label, value) {
    var wrapper = document.createElement('div');
    wrapper.className = 'warranty-detail';
    var term = document.createElement('dt');
    term.textContent = label;
    var description = document.createElement('dd');
    description.textContent = value || 'Not available';
    wrapper.append(term, description);
    list.appendChild(wrapper);
  }

  function render(record) {
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var status = deriveStatus(record, today);
    result.replaceChildren();
    result.hidden = false;
    result.className = 'warranty-dashboard';
    var header = document.createElement('div');
    header.className = 'warranty-dashboard-head';
    var title = document.createElement('h2');
    title.textContent = 'Warranty status';
    var badge = document.createElement('span');
    badge.className = 'warranty-badge warranty-' + status.key;
    badge.textContent = status.label;
    header.append(title, badge);
    var details = document.createElement('dl');
    details.className = 'warranty-details';
    addDetail(details, 'Certificate number', record.certificate_id);
    addDetail(details, 'Client / organization', record.client_name);
    addDetail(details, 'Property type', record.property_type || 'Not specified');
    addDetail(details, 'Property city', record.location);
    addDetail(details, 'Service treated', record.service_type);
    addDetail(details, 'Treatment date', dateLabel(record.start_date));
    addDetail(details, 'Valid until', dateLabel(record.expiry_date));
    addDetail(details, 'Remaining coverage', remainingText(record.expiry_date, today));
    var timelineHeading = document.createElement('h3');
    timelineHeading.textContent = 'Inspection & service timeline';
    var timeline = document.createElement('ol');
    timeline.className = 'warranty-timeline';
    timelineItems(record, today).forEach(function (item) {
      var li = document.createElement('li');
      if (item.upcoming) li.className = 'upcoming';
      var strong = document.createElement('strong');
      strong.textContent = item.label;
      var date = document.createElement('span');
      date.textContent = dateLabel(item.date);
      li.append(strong, date);
      timeline.appendChild(li);
    });
    var actions = document.createElement('div');
    actions.className = 'warranty-actions';
    var issue = document.createElement('a');
    issue.className = 'btn';
    issue.href = 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent(
      'Warranty checkup / service issue\nCertificate ID: ' + record.certificate_id
    );
    issue.target = '_blank';
    issue.rel = 'noopener';
    issue.textContent = 'Report Issue / Book Free Warranty Checkup';
    var print = document.createElement('button');
    print.className = 'btn dk';
    print.type = 'button';
    print.textContent = 'Print Digital Status';
    print.addEventListener('click', function () { window.print(); });
    actions.append(issue, print);
    result.append(header, details, timelineHeading, timeline, actions);
    if (String(record.notes || '').indexOf('DEMO RECORD ONLY') >= 0) {
      var demo = document.createElement('p');
      demo.className = 'warranty-demo-warning';
      demo.textContent = record.notes;
      result.appendChild(demo);
    }
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function lookup(id, phone, useDemo, captcha) {
    notice.hidden = true;
    notice.textContent = '';
    result.hidden = true;
    var normalizedId = String(id || '').trim().toUpperCase();
    var mobile = normalizePhone(phone);
    if (!normalizedId) throw new Error('Enter the certificate ID.');
    if (mobile.length < 10) throw new Error('Enter the registered 10-digit mobile number.');
    try {
      if (useDemo) records = config.sampleRecords;
      else if (config.googleSheetsUrl) records = await loadRecords(id, phone);
      else if (config.supabaseRestUrl) {
        if (!config.turnstileSiteKey) throw new Error('The protected lookup is not fully configured. Please contact Pest Defence.');
        if (!captcha) throw new Error('Complete the security check before checking a certificate.');
        records = await loadRecords(id, phone, captcha);
      }
      else records = config.sampleRecords;
    } catch (error) {
      sourceNotice.hidden = false;
      sourceNotice.textContent = error.message + ' Demo lookup remains available with the button below.';
      throw error;
    }
    var serverVerified = !useDemo && !config.googleSheetsUrl && Boolean(config.supabaseRestUrl);
    var match = records.find(function (record) {
      return String(record.certificate_id || '').trim().toUpperCase() === normalizedId &&
        (serverVerified || normalizePhone(record.phone) === mobile);
    });
    if (!match) throw new Error('No matching certificate was found. Check both fields or contact Pest Defence for help.');
    if (!dateValue(match.start_date) || !dateValue(match.expiry_date)) {
      throw new Error('The certificate has invalid treatment or expiry dates. Please contact Pest Defence.');
    }
    render(match);
  }

  function initializeTurnstile() {
    if (!config.supabaseRestUrl) return;
    captchaContainer = document.createElement('div');
    captchaContainer.className = 'warranty-captcha';
    captchaContainer.id = 'warranty-captcha';
    var submitButton = form.querySelector('button[type="submit"]');
    form.insertBefore(captchaContainer, submitButton);
    if (!config.turnstileSiteKey) {
      sourceNotice.hidden = false;
      sourceNotice.textContent = 'Protected lookup is configured but its security-check site key is missing.';
      return;
    }
    var script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.onload = function () {
      if (!window.turnstile) {
        sourceNotice.hidden = false;
        sourceNotice.textContent = 'The security check could not be loaded. Please try again later.';
        return;
      }
      turnstileWidgetId = window.turnstile.render(captchaContainer, {
        sitekey: config.turnstileSiteKey,
        callback: function (token) { turnstileToken = token; },
        'expired-callback': function () { turnstileToken = ''; },
        'error-callback': function () {
          turnstileToken = '';
          sourceNotice.hidden = false;
          sourceNotice.textContent = 'The security check encountered an error. Please try again.';
        }
      });
    };
    script.onerror = function () {
      sourceNotice.hidden = false;
      sourceNotice.textContent = 'The security check could not be loaded. Please try again later.';
    };
    document.head.appendChild(script);
  }

  initializeTurnstile();
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    lookup(idInput.value, phoneInput.value, false, turnstileToken).catch(function (error) {
      notice.hidden = false;
      notice.textContent = error.message || 'The warranty lookup could not be completed.';
    }).finally(function () {
      turnstileToken = '';
      if (window.turnstile && turnstileWidgetId !== null) window.turnstile.reset(turnstileWidgetId);
    });
  });
  demoButton.addEventListener('click', function () {
    idInput.value = config.sampleRecords[0].certificate_id;
    phoneInput.value = config.sampleRecords[0].phone;
    lookup(idInput.value, phoneInput.value, true).catch(function (error) {
      notice.hidden = false;
      notice.textContent = error.message || 'The demo certificate could not be shown.';
    });
  });
  if (isLocalPreview) {
    sourceNotice.hidden = false;
    sourceNotice.textContent = 'Local preview: only fictional demo certificates are available. Use the live website for real warranty lookups.';
  } else if (!config.googleSheetsUrl && !config.supabaseRestUrl) {
    sourceNotice.hidden = false;
    sourceNotice.textContent = 'Demo mode: sample certificates only. Configure a protected production lookup before accepting real customer records.';
  }
})();
