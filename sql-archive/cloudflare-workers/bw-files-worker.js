// bw-files — the Broken World file gatekeeper (Cloudflare Worker)
// Bindings: BUCKET (R2 bucket: bw-files)
// Vars: SUPABASE_URL, SUPABASE_ANON_KEY (anon key is public-by-design)
// Routes:
//   POST   /upload   — members only (Supabase login token verified)
//   GET    /f/<key>  — public download/view
//   DELETE /f/<key>  — the file's owner only
// Law: uploads require a member login so the vault can't be filled by
// strangers; downloads are public for viewers. 100 MB per file max.
const MAX_BYTES = 100 * 1024 * 1024;
const BLOCKED_EXT = ['exe', 'msi', 'bat', 'sh', 'cmd', 'com', 'scr', 'ps1', 'jar'];
const ORIGINS = ['https://isaiahtobola.github.io', 'https://bwyoungbo.com', 'https://www.bwyoungbo.com'];

function corsHeaders(req) {
  const o = req.headers.get('Origin') || '';
  const ok = ORIGINS.indexOf(o) >= 0 ? o : ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': ok,
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Max-Age': '86400'
  };
}

async function who(req, env) {
  const auth = req.headers.get('Authorization') || '';
  const token = auth.replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const r = await fetch(env.SUPABASE_URL + '/auth/v1/user', {
    headers: { 'Authorization': 'Bearer ' + token, 'apikey': env.SUPABASE_ANON_KEY }
  });
  if (!r.ok) return null;
  return await r.json(); // { id, email, ... }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const C = corsHeaders(req);
    const json = (obj, status) => new Response(JSON.stringify(obj), {
      status: status || 200,
      headers: Object.assign({}, C, { 'Content-Type': 'application/json' })
    });
    if (req.method === 'OPTIONS') return new Response(null, { headers: C });

    if (url.pathname === '/') return json({ ok: true, service: 'bw-files' });

    if (url.pathname === '/upload' && req.method === 'POST') {
      const user = await who(req, env);
      if (!user) return json({ error: 'join or log in first' }, 401);
      const len = Number(req.headers.get('Content-Length') || 0);
      if (len && len > MAX_BYTES) return json({ error: 'file too large (100 MB max)' }, 413);
      const form = await req.formData();
      const file = form.get('file');
      if (!file || typeof file === 'string') return json({ error: 'no file received' }, 400);
      const raw = file.name || 'file';
      const ext = (raw.split('.').pop() || '').toLowerCase();
      if (BLOCKED_EXT.indexOf(ext) >= 0) return json({ error: 'that file type is not allowed here' }, 415);
      const safe = raw.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(-80);
      const key = user.id + '/' + Date.now() + '-' + safe;
      await env.BUCKET.put(key, file.stream(), {
        httpMetadata: { contentType: file.type || 'application/octet-stream' }
      });
      return json({ key: key, size: file.size, name: raw, content_type: file.type || '' });
    }

    if (url.pathname.indexOf('/f/') === 0) {
      const key = decodeURIComponent(url.pathname.slice(3));
      if (req.method === 'GET') {
        /* RANGE SUPPORT (Nov 15, 03:35 — the seek fix): a music
           player jumps inside a song by asking for bytes from the
           middle ("Range: bytes=..."). The first version ignored
           that and streamed from byte 0 every time, so phones —
           iOS especially — restarted the song instead of seeking.
           Now: a Range ask gets a 206 with exactly those bytes and
           a Content-Range map; a plain ask gets the whole file with
           its length and Accept-Ranges announced. */
        const head = await env.BUCKET.head(key);
        if (!head) return json({ error: 'not found' }, 404);
        const total = head.size;
        const base = Object.assign({}, C, {
          'Content-Type': (head.httpMetadata && head.httpMetadata.contentType) || 'application/octet-stream',
          'Cache-Control': 'public, max-age=3600',
          'Accept-Ranges': 'bytes'
        });
        const rm = /^bytes=(\d+)-(\d*)$/.exec((req.headers.get('Range') || '').trim());
        if (rm) {
          const start = parseInt(rm[1], 10);
          const end = rm[2] ? Math.min(parseInt(rm[2], 10), total - 1) : total - 1;
          if (start >= total || end < start) {
            return new Response(null, { status: 416, headers: Object.assign({}, C, { 'Content-Range': 'bytes */' + total }) });
          }
          const part = await env.BUCKET.get(key, { range: { offset: start, length: end - start + 1 } });
          if (!part) return json({ error: 'not found' }, 404);
          return new Response(part.body, {
            status: 206,
            headers: Object.assign({}, base, {
              'Content-Range': 'bytes ' + start + '-' + end + '/' + total,
              'Content-Length': String(end - start + 1)
            })
          });
        }
        const obj = await env.BUCKET.get(key);
        if (!obj) return json({ error: 'not found' }, 404);
        return new Response(obj.body, { headers: Object.assign({}, base, { 'Content-Length': String(total) }) });
      }
      if (req.method === 'DELETE') {
        const user = await who(req, env);
        if (!user) return json({ error: 'join or log in first' }, 401);
        if (key.indexOf(user.id + '/') !== 0) return json({ error: 'not your file' }, 403);
        await env.BUCKET.delete(key);
        return json({ ok: true });
      }
    }

    return json({ error: 'not found' }, 404);
  }
};
