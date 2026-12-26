const ALLOWED_ORIGINS = new Set(['https://ishworgupta.com.np', 'https://www.ishworgupta.com.np']);

function jsonResponse(data, status, cors) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

async function saveInquiryToSupabase(env, data) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return { configured: false, saved: false };
  }

  const baseUrl = env.SUPABASE_URL.endsWith('/') ? env.SUPABASE_URL.slice(0, -1) : env.SUPABASE_URL;
  const response = await fetch(baseUrl + '/rest/v1/contact_inquiries', {
    method: 'POST',
    headers: {
      'apikey': env.SUPABASE_SERVICE_ROLE_KEY,
      'Authorization': 'Bearer ' + env.SUPABASE_SERVICE_ROLE_KEY,
      'Content-Type': 'application/json',
      'Prefer': 'return=minimal'
    },
    body: JSON.stringify({
      sender_name: String(data.name || '').trim().slice(0, 100),
      sender_email: String(data.email || '').trim().toLowerCase().slice(0, 254),
      subject: String(data.subject || 'Portfolio contact').trim().slice(0, 120),
      message: String(data.message || '').trim().slice(0, 5000),
      status: 'new',
      source: 'portfolio',
      email_verified_at: new Date().toISOString()
    })
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error('Supabase insert failed (' + response.status + '): ' + detail.slice(0, 500));
  }
  return { configured: true, saved: true };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowedOrigin = ALLOWED_ORIGINS.has(origin) ? origin : 'https://ishworgupta.com.np';
    const cors = {
      'Access-Control-Allow-Origin': allowedOrigin,
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin'
    };

    if (request.method === 'OPTIONS') {
      if (!ALLOWED_ORIGINS.has(origin)) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: cors });
    }

    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return jsonResponse({ success: false, message: 'Origin not allowed.' }, 403, cors);
    }

    if (request.method !== 'POST') {
      return jsonResponse({ success: true, service: 'Portfolio Contact API' }, 200, cors);
    }

    if (!env.GAS_WEB_APP_URL) {
      return jsonResponse({ success: false, message: 'Contact service is not configured.' }, 503, cors);
    }

    try {
      const body = await request.text();
      let payload;
      try {
        payload = JSON.parse(body);
      } catch {
        return jsonResponse({ success: false, message: 'Invalid request body.' }, 400, cors);
      }

      const upstream = await fetch(env.GAS_WEB_APP_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        redirect: 'follow'
      });
      const upstreamText = await upstream.text();
      let result;
      try {
        result = JSON.parse(upstreamText);
      } catch {
        return jsonResponse({ success: false, message: 'The email service returned an invalid response.' }, 502, cors);
      }

      if (!upstream.ok) {
        return jsonResponse({ success: false, message: result.message || 'The email service could not complete the request.' }, 502, cors);
      }

      if (payload.action === 'sendMessage' && result.success) {
        try {
          const archive = await saveInquiryToSupabase(env, payload);
          if (archive.configured) result.archiveSaved = archive.saved;
        } catch (archiveError) {
          // Email delivery has already succeeded. Keep that success and report the archive issue separately.
          result.archiveSaved = false;
          result.archiveWarning = 'Message delivered, but the inquiry could not be saved to the dashboard.';
        }
      }

      return jsonResponse(result, 200, cors);
    } catch (error) {
      return jsonResponse({ success: false, message: 'Could not reach the contact service.' }, 502, cors);
    }
  }
};
