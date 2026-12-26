const ALLOWED_ORIGINS = new Set(['https://ishworgupta.com.np', 'https://www.ishworgupta.com.np']);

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
      return new Response(JSON.stringify({ success: false, message: 'Origin not allowed.' }), {
        status: 403,
        headers: { ...cors, 'Content-Type': 'application/json' }
      });
    }

    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ success: true, service: 'Portfolio Contact API' }), {
        headers: { ...cors, 'Content-Type': 'application/json' }
      });
    }

    if (!env.GAS_WEB_APP_URL) {
      return new Response(JSON.stringify({ success: false, message: 'Contact service is not configured.' }), {
        status: 503,
        headers: { ...cors, 'Content-Type': 'application/json' }
      });
    }

    try {
      const body = await request.text();
      const upstream = await fetch(env.GAS_WEB_APP_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        redirect: 'follow'
      });
      const result = await upstream.text();
      return new Response(result, {
        status: upstream.ok ? 200 : 502,
        headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
      });
    } catch (error) {
      return new Response(JSON.stringify({ success: false, message: 'Could not reach the email service.' }), {
        status: 502,
        headers: { ...cors, 'Content-Type': 'application/json' }
      });
    }
  }
};
