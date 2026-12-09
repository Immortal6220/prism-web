const BASE = 'https://dnevnik.edurb.ru/api/family/web/v1';

const ALLOWED_ENDPOINTS = new Set([
  'profile',
  'subject_marks',
  'marks',
  'schedule',
  'homeworks',
]);

const ALLOWED_HEADERS = [
  'authorization',
  'profile-id',
  'profile-type',
  'x-mes-roleid',
  'x-mes-subsystem',
  'accept',
];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      if (request.method !== 'GET') {
        return new Response('Method Not Allowed', { status: 405 });
      }

      const subpath = url.pathname.slice('/api/'.length).replace(/^\/+|\/+$/g, '');
      if (!ALLOWED_ENDPOINTS.has(subpath)) {
        return new Response('Endpoint not allowed', { status: 403 });
      }

      const targetUrl = `${BASE}/${subpath}${url.search}`;
      const fwdHeaders = new Headers();
      for (const name of ALLOWED_HEADERS) {
        const val = request.headers.get(name);
        if (val) fwdHeaders.set(name, val);
      }

      const resp = await fetch(targetUrl, {
        method: 'GET',
        headers: fwdHeaders,
      });

      const outHeaders = new Headers();
      outHeaders.set(
        'Content-Type',
        resp.headers.get('Content-Type') || 'application/json; charset=utf-8'
      );
      outHeaders.set('Cache-Control', 'no-store');

      return new Response(resp.body, {
        status: resp.status,
        headers: outHeaders,
      });
    }

    return env.ASSETS.fetch(request);
  },
};
