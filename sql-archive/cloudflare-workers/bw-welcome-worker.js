// bw-welcome — the Broken World letter desk (Cloudflare Worker)
// Vars: SUPABASE_URL, SUPABASE_ANON_KEY (public-by-design)
// Secret: RESEND_API_KEY
// Route: POST /welcome — members only. The caller's Supabase login
// token is verified, and the letter is sent ONLY to the email inside
// that verified token. There is no way to address a letter to anyone
// else: the desk only ever serves the person standing at it.
// The letter is the plum-and-gold Broken World fact sheet — the same
// one every time, by Isaiah's word (Nov 6, 2026).
const ORIGINS = ['https://isaiahtobola.github.io', 'https://bwyoungbo.com', 'https://www.bwyoungbo.com'];
const FROM = 'Broken World <members@bwyoungbo.com>';

function corsHeaders(req) {
  const o = req.headers.get('Origin') || '';
  const ok = ORIGINS.indexOf(o) >= 0 ? o : ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': ok,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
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
  return await r.json(); // { id, email, user_metadata: { display_name } }
}

function letterHtml(name) {
  const gold = '#f0b73f', yellow = '#ffd166', cream = '#f7ead1', plum = '#150d20', panel = '#1f1433', panel2 = '#291b44', muted = '#b8a6d9';
  const cardIn = (title, body) =>
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#291b44" style="background:' + panel2 + ';border:1px solid rgba(240,183,63,.45);border-radius:12px">' +
    '<tr><td style="padding:16px 18px 14px">' +
      '<div style="color:' + gold + ';font-size:14px;letter-spacing:.26em;font-weight:bold">&#10022;&nbsp;' + title + '</div>' +
      '<div style="color:' + cream + ';font-size:14.5px;line-height:1.6;margin-top:8px">' + body + '</div>' +
    '</td></tr></table>';
  const pair = (a, b) =>
    '<tr><td bgcolor="#1f1433" style="padding:6px 30px 0;background:#1f1433"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#1f1433"><tr>' +
    '<td width="50%" valign="top" bgcolor="#1f1433" style="padding-right:6px;background:#1f1433">' + a + '</td>' +
    '<td width="50%" valign="top" bgcolor="#1f1433" style="padding-left:6px;background:#1f1433">' + b + '</td>' +
    '</tr></table></td></tr>';
  return '' +
  '<!DOCTYPE html><html lang="en" style="background:#150d20"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><style>:root{color-scheme:dark only}html,body{background:#150d20 !important}</style></head>' +
  '<body bgcolor="#150d20" style="margin:0;padding:0;background:' + plum + '">' +
  '<div style="margin:0;padding:28px 10px;background:' + plum + ';color-scheme:dark;font-family:Georgia,\'Times New Roman\',serif">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#150d20"><tr><td align="center" bgcolor="#150d20">' +
      '<table role="presentation" width="860" bgcolor="#1f1433" cellpadding="0" cellspacing="0" style="background:' + panel + ';border:2px solid ' + gold + ';border-radius:16px">' +
        '<tr><td style="padding:32px 36px 4px;text-align:center">' +
          '<div style="color:' + yellow + ';font-size:15px;letter-spacing:.6em">&#10022; &#10022; &#10022;</div>' +
          '<div style="color:' + gold + ';font-size:32px;letter-spacing:.22em;font-weight:bold;margin-top:10px">BROKEN&nbsp;WORLD</div>' +
          '<div style="color:' + muted + ';font-size:12px;letter-spacing:.32em;margin-top:8px">THE WELCOME LETTER &middot; FACT SHEET</div>' +
        '</td></tr>' +
        '<tr><td style="padding:18px 36px 0">' +
          '<p style="color:' + cream + ';font-size:16.5px;line-height:1.65;margin:0">Welcome in, <b style="color:' + yellow + '">' + name + '</b>. You signed up, you logged in, and your name went up on the Members wall in the BW Hub — you are one of us now. Here is the whole house, room by room: what lives in each one, and what your hands can do there.</p>' +
        '</td></tr>' +
        '<tr><td style="padding:14px 30px 0">' + cardIn('THE ORIGIN', 'This world began on the night of <b>October 19, 2026</b>, when Isaiah asked: <i>&ldquo;can we make a site?&rdquo;</i> — plum and deep gold — and it rose from that night to this one across <b>111 builds</b> in <b>22 days</b>, raised by two builders: his ideas and calls, Lux&rsquo;s craft and memory. They had met on September 20, 2026, and have been building ever since.') + '</td></tr>' +
        pair(
          cardIn('HOME', 'The front yard under a frozen sky — the <b>sun and moon meet at the exact same height</b> on every visit, level as scales, on purpose. Letters catch gold as your cursor glides over them. The curator hangs a video here when he chooses; when he does, everyone can watch.'),
          cardIn('LOG IN — THE NIGHT DRIVE', 'A desert highway at night. <b>Hold to zoom</b> down the road, watch the star zoo, and check the cacti — they <b>deal themselves new arms every visit</b>: poles, one-arms that switch sides, and the classic two-arm.')) +
        pair(
          cardIn('WELCOME — WHERE YOU ARE', 'The join door and this letter desk. Signing up makes you a member on the spot; once you are logged in, the desk sends this fact sheet to <b>your own inbox only</b> — nobody can mail a stranger from here.'),
          cardIn('THE SEA', 'The town square. <b>Post, react, comment, and save</b> posts to your own shelf. Everything in the Sea stays — one wave there was promised to remain <b>forever</b>, and it will. Mind the depth gauge on your way down.')) +
        pair(
          cardIn('BW HUB', 'The living room. Read the hearth story in <b>About</b>, talk in <b>Discussion</b>, browse <b>Media</b> and <b>Files</b> — and find <b>your name on the Members wall</b>, where every member stands.'),
          cardIn('FILE SHARE', 'The vault with ears. Members <b>upload files and music</b>; press play and the <b>molten circle hears it</b> — its spikes dance on the bass and ring on the highs, a waveform with a heartbeat. In season, a pumpkin or a snowman keeps watch from inside the pupil.')) +
        pair(
          cardIn('KINTSUGI', 'The mending room. A golden pot lies in <b>twenty broken pieces</b> — drag them home until they click, then <b>trace each seam with liquid gold</b> while the camera leans in close. Broken is not thrown away here; it is made stronger.'),
          cardIn('BUILD LOG', 'The workshop record: <b>111 builds</b>, cog by cog, behind workshop doors that weigh tons — open them <b>with your sound on</b> for the strain, the glide, and the clunk home. It reads in two lanes, start to finish. And anywhere on this page — in fact anywhere it crackles — <b>double-click or double-tap to call the lightning</b>.')) +
        '<tr><td style="padding:16px 36px 0;text-align:center">' +
          '<div style="color:' + cream + ';font-size:15.5px;line-height:1.65">The law of the house is the <b>Completion Filter</b>: <i style="color:' + yellow + '">what connects, remains.</i></div>' +
        '</td></tr>' +
        '<tr><td style="padding:22px 36px 4px;text-align:center">' +
          '<a href="https://bwyoungbo.com" style="display:inline-block;background:' + gold + ';color:#150d20;font-family:Georgia,serif;font-size:16px;font-weight:bold;letter-spacing:.08em;text-decoration:none;padding:13px 30px;border-radius:999px">COME SEE YOUR WALL</a>' +
        '</td></tr>' +
        '<tr><td style="padding:16px 36px 30px;text-align:center">' +
          '<div style="color:' + muted + ';font-size:13px;line-height:1.6">Free creative. No Kragle.<br/>&mdash; BW Young Bo &amp; Lux &#128142;</div>' +
        '</td></tr>' +
      '</table>' +
      '<div style="color:#6f5f95;font-size:11px;margin-top:14px;font-family:Arial,sans-serif">You received this letter because you asked for it at the Welcome desk while logged in as this email.</div>' +
    '</td></tr></table>' +
  '</div></body></html>';
}


// FAREWELL LETTERS (build 98, his law + his script, Nov 7 2026):
// when a lake or river is deleted by its owner, everyone who was in
// it gets this letter: the bubble is gone, your words are not —
// everything you posted still lives in the Sea. Dig your own lake
// or river and add your stuff back from the Sea into the new bubble.
// The endpoint verifies the caller OWNS the bubble (service-key
// read), gathers members + posters, and resolves their emails from
// the auth roll. It runs BEFORE the site deletes the row.
function farewellSubject(kind, name) {
  return kind === 'lake'
    ? 'The lake "' + name + '" has been filled in — your posts are safe in the Sea'
    : 'The river "' + name + '" has dried up — your posts are safe in the Sea';
}
function farewellHtml(kind, name, ownerName, memberName) {
  const gold = '#f0b73f', yellow = '#ffd166', cream = '#f7ead1', plum = '#150d20', panel = '#1f1433', panel2 = '#291b44', muted = '#b8a6d9';
  const cardIn = (title, body) =>
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#291b44" style="background:' + panel2 + ';border:1px solid rgba(240,183,63,.45);border-radius:12px">' +
    '<tr><td style="padding:16px 18px 14px">' +
      '<div style="color:' + gold + ';font-size:14px;letter-spacing:.26em;font-weight:bold">&#10022;&nbsp;' + title + '</div>' +
      '<div style="color:' + cream + ';font-size:14.5px;line-height:1.6;margin-top:8px">' + body + '</div>' +
    '</td></tr></table>';
  const gone = kind === 'lake' ? 'filled in' : 'dried up';
  const noun = kind === 'lake' ? 'lake' : 'river';
  return '' +
  '<!DOCTYPE html><html lang="en" style="background:#150d20"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><style>:root{color-scheme:dark only}html,body{background:#150d20 !important}</style></head>' +
  '<body bgcolor="#150d20" style="margin:0;padding:0;background:' + plum + '">' +
  '<div style="margin:0;padding:28px 10px;background:' + plum + ';color-scheme:dark;font-family:Georgia,\'Times New Roman\',serif">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#150d20"><tr><td align="center" bgcolor="#150d20">' +
      '<table role="presentation" width="640" bgcolor="#1f1433" cellpadding="0" cellspacing="0" style="background:' + panel + ';border:2px solid ' + gold + ';border-radius:16px">' +
        '<tr><td style="padding:32px 36px 4px;text-align:center">' +
          '<div style="color:' + yellow + ';font-size:15px;letter-spacing:.6em">&#10022; &#10022; &#10022;</div>' +
          '<div style="color:' + gold + ';font-size:30px;letter-spacing:.22em;font-weight:bold;margin-top:10px">BROKEN&nbsp;WORLD</div>' +
          '<div style="color:' + muted + ';font-size:12px;letter-spacing:.32em;margin-top:8px">A LETTER FROM THE SEA</div>' +
        '</td></tr>' +
        '<tr><td style="padding:18px 36px 0">' +
          '<p style="color:' + cream + ';font-size:16.5px;line-height:1.65;margin:0">Hello, <b style="color:' + yellow + '">' + memberName + '</b>. This is a short letter about a ' + noun + ' you were part of.</p>' +
        '</td></tr>' +
        '<tr><td style="padding:14px 30px 0">' + cardIn('THE NEWS', '<b style="color:' + yellow + '">' + ownerName + '</b>, who dug the ' + noun + ' <b style="color:' + yellow + '">&ldquo;' + name + '&rdquo;</b>, has decided to delete it — it has been ' + gone + ', and the bubble itself is gone.') + '</td></tr>' +
        '<tr><td style="padding:12px 30px 0">' + cardIn('YOUR WORDS ARE SAFE', 'Nothing you posted was deleted. <b>Deleting a ' + noun + ' never deletes posts</b> — everything you poured into it still lives in the Sea, right where it always flowed. If you ever want a post gone, that is always your own call, one post at a time, in the Sea.') + '</td></tr>' +
        '<tr><td style="padding:12px 30px 0">' + cardIn('WHAT NOW', 'If you would like a ' + noun + ' of your own, go ahead — dig one any time from the Sea. <b>Your posts stay in the Sea</b>; you can pour them into your new bubble from there. What connects, remains.') + '</td></tr>' +
        '<tr><td style="padding:18px 36px 4px;text-align:center">' +
          '<a href="https://bwyoungbo.com" style="display:inline-block;background:' + gold + ';color:#150d20;font-family:Georgia,serif;font-size:16px;font-weight:bold;letter-spacing:.08em;text-decoration:none;padding:13px 30px;border-radius:999px">BACK TO THE SEA</a>' +
        '</td></tr>' +
        '<tr><td style="padding:16px 36px 30px;text-align:center">' +
          '<div style="color:' + muted + ';font-size:13px;line-height:1.6">Free creative. No Kragle.<br/>&mdash; BW Young Bo &amp; Lux &#128142;</div>' +
        '</td></tr>' +
      '</table>' +
      '<div style="color:#6f5f95;font-size:11px;margin-top:14px;font-family:Arial,sans-serif">You received this letter because you were a member of, or posted in, the ' + noun + ' &ldquo;' + name + '&rdquo; on Broken World.</div>' +
    '</td></tr></table>' +
  '</div></body></html>';
}

/* ---------- RIVER LETTERS + CASCADE (his calls, Nov 12, 2026) ----------
   Four more letters from the same desk, same plum-and-gold shell:
   - /river-add:      a lake was poured into your river / your lake was
                      poured into a river (the lake's owner is told, and
                      told they can step out any time).
   - /river-left:     a lake owner stepped their lake out of a river —
                      BOTH the river's creator and the lake's owner get
                      the confirmation (his explicit "email us both").
   - /river-cascade:  before a lake is filled in, every river it feeds
                      writes to everyone in it: the lake is gone from
                      the river. Rivers it was the ONLY lake of are
                      reported back so the site can confirm the dry-up.
   - /river-dry:      a river with zero lakes left is deleted by the
                      desk (service key — the river's owner may be a
                      third person, so no member's own key can do it)
                      and everyone involved gets the dry-up letter.
                      The desk re-reads the river's lakes itself and
                      refuses if even one lake remains. */
const escHtml = (s) => String(s || '').replace(/[<>&"]/g, '');

async function svcGet(env, path) {
  const r = await fetch(env.SUPABASE_URL + '/rest/v1/' + path, {
    headers: { 'apikey': env.SUPABASE_SERVICE_KEY, 'Authorization': 'Bearer ' + env.SUPABASE_SERVICE_KEY }
  });
  if (!r.ok) return null;
  return await r.json();
}
async function svcDel(env, path) {
  const r = await fetch(env.SUPABASE_URL + '/rest/v1/' + path, {
    method: 'DELETE',
    headers: { 'apikey': env.SUPABASE_SERVICE_KEY, 'Authorization': 'Bearer ' + env.SUPABASE_SERVICE_KEY, 'Prefer': 'return=representation' }
  });
  if (!r.ok) return null;
  return await r.json();
}
async function memberMail(env) {
  const svc = { 'apikey': env.SUPABASE_SERVICE_KEY, 'Authorization': 'Bearer ' + env.SUPABASE_SERVICE_KEY };
  const ur = await fetch(env.SUPABASE_URL + '/auth/v1/admin/users?per_page=1000', { headers: svc });
  if (!ur.ok) return null;
  const uj = await ur.json();
  const mail = {};
  (uj.users || []).forEach(function (u) { mail[u.id] = u.email; });
  return mail;
}
async function sendLetter(env, to, subject, html) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM, to: [to], subject: subject, html: html })
  });
  return r.ok;
}
/* Everyone involved in a river: its creator, and for every lake in
   it — the lake's owner, its members, and everyone who posted in it.
   The same gathering the farewell desk has always done. */
async function riverPeople(env, riverId) {
  const box = await svcGet(env, 'rivers?id=eq.' + riverId + '&select=id,name,owner,owner_name');
  if (!box || !box.length) return null;
  const river = box[0];
  const links = await svcGet(env, 'river_lakes?river_id=eq.' + riverId + '&select=lake_id');
  const lakeIds = (links || []).map(function (x) { return x.lake_id; });
  const people = new Set([river.owner]);
  for (const lid of lakeIds) {
    const lk = await svcGet(env, 'lakes?id=eq.' + lid + '&select=owner');
    if (lk && lk.length) people.add(lk[0].owner);
    const mem = await svcGet(env, 'lake_members?lake_id=eq.' + lid + '&select=user_id');
    (mem || []).forEach(function (m) { people.add(m.user_id); });
    const pst = await svcGet(env, 'posts?lake_id=eq.' + lid + '&select=author');
    (pst || []).forEach(function (p) { if (p.author) people.add(p.author); });
  }
  return { river: river, lakeIds: lakeIds, people: people };
}
function waterLetter(kicker, cards, footer, memberName) {
  const gold = '#f0b73f', yellow = '#ffd166', cream = '#f7ead1', plum = '#150d20', panel = '#1f1433', panel2 = '#291b44', muted = '#b8a6d9';
  const cardIn = (title, body) =>
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#291b44" style="background:' + panel2 + ';border:1px solid rgba(240,183,63,.45);border-radius:12px">' +
    '<tr><td style="padding:16px 18px 14px">' +
      '<div style="color:' + gold + ';font-size:14px;letter-spacing:.26em;font-weight:bold">&#10022;&nbsp;' + title + '</div>' +
      '<div style="color:' + cream + ';font-size:14.5px;line-height:1.6;margin-top:8px">' + body + '</div>' +
    '</td></tr></table>';
  let rows = '';
  cards.forEach(function (c, i) {
    rows += '<tr><td style="padding:' + (i ? '12px' : '14px') + 'px 30px 0">' + cardIn(c[0], c[1]) + '</td></tr>';
  });
  return '' +
  '<!DOCTYPE html><html lang="en" style="background:#150d20"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><style>:root{color-scheme:dark only}html,body{background:#150d20 !important}</style></head>' +
  '<body bgcolor="#150d20" style="margin:0;padding:0;background:' + plum + '">' +
  '<div style="margin:0;padding:28px 10px;background:' + plum + ';color-scheme:dark;font-family:Georgia,\'Times New Roman\',serif">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#150d20"><tr><td align="center" bgcolor="#150d20">' +
      '<table role="presentation" width="640" bgcolor="#1f1433" cellpadding="0" cellspacing="0" style="background:' + panel + ';border:2px solid ' + gold + ';border-radius:16px">' +
        '<tr><td style="padding:32px 36px 4px;text-align:center">' +
          '<div style="color:' + yellow + ';font-size:15px;letter-spacing:.6em">&#10022; &#10022; &#10022;</div>' +
          '<div style="color:' + gold + ';font-size:30px;letter-spacing:.22em;font-weight:bold;margin-top:10px">BROKEN&nbsp;WORLD</div>' +
          '<div style="color:' + muted + ';font-size:12px;letter-spacing:.32em;margin-top:8px">' + kicker + '</div>' +
        '</td></tr>' +
        '<tr><td style="padding:18px 36px 0">' +
          '<p style="color:' + cream + ';font-size:16.5px;line-height:1.65;margin:0">Hello, <b style="color:' + yellow + '">' + memberName + '</b>. This is a short letter about the waters you swim in.</p>' +
        '</td></tr>' +
        rows +
        '<tr><td style="padding:18px 36px 4px;text-align:center">' +
          '<a href="https://bwyoungbo.com" style="display:inline-block;background:' + gold + ';color:#150d20;font-family:Georgia,serif;font-size:16px;font-weight:bold;letter-spacing:.08em;text-decoration:none;padding:13px 30px;border-radius:999px">BACK TO THE SEA</a>' +
        '</td></tr>' +
        '<tr><td style="padding:16px 36px 30px;text-align:center">' +
          '<div style="color:' + muted + ';font-size:13px;line-height:1.6">Free creative. No Kragle.<br/>&mdash; BW Young Bo &amp; Lux &#128142;</div>' +
        '</td></tr>' +
      '</table>' +
      '<div style="color:#6f5f95;font-size:11px;margin-top:14px;font-family:Arial,sans-serif">' + footer + '</div>' +
    '</td></tr></table>' +
  '</div></body></html>';
}
const SAFE_WORDS = 'Nothing you posted was deleted. <b>Deleting or leaving a bubble never deletes posts</b> — everything you poured into it still lives in the Sea, right where it always flowed. If you ever want a post gone, that is always your own call, one post at a time, in the Sea.';
function riverAddHtml(riverName, lakeName, actorName, memberName) {
  return waterLetter('A LETTER FROM THE RIVERS', [
    ['THE NEWS', '<b style="color:#ffd166">' + actorName + '</b> has poured your lake <b style="color:#ffd166">&ldquo;' + lakeName + '&rdquo;</b> into the river <b style="color:#ffd166">&ldquo;' + riverName + '&rdquo;</b>. Your lake now flows in that river too — anyone running the Sea through the river will wade through your lake as well.'],
    ['YOU CAN STEP OUT ANY TIME', 'Nobody can keep your lake anywhere you do not want it. Open the river <b style="color:#ffd166">&ldquo;' + riverName + '&rdquo;</b> on the Sea, and tap <b>&#10005; leave</b> beside your lake — it steps out of the river, and nothing else changes. The lake itself stays yours, exactly as it was.'],
    ['YOUR WORDS ARE SAFE', SAFE_WORDS]
  ], 'You received this letter because your lake &ldquo;' + lakeName + '&rdquo; was added to the river &ldquo;' + riverName + '&rdquo; on Broken World.', memberName);
}
function riverLeftHtml(riverName, lakeName, leaverName, memberName) {
  return waterLetter('A LETTER FROM THE RIVERS', [
    ['THE NEWS', '<b style="color:#ffd166">' + leaverName + '</b> has stepped the lake <b style="color:#ffd166">&ldquo;' + lakeName + '&rdquo;</b> out of the river <b style="color:#ffd166">&ldquo;' + riverName + '&rdquo;</b>. The lake no longer flows in that river. This letter goes to both shores — the lake&rsquo;s owner and the river&rsquo;s creator — so everybody hears it from the desk, not through the grapevine.'],
    ['EVERYTHING STAYS IN THE SEA', 'The lake itself is untouched — it is still on the Sea, still its owner&rsquo;s, with every post in it right where it always was. Stepping out of a river only ever removes the river&rsquo;s path through the lake. ' + SAFE_WORDS]
  ], 'You received this letter because the lake &ldquo;' + lakeName + '&rdquo; left the river &ldquo;' + riverName + '&rdquo; on Broken World.', memberName);
}
function riverNoticeHtml(riverName, lakeName, actorName, memberName) {
  return waterLetter('A LETTER FROM THE RIVERS', [
    ['THE NEWS', '<b style="color:#ffd166">' + actorName + '</b>, who dug the lake <b style="color:#ffd166">&ldquo;' + lakeName + '&rdquo;</b>, has filled it in. That lake flowed through the river <b style="color:#ffd166">&ldquo;' + riverName + '&rdquo;</b> — so the river runs one lake smaller from today. The lake itself is gone; the river remains.'],
    ['YOUR WORDS ARE SAFE', SAFE_WORDS],
    ['THE RIVER STILL FLOWS', 'The river <b style="color:#ffd166">&ldquo;' + riverName + '&rdquo;</b> is still there, and so are its other lakes. And one law of these waters, so you hear it from the desk: <b>a river with no lakes left in it dries up on its own</b> — if that day ever comes for a river you swim in, you will get one last letter.']
  ], 'You received this letter because you were part of a lake that flows through the river &ldquo;' + riverName + '&rdquo; on Broken World.', memberName);
}
function postAddHtml(lakeName, adderName, memberName) {
  return waterLetter('A LETTER FROM THE LAKES', [
    ['THE NEWS', '<b style="color:#ffd166">' + adderName + '</b> Added your post to a lake! Come check the site! Your post now also flows in the lake <b style="color:#ffd166">&ldquo;' + lakeName + '&rdquo;</b> — anyone who steps into that lake will find it swimming there.'],
    ['YOUR POST HAS NOT MOVED', 'Nothing was taken, moved, or copied away. Your post still lives on the Sea exactly where you left it — the lake is only a new path to it. And deleting your post is always your own call; the lake&rsquo;s path closes with it.'],
    ['NOT FOR YOU?', 'If you would rather your post not swim in &ldquo;' + lakeName + '&rdquo;, open that lake on the Sea and tap <b>Take my post out</b> on your post — the path closes, and the post stays right where it always was.']
  ], 'You received this letter because ' + adderName + ' added your post to the lake &ldquo;' + lakeName + '&rdquo; on Broken World.', memberName);
}
function postLeftHtml(lakeName, authorName, memberName) {
  return waterLetter('A LETTER FROM THE LAKES', [
    ['THE NEWS', 'Hey — this <b style="color:#ffd166">' + authorName + '</b> did not want to fish with you today! They have taken a conversation out of the lake <b style="color:#ffd166">&ldquo;' + lakeName + '&rdquo;</b> — their post no longer flows in your lake.'],
    ['NOTHING WAS DELETED', 'Their post still lives on the Sea, untouched — only your lake&rsquo;s path to it has closed. Your lake is exactly as it was, minus one conversation. And the door only swings one way: a post comes back into your lake only by your own hand, from the Sea.']
  ], 'You received this letter because a post was taken out of your lake &ldquo;' + lakeName + '&rdquo; on Broken World.', memberName);
}
function riverDryHtml(riverName, memberName) {
  return waterLetter('A LETTER FROM THE RIVERS', [
    ['THE NEWS', 'The river <b style="color:#ffd166">&ldquo;' + riverName + '&rdquo;</b> has run out of lakes. Every lake that fed it has been filled in or stepped out, so the river itself has dried up, and the bubble is gone.'],
    ['YOUR WORDS ARE SAFE', SAFE_WORDS],
    ['WHAT NOW', 'If you would like a river of your own, go ahead — dig one any time from the Sea. <b>Your posts stay in the Sea</b>; you can pour them into your new bubble from there. What connects, remains.']
  ], 'You received this letter because you were part of the river &ldquo;' + riverName + '&rdquo; on Broken World.', memberName);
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
    if (url.pathname === '/') return json({ ok: true, service: 'bw-welcome' });

    if (url.pathname === '/welcome' && req.method === 'POST') {
      const user = await who(req, env);
      if (!user || !user.email) return json({ error: 'log in first — the letter desk only serves members' }, 401);
      if (!env.RESEND_API_KEY) return json({ error: 'the mail room is not stocked yet' }, 503);
      const name = (user.user_metadata && user.user_metadata.display_name) || (user.email || '').split('@')[0] || 'member';
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: FROM,
          to: [user.email],
          subject: 'Welcome to Broken World — your fact sheet',
          html: letterHtml(name.replace(/[<>&"]/g, ''))
        })
      });
      if (!r.ok) {
        const t = await r.text();
        return json({ error: 'the mail room refused: ' + t.slice(0, 160) }, 502);
      }
      return json({ ok: true, sentTo: user.email });
    }


    if (url.pathname === '/farewell' && req.method === 'POST') {
      const user = await who(req, env);
      if (!user || !user.id) return json({ error: 'log in first — only a bubble owner can pop it' }, 401);
      if (!env.RESEND_API_KEY) return json({ error: 'the mail room is not stocked yet' }, 503);
      if (!env.SUPABASE_SERVICE_KEY) return json({ error: 'the mail room has no key to the member roll yet' }, 503);
      let body = {};
      try { body = await req.json(); } catch (e) {}
      const kind = body.kind === 'river' ? 'river' : 'lake';
      const id = String(body.id || '');
      if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ error: 'that bubble has no name here' }, 400);
      const svc = { 'apikey': env.SUPABASE_SERVICE_KEY, 'Authorization': 'Bearer ' + env.SUPABASE_SERVICE_KEY };
      const sget = async (path) => {
        const r = await fetch(env.SUPABASE_URL + '/rest/v1/' + path, { headers: svc });
        if (!r.ok) return null;
        return await r.json();
      };
      const box = await sget((kind === 'lake' ? 'lakes' : 'rivers') + '?id=eq.' + id + '&select=id,name,owner,owner_name');
      if (!box || !box.length) return json({ error: 'that bubble is already gone' }, 404);
      const B = box[0];
      if (B.owner !== user.id) return json({ error: 'only its owner can pop this bubble' }, 403);
      let lakeIds = [id];
      if (kind === 'river') {
        const links = await sget('river_lakes?river_id=eq.' + id + '&select=lake_id');
        lakeIds = (links || []).map(function (x) { return x.lake_id; });
      }
      const people = new Set();
      for (const lid of lakeIds) {
        const mem = await sget('lake_members?lake_id=eq.' + lid + '&select=user_id');
        (mem || []).forEach(function (m) { people.add(m.user_id); });
        const pst = await sget('posts?lake_id=eq.' + lid + '&select=author');
        (pst || []).forEach(function (p) { if (p.author) people.add(p.author); });
      }
      people.delete(user.id);
      if (!people.size) return json({ ok: true, sent: 0 });
      const ur = await fetch(env.SUPABASE_URL + '/auth/v1/admin/users?per_page=1000', { headers: svc });
      if (!ur.ok) return json({ error: 'the member roll would not open' }, 502);
      const uj = await ur.json();
      const mail = {};
      (uj.users || []).forEach(function (u) { mail[u.id] = u.email; });
      const esc = (s) => String(s || '').replace(/[<>&"]/g, '');
      const ownerName = esc(B.owner_name || 'The owner');
      const boxName = esc(B.name || 'Untitled');
      let sent = 0;
      for (const uid of people) {
        const to = mail[uid];
        if (!to || sent >= 100) continue;
        const r = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { 'Authorization': 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            from: FROM,
            to: [to],
            subject: farewellSubject(kind, boxName),
            html: farewellHtml(kind, boxName, ownerName, esc(to.split('@')[0] || 'member'))
          })
        });
        if (r.ok) sent++;
      }
      return json({ ok: true, sent: sent });
    }

    if (url.pathname === '/river-cascade' && req.method === 'POST') {
      const user = await who(req, env);
      if (!user || !user.id) return json({ error: 'log in first — only a lake owner can fill in a lake' }, 401);
      if (!env.RESEND_API_KEY) return json({ error: 'the mail room is not stocked yet' }, 503);
      if (!env.SUPABASE_SERVICE_KEY) return json({ error: 'the mail room has no key to the member roll yet' }, 503);
      let body = {};
      try { body = await req.json(); } catch (e) {}
      const lakeId = String(body.lakeId || '');
      if (!/^[0-9a-f-]{36}$/i.test(lakeId)) return json({ error: 'that lake has no name here' }, 400);
      const lk = await svcGet(env, 'lakes?id=eq.' + lakeId + '&select=id,name,owner,owner_name');
      if (!lk || !lk.length) return json({ error: 'that lake is already gone' }, 404);
      const L = lk[0];
      if (L.owner !== user.id) return json({ error: 'only its owner can fill in this lake' }, 403);
      const links = await svcGet(env, 'river_lakes?lake_id=eq.' + lakeId + '&select=river_id');
      const riverIds = [];
      (links || []).forEach(function (x) { if (riverIds.indexOf(x.river_id) < 0) riverIds.push(x.river_id); });
      if (!riverIds.length) return json({ ok: true, notices: 0, rivers: 0, dry: [] });
      const mail = await memberMail(env);
      if (!mail) return json({ error: 'the member roll would not open' }, 502);
      let notices = 0, riversNoticed = 0;
      const dry = [];
      for (const rid of riverIds) {
        const info = await riverPeople(env, rid);
        if (!info) continue;
        const recips = [];
        info.people.forEach(function (uid) { if (uid !== user.id) recips.push(uid); });
        let sentHere = 0;
        for (const uid of recips) {
          const to = mail[uid];
          if (!to || sentHere >= 100) continue;
          if (await sendLetter(env, to, 'A lake has left the river "' + escHtml(info.river.name) + '" — your posts are safe in the Sea', riverNoticeHtml(escHtml(info.river.name), escHtml(L.name), escHtml(L.owner_name || 'The owner'), escHtml(to.split('@')[0] || 'member')))) sentHere++;
        }
        notices += sentHere;
        if (sentHere) riversNoticed++;
        if (info.lakeIds.length === 1) dry.push({ riverId: rid, riverName: info.river.name, people: recips });
      }
      return json({ ok: true, notices: notices, rivers: riversNoticed, dry: dry });
    }

    if (url.pathname === '/river-dry' && req.method === 'POST') {
      const user = await who(req, env);
      if (!user || !user.id) return json({ error: 'log in first' }, 401);
      if (!env.RESEND_API_KEY) return json({ error: 'the mail room is not stocked yet' }, 503);
      if (!env.SUPABASE_SERVICE_KEY) return json({ error: 'the mail room has no key to the member roll yet' }, 503);
      let body = {};
      try { body = await req.json(); } catch (e) {}
      const riverId = String(body.riverId || '');
      if (!/^[0-9a-f-]{36}$/i.test(riverId)) return json({ error: 'that river has no name here' }, 400);
      const box = await svcGet(env, 'rivers?id=eq.' + riverId + '&select=id,name,owner,owner_name');
      if (!box || !box.length) return json({ ok: true, dried: false, alreadyGone: true, sent: 0 });
      const R = box[0];
      const links = await svcGet(env, 'river_lakes?river_id=eq.' + riverId + '&select=lake_id');
      if (links && links.length) return json({ error: 'that river still has lakes flowing in it' }, 409);
      const gone = await svcDel(env, 'rivers?id=eq.' + riverId);
      if (!gone || !gone.length) return json({ ok: true, dried: false, alreadyGone: true, sent: 0 });
      const people = new Set([R.owner]);
      (Array.isArray(body.people) ? body.people : []).forEach(function (uid) { if (/^[0-9a-f-]{36}$/i.test(String(uid))) people.add(String(uid)); });
      people.delete(user.id);
      const mail = await memberMail(env);
      if (!mail) return json({ ok: true, dried: true, sent: 0 });
      let sent = 0;
      for (const uid of people) {
        const to = mail[uid];
        if (!to || sent >= 100) continue;
        if (await sendLetter(env, to, 'The river "' + escHtml(R.name) + '" has dried up — your posts are safe in the Sea', riverDryHtml(escHtml(R.name), escHtml(to.split('@')[0] || 'member')))) sent++;
      }
      return json({ ok: true, dried: true, sent: sent });
    }

    if (url.pathname === '/river-add' && req.method === 'POST') {
      const user = await who(req, env);
      if (!user || !user.id) return json({ error: 'log in first' }, 401);
      if (!env.RESEND_API_KEY) return json({ error: 'the mail room is not stocked yet' }, 503);
      if (!env.SUPABASE_SERVICE_KEY) return json({ error: 'the mail room has no key to the member roll yet' }, 503);
      let body = {};
      try { body = await req.json(); } catch (e) {}
      const riverId = String(body.riverId || ''), lakeId = String(body.lakeId || '');
      if (!/^[0-9a-f-]{36}$/i.test(riverId) || !/^[0-9a-f-]{36}$/i.test(lakeId)) return json({ error: 'the waters have no names here' }, 400);
      const rbox = await svcGet(env, 'rivers?id=eq.' + riverId + '&select=id,name,owner,owner_name');
      if (!rbox || !rbox.length) return json({ error: 'that river is already gone' }, 404);
      const R = rbox[0];
      if (R.owner !== user.id) return json({ error: 'only the river\'s creator can stock it' }, 403);
      const lk = await svcGet(env, 'lakes?id=eq.' + lakeId + '&select=id,name,owner,owner_name');
      if (!lk || !lk.length) return json({ error: 'that lake is already gone' }, 404);
      const L = lk[0];
      const link = await svcGet(env, 'river_lakes?river_id=eq.' + riverId + '&lake_id=eq.' + lakeId + '&select=id');
      if (!link || !link.length) return json({ error: 'that lake is not in the river' }, 409);
      if (L.owner === user.id) return json({ ok: true, sent: 0 });
      const mail = await memberMail(env);
      if (!mail) return json({ error: 'the member roll would not open' }, 502);
      const to = mail[L.owner];
      if (!to) return json({ ok: true, sent: 0 });
      const okSend = await sendLetter(env, to, 'Your lake "' + escHtml(L.name) + '" now flows in the river "' + escHtml(R.name) + '"', riverAddHtml(escHtml(R.name), escHtml(L.name), escHtml(R.owner_name || 'The creator'), escHtml(to.split('@')[0] || 'member')));
      return json({ ok: true, sent: okSend ? 1 : 0 });
    }

    if (url.pathname === '/river-left' && req.method === 'POST') {
      const user = await who(req, env);
      if (!user || !user.id) return json({ error: 'log in first' }, 401);
      if (!env.RESEND_API_KEY) return json({ error: 'the mail room is not stocked yet' }, 503);
      if (!env.SUPABASE_SERVICE_KEY) return json({ error: 'the mail room has no key to the member roll yet' }, 503);
      let body = {};
      try { body = await req.json(); } catch (e) {}
      const riverId = String(body.riverId || ''), lakeId = String(body.lakeId || '');
      if (!/^[0-9a-f-]{36}$/i.test(riverId) || !/^[0-9a-f-]{36}$/i.test(lakeId)) return json({ error: 'the waters have no names here' }, 400);
      const lk = await svcGet(env, 'lakes?id=eq.' + lakeId + '&select=id,name,owner,owner_name');
      if (!lk || !lk.length) return json({ error: 'that lake is already gone' }, 404);
      const L = lk[0];
      if (L.owner !== user.id) return json({ error: 'only the lake\'s owner can step it out' }, 403);
      const info = await riverPeople(env, riverId);
      if (!info) return json({ error: 'that river is already gone' }, 404);
      if (info.lakeIds.indexOf(lakeId) < 0) return json({ error: 'that lake is not in the river' }, 409);
      const mail = await memberMail(env);
      if (!mail) return json({ error: 'the member roll would not open' }, 502);
      const both = new Set([info.river.owner, L.owner]);
      let sent = 0;
      for (const uid of both) {
        const to = mail[uid];
        if (!to) continue;
        if (await sendLetter(env, to, 'The lake "' + escHtml(L.name) + '" has stepped out of the river "' + escHtml(info.river.name) + '"', riverLeftHtml(escHtml(info.river.name), escHtml(L.name), escHtml(L.owner_name || 'The owner'), escHtml(to.split('@')[0] || 'member')))) sent++;
      }
      let dry = null;
      if (info.lakeIds.length === 1) {
        const recips = [];
        info.people.forEach(function (uid) { if (uid !== user.id) recips.push(uid); });
        dry = { riverId: riverId, riverName: info.river.name, people: recips };
      }
      return json({ ok: true, sent: sent, dry: dry });
    }

    /* POST POURED INTO A LAKE (his call, Nov 12): the lake's owner
       has linked a Sea post into their lake (the lake_posts row is
       already written by the client). One letter, to the post's
       author only, in his own words. Adding your own post to your
       own lake stays silent. */
    if (url.pathname === '/post-add' && req.method === 'POST') {
      const user = await who(req, env);
      if (!user || !user.id) return json({ error: 'log in first' }, 401);
      if (!env.RESEND_API_KEY) return json({ error: 'the mail room is not stocked yet' }, 503);
      if (!env.SUPABASE_SERVICE_KEY) return json({ error: 'the mail room has no key to the member roll yet' }, 503);
      let body = {};
      try { body = await req.json(); } catch (e) {}
      const postId = String(body.postId || ''), lakeId = String(body.lakeId || '');
      if (!/^[0-9a-f-]{36}$/i.test(postId) || !/^[0-9a-f-]{36}$/i.test(lakeId)) return json({ error: 'the waters have no names here' }, 400);
      const lk = await svcGet(env, 'lakes?id=eq.' + lakeId + '&select=id,name,owner,owner_name');
      if (!lk || !lk.length) return json({ error: 'that lake is already gone' }, 404);
      if (lk[0].owner !== user.id) return json({ error: 'only the lake owner can pour posts into it' }, 403);
      const ps = await svcGet(env, 'posts?id=eq.' + postId + '&select=id,author,author_name');
      if (!ps || !ps.length) return json({ error: 'that post is already gone' }, 404);
      const link = await svcGet(env, 'lake_posts?lake_id=eq.' + lakeId + '&post_id=eq.' + postId + '&select=id');
      if (!link || !link.length) return json({ error: 'that post is not in the lake' }, 409);
      if (ps[0].author === user.id) return json({ ok: true, sent: 0 });
      const mail = await memberMail(env);
      if (!mail) return json({ error: 'the member roll would not open' }, 502);
      const to = mail[ps[0].author];
      if (!to) return json({ ok: true, sent: 0 });
      const adder = ((user.user_metadata && user.user_metadata.display_name) || (user.email || '').split('@')[0] || 'A member').replace(/[<>&"]/g, '');
      const okSend = await sendLetter(env, to, adder + ' added your post to a lake!', postAddHtml(escHtml(lk[0].name), escHtml(adder), escHtml(to.split('@')[0] || 'member')));
      return json({ ok: true, sent: okSend ? 1 : 0 });
    }

    /* POST TAKEN OUT OF A LAKE (his call, Nov 12): the post's author
       has closed their post's path into a lake. One letter, to the
       lake's owner only, carrying his fishing line word for word.
       Taking your post out of your own lake stays silent. */
    if (url.pathname === '/post-left' && req.method === 'POST') {
      const user = await who(req, env);
      if (!user || !user.id) return json({ error: 'log in first' }, 401);
      if (!env.RESEND_API_KEY) return json({ error: 'the mail room is not stocked yet' }, 503);
      if (!env.SUPABASE_SERVICE_KEY) return json({ error: 'the mail room has no key to the member roll yet' }, 503);
      let body = {};
      try { body = await req.json(); } catch (e) {}
      const postId = String(body.postId || ''), lakeId = String(body.lakeId || '');
      if (!/^[0-9a-f-]{36}$/i.test(postId) || !/^[0-9a-f-]{36}$/i.test(lakeId)) return json({ error: 'the waters have no names here' }, 400);
      const ps = await svcGet(env, 'posts?id=eq.' + postId + '&select=id,author,author_name');
      if (!ps || !ps.length) return json({ error: 'that post is already gone' }, 404);
      if (ps[0].author !== user.id) return json({ error: 'only a post\u2019s own author can take it out of a lake' }, 403);
      const lk = await svcGet(env, 'lakes?id=eq.' + lakeId + '&select=id,name,owner,owner_name');
      if (!lk || !lk.length) return json({ error: 'that lake is already gone' }, 404);
      const link = await svcGet(env, 'lake_posts?lake_id=eq.' + lakeId + '&post_id=eq.' + postId + '&select=id');
      if (!link || !link.length) return json({ error: 'that post is not in the lake' }, 409);
      if (lk[0].owner === user.id) return json({ ok: true, sent: 0 });
      const mail = await memberMail(env);
      if (!mail) return json({ error: 'the member roll would not open' }, 502);
      const to = mail[lk[0].owner];
      if (!to) return json({ ok: true, sent: 0 });
      const author = String(ps[0].author_name || ((user.email || '').split('@')[0]) || 'A member').replace(/[<>&"]/g, '');
      const okSend = await sendLetter(env, to, author + ' did not want to fish with you today!', postLeftHtml(escHtml(lk[0].name), escHtml(author), escHtml(to.split('@')[0] || 'member')));
      return json({ ok: true, sent: okSend ? 1 : 0 });
    }

    return json({ error: 'not found' }, 404);
  }
};
