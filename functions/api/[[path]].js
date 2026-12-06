const BASE = 'https://dnevnik.edurb.ru/api/family/web/v1';

const ALLOWED_HEADERS = [
  'authorization',
  'profile-id',
  'profile-type',
  'x-mes-roleid',
  'x-mes-subsystem',
  'accept',
];

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const pathSegments = context.params.path || [];
  const subpath = Array.isArray(pathSegments)
    ? pathSegments.join('/')
    : String(pathSegments);

  if (!subpath) {
    return new Response('Missing endpoint', { status: 400 });
  }

  const targetUrl = `${BASE}/${subpath}${url.search}`;
  const fwdHeaders = new Headers();

  for (const name of ALLOWED_HEADERS) {
    const val = context.request.headers.get(name);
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
