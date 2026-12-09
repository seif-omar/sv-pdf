'use strict';
// Live adapter: the dashboard reading a Supabase project directly, with no server of its own.
// Sign in as an admin account (email + password), then every number comes from the project's
// views, which are security_invoker, so the row level security policies decide what is visible.
//
// Everything is read with the public anon key plus the signed-in admin's token. Nothing here
// needs a service_role key, and no key is baked into a shared page beyond the anon key, which
// is public by design.

function createLive(cfg) {
  const url = String(cfg.url || '').replace(/\/+$/, '');
  const anonKey = cfg.anonKey || '';
  let token = '';
  let me = null;

  const jhead = (extra) => ({ apikey: anonKey, authorization: 'Bearer ' + (token || anonKey), 'content-type': 'application/json', ...(extra || {}) });

  async function req(method, path, body, extra) {
    const r = await fetch(url + path, { method, headers: jhead(extra), body: body === undefined ? undefined : JSON.stringify(body) });
    const text = await r.text();
    let parsed = null;
    if (text) { try { parsed = JSON.parse(text); } catch { parsed = { raw: text.slice(0, 200) }; } }
    return { ok: r.ok, status: r.status, body: parsed };
  }
  const rest = (path, extra) => req('GET', '/rest/v1' + path, undefined, extra);

  async function login(email, password) {
    const r = await req('POST', '/auth/v1/token?grant_type=password', { email, password }, { authorization: 'Bearer ' + anonKey });
    if (!r.ok || !r.body.access_token) return { ok: false, error: r.status === 400 ? 'bad_credentials' : (r.body && (r.body.msg || r.body.error_description)) || 'login_failed' };
    token = r.body.access_token;
    const prof = await rest('/profiles?select=id,email,display_name&limit=1');
    const row = Array.isArray(prof.body) ? prof.body[0] : null;
    if (!prof.ok) return { ok: false, error: 'profile_unreadable' };
    if (!row) return { ok: false, error: 'no_profile' };
    // who counts as an admin is decided by the database (profiles.is_admin or a row in
    // public.admins, which the page cannot read), so ask it instead of guessing here
    const adm = await req('POST', '/rest/v1/rpc/is_admin', {});
    if (!adm.ok) return { ok: false, error: 'profile_unreadable' };
    if (adm.body !== true) return { ok: false, error: 'not_admin' };
    me = row;
    return { ok: true, user: row };
  }

  // Google sign-in: the browser goes to Supabase's authorize endpoint, Supabase runs the
  // Google handshake, and the answer comes back either as #access_token=... or, when the page
  // sends a PKCE challenge, as ?code=... for the page to swap for a session.
  function googleUrl(redirectTo, challenge) {
    const u = new URL(url + '/auth/v1/authorize');
    u.searchParams.set('provider', 'google');
    u.searchParams.set('redirect_to', redirectTo);
    if (challenge) {
      u.searchParams.set('code_challenge', challenge);
      u.searchParams.set('code_challenge_method', 's256');
    }
    return u.toString();
  }

  // Shared tail of both return paths: hold the session, ask the database who this is and
// Live adapter: the dashboard reading a Supabase project directly, with no server of its own.
// Sign in as an admin account (email + password), then every number comes from the project's
// views, which are security_invoker, so the row level security policies decide what is visible.
//
// Everything is read with the public anon key plus the signed-in admin's token. Nothing here
// needs a service_role key, and no key is baked into a shared page beyond the anon key, which
// is public by design.

function createLive(cfg) {
  const url = String(cfg.url || '').replace(/\/+$/, '');
  const anonKey = cfg.anonKey || '';
  let token = '';
  let me = null;

  const jhead = (extra) => ({ apikey: anonKey, authorization: 'Bearer ' + (token || anonKey), 'content-type': 'application/json', ...(extra || {}) });

  async function req(method, path, body, extra) {
    const r = await fetch(url + path, { method, headers: jhead(extra), body: body === undefined ? undefined : JSON.stringify(body) });
    const text = await r.text();
    let parsed = null;
    if (text) { try { parsed = JSON.parse(text); } catch { parsed = { raw: text.slice(0, 200) }; } }
    return { ok: r.ok, status: r.status, body: parsed };
  }
  const rest = (path, extra) => req('GET', '/rest/v1' + path, undefined, extra);

  async function login(email, password) {
    const r = await req('POST', '/auth/v1/token?grant_type=password', { email, password }, { authorization: 'Bearer ' + anonKey });
    if (!r.ok || !r.body.access_token) return { ok: false, error: r.status === 400 ? 'bad_credentials' : (r.body && (r.body.msg || r.body.error_description)) || 'login_failed' };
    token = r.body.access_token;
    const prof = await rest('/profiles?select=id,email,display_name&limit=1');
    const row = Array.isArray(prof.body) ? prof.body[0] : null;
    if (!prof.ok) return { ok: false, error: 'profile_unreadable' };
    if (!row) return { ok: false, error: 'no_profile' };
    // who counts as an admin is decided by the database (profiles.is_admin or a row in
    // public.admins, which the page cannot read), so ask it instead of guessing here
    const adm = await req('POST', '/rest/v1/rpc/is_admin', {});
    if (!adm.ok) return { ok: false, error: 'profile_unreadable' };
    if (adm.body !== true) return { ok: false, error: 'not_admin' };
    me = row;
    return { ok: true, user: row };
  }

  // Google sign-in: the browser goes to Supabase's authorize endpoint, Supabase runs the
  // Google handshake, and the answer comes back either as #access_token=... or, when the page
  // sends a PKCE challenge, as ?code=... for the page to swap for a session.
  function googleUrl(redirectTo, challenge) {
    const u = new URL(url + '/auth/v1/authorize');
    u.searchParams.set('provider', 'google');
    u.searchParams.set('redirect_to', redirectTo);
    if (challenge) {
      u.searchParams.set('code_challenge', challenge);
      u.searchParams.set('code_challenge_method', 's256');
    }
    return u.toString();
  }

  // Shared tail of both return paths: hold the session, ask the database who this is and
  // whether that account is an admin.
  async function adopt(tok) {
    token = tok;
    const meR = await req('GET', '/auth/v1/user', undefined, { authorization: 'Bearer ' + tok });
    if (!meR.ok) return { ok: false, error: 'session_invalid' };
    const prof = await rest('/profiles?select=id,email,display_name&limit=1');
    const row = Array.isArray(prof.body) ? prof.body[0] : null;
    if (!prof.ok || !row) return { ok: false, error: 'profile_unreadable' };
    const adm = await req('POST', '/rest/v1/rpc/is_admin', {});
    if (!adm.ok) return { ok: false, error: 'profile_unreadable' };
    if (adm.body !== true) return { ok: false, error: 'not_admin' };
    me = row;
    return { ok: true, user: row };
  }

  // Coming back from Google with the session in the fragment.
  async function resume() {
    const h = new URLSearchParams(String(location.hash || '').replace(/^#/, ''));
    const t = h.get('access_token');
    if (!t) return { ok: false, error: 'no_token' };
    const r = await adopt(t);
    if (r.ok) { try { history.replaceState(null, '', location.pathname + location.search); } catch {} }
    return r;
  }

  // Coming back with ?code=: swap it for a session using the verifier the page kept.
  async function exchange(code, verifier) {
    const r = await req('POST', '/auth/v1/token?grant_type=pkce', { auth_code: code, code_verifier: verifier }, { authorization: 'Bearer ' + anonKey });
    if (!r.ok || !r.body.access_token) {
      const why = (r.body && (r.body.error_description || r.body.msg || r.body.error)) || '';
      return { ok: false, error: why || 'exchange_failed' };
    }
    return adopt(r.body.access_token);
  }

  const num = (v) => (typeof v === 'number' ? v : Number(v) || 0);
  const day = (s) => String(s).slice(0, 10);

  /* ---------- per-device update status ----------
     The adapter owns this card end to end: it reads v_devices, which is security_invoker, so the
     row level policies decide what an admin sees. "Behind" is measured against the newest row in
     public.app_releases for that platform, never against a version written into this file. */
  const DEV_T = {
    en: { title: 'Devices', sub: 'Every device that has checked in, with the version it is actually running.',
      who: 'Who', plat: 'Platform', ver: 'Version', seen: 'Last seen', st: 'Update status',
      guest: 'guest', current: 'newest', behind: 'behind', unknown: 'no release recorded',
      newestRel: 'Newest released', none: 'No device has checked in yet.',
      platNames: { windows: 'Windows', android: 'Android', web: 'Web' } },
    ar: { title: 'الأجهزة', sub: 'كل جهاز اتصل بالسيرفر، والإصدار اللي شغال عليه فعلاً.',
      who: 'المستخدم', plat: 'النظام', ver: 'الإصدار', seen: 'آخر ظهور', st: 'حالة التحديث',
      guest: 'ضيف', current: 'الأحدث', behind: 'متأخر', unknown: 'لا يوجد إصدار مسجّل',
      newestRel: 'أحدث إصدار منشور', none: 'لا يوجد أي جهاز اتصل بعد.',
      platNames: { windows: 'ويندوز', android: 'أندرويد', web: 'الويب' } },
  };
  const vkey = (v) => String(v || '').split(/[^0-9]+/).filter(Boolean).map(Number);
  const vcmp = (a, b) => { const x = vkey(a), y = vkey(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };
  function fmtWhen(iso, lang) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d)) return '—';
    return d.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  }
  const DEV_STYLE = '.dev-table{overflow-x:auto} #card-devices table{width:100%;border-collapse:collapse;font-size:13px}'
    + ' #card-devices th{text-align:start;color:var(--muted);font-weight:600;padding:6px 8px;border-bottom:1px solid var(--line);white-space:nowrap}'
    + ' #card-devices td{padding:7px 8px;border-bottom:1px solid var(--line);color:var(--ink)}'
    + ' #card-devices tr:last-child td{border-bottom:0}'
    + ' .dev-pill{display:inline-block;border-radius:999px;padding:3px 9px;font-size:12px;white-space:nowrap}'
    + ' .dev-ok{background:rgba(52,211,153,.16);color:var(--green)}'
    + ' .dev-behind{background:rgba(251,191,36,.16);color:var(--amber)}'
    + ' .dev-unk{background:#0F2033;color:var(--muted)}';

  async function devices() {
    const r = await rest('/v_devices?select=id,platform,app_version,os_version,last_seen_at,email,display_name,is_guest,newest_observed_version,newest_released_version&order=last_seen_at.desc&limit=200');
    return { ok: r.ok, status: r.status, rows: Array.isArray(r.body) ? r.body : [] };
  }

  async function renderDevices() {
    const grid = document.querySelector('#main .grid');
    if (!grid) return;
    const lang = (document.documentElement.lang || 'en').slice(0, 2) === 'ar' ? 'ar' : 'en';
    const T = DEV_T[lang];
    const res = await devices();
    const rows = res.rows;
    let card = document.getElementById('card-devices');
    if (!card) { card = document.createElement('article'); card.className = 'card span2'; card.id = 'card-devices'; grid.appendChild(card); }
    card.replaceChildren();
    const h = document.createElement('h2'); h.textContent = T.title; card.appendChild(h);
    const sub = document.createElement('p'); sub.className = 'muted'; sub.style.margin = '0 0 12px'; sub.textContent = T.sub; card.appendChild(sub);
    if (!rows.length) {
      const p = document.createElement('p'); p.className = 'muted'; p.textContent = T.none; card.appendChild(p);
    } else {
      const wrap = document.createElement('div'); wrap.className = 'dev-table';
      const tbl = document.createElement('table');
      const thead = document.createElement('thead'); const htr = document.createElement('tr');
      [T.who, T.plat, T.ver, T.seen, T.st].forEach((c) => { const th = document.createElement('th'); th.textContent = c; htr.appendChild(th); });
      thead.appendChild(htr); tbl.appendChild(thead);
      const tb = document.createElement('tbody');
      rows.forEach((d) => {
        const tr = document.createElement('tr');
        const who = (d.is_guest || !d.email) ? T.guest + ' · ' + String(d.id || '').slice(0, 6) : d.email;
        [who, T.platNames[d.platform] || d.platform || '—', d.app_version || '—', fmtWhen(d.last_seen_at, lang)].forEach((c, i) => {
          const td = document.createElement('td'); td.textContent = c; if (i === 0) td.dir = 'auto'; tr.appendChild(td);
        });
        const st = document.createElement('td'); const pill = document.createElement('span'); pill.className = 'dev-pill';
        const newest = d.newest_released_version;
        if (!newest) { pill.classList.add('dev-unk'); pill.textContent = T.unknown; }
        else if (vcmp(d.app_version, newest) >= 0) { pill.classList.add('dev-ok'); pill.textContent = T.current; }
        else { pill.classList.add('dev-behind'); pill.textContent = T.behind + ' · ' + newest; }
        st.appendChild(pill); tr.appendChild(st);
        tb.appendChild(tr);
      });
      tbl.appendChild(tb); wrap.appendChild(tbl); card.appendChild(wrap);
      const rel = {}; rows.forEach((x) => { if (x.newest_released_version) rel[x.platform] = x.newest_released_version; });
      const foot = document.createElement('p'); foot.className = 'muted'; foot.style.margin = '10px 0 0';
      const parts = Object.keys(rel).map((p) => (T.platNames[p] || p) + ' ' + rel[p]);
      foot.textContent = parts.length ? T.newestRel + ': ' + parts.join(' · ') : T.unknown;
      card.appendChild(foot);
    }
    if (!document.getElementById('dev-style')) {
      const st2 = document.createElement('style'); st2.id = 'dev-style'; st2.textContent = DEV_STYLE;
      document.head.appendChild(st2);
    }
  }

  async function overview(days) {
    // the device card renders itself from its own view; it must not fail the rest of the page
    renderDevices().catch(() => {});
    const since = new Date(Date.now() - days * 864e5).toISOString();
    const [tot, counts, live, plats, vers, feats, rsum, rdist, rtrend, perf, tgts, usersDaily, actDaily, recent] = await Promise.all([
      rest('/v_totals?select=*'),
      rest('/v_user_counts?select=*'),
      rest('/v_live_devices?select=*'),
      rest('/v_platform_counts?select=*'),
      rest('/v_version_distribution?select=*'),
      rest('/v_feature_usage?select=*&order=uses.desc&limit=40'),
      rest('/v_rating_summary?select=*'),
      rest('/v_rating_distribution?select=*'),
      rest('/v_rating_trend?select=*&limit=12'),
      rest('/v_perf_medians?select=*'),
      rest('/v_targets_vs_actual?select=*'),
      rest('/v_users_daily?select=*&limit=120'),
      rest('/v_activity_daily?select=*&limit=120'),
      rest('/v_ratings_recent?select=*&limit=40'),
    ]);
    const first = (r) => (Array.isArray(r.body) && r.body[0]) || {};
    const rows = (r) => (Array.isArray(r.body) ? r.body : []);
    const t = first(tot), c = first(counts);

    const devices = num(t.devices);
    const versions = rows(vers).map((v) => ({ platform: v.platform, version: v.app_version, devices: num(v.devices), share: devices ? Math.round((num(v.devices) / devices) * 1000) / 10 : 0 }))
      .sort((a, b) => String(a.platform).localeCompare(String(b.platform)) || b.devices - a.devices);
    const newInRange = rows(usersDaily).filter((r) => String(r.day) >= since).reduce((a, r) => a + num(r.new_users), 0);
    const avg = rsum.ok ? num(first(rsum).average) : 0;
    const rcount = rsum.ok ? num(first(rsum).count) : 0;

    return {
      generated_at: new Date().toISOString(),
      range_days: days,
      live: { count: rows(live).reduce((a, r) => a + num(r.devices), 0), by_platform: Object.fromEntries(rows(live).map((r) => [r.platform, num(r.devices)])), window_minutes: 5 },
      users: {
        total: num(c.total), confirmed: num(t.users), new_in_range: newInRange, new_7d: num(c.new_7d),
        dau: num(c.dau), wau: num(c.wau), mau: num(c.mau), guests: Math.max(0, devices - num(c.mau)),
      },
      platforms: rows(plats).map((p) => ({ platform: p.platform, devices: num(p.devices), users: num(p.users), sessions: 0, top_version: (versions.find((v) => v.platform === p.platform) || {}).version || '—' })),
      versions,
      features: rows(feats).map((f) => ({ feature: f.feature, uses: num(f.uses), users: num(f.users), by_platform: { [f.platform]: num(f.uses) } })),
      ratings: {
        average: rcount ? avg : null,
        count: rcount,
        in_range: 0,
        distribution: [1, 2, 3, 4, 5].map((s) => ({ stars: s, count: num((rows(rdist).find((x) => num(x.stars) === s) || {}).count) })),
        trend: rows(rtrend).map((w) => ({ week_start: day(w.week_start), avg: w.average === null ? null : num(w.average), count: num(w.count) })).sort((a, b) => a.week_start.localeCompare(b.week_start)),
        latest: rows(recent).map((r) => ({ stars: num(r.stars), comment: r.comment || '', platform: r.platform, app_version: r.app_version, created_at: r.created_at })),
      },
      performance: rows(perf).map((p) => ({ metric: p.metric, samples: num(p.samples), median_ms: p.median_ms === null ? null : num(p.median_ms), p95_ms: p.p95_ms === null ? null : num(p.p95_ms) })),
      targets: rows(tgts).map((x) => {
        const lower = String(x.metric).startsWith('perf_');
        const actual = x.actual === null || x.actual === undefined ? null : num(x.actual);
        const target = num(x.target_value);
        let pct = null;
        if (actual !== null && target) pct = lower ? Math.round((target / Math.max(1, actual)) * 100) : Math.round((actual / target) * 100);
        const met = actual === null ? null : (lower ? actual <= target : actual >= target);
        return { metric: x.metric, period: x.period, target, actual, met, pct, note: '', lower_is_better: lower };
      }),
      activity: rows(actDaily).filter((r) => String(r.day) >= since).map((r) => ({ day: day(r.day), events: num(r.events), users: num(r.users) })).sort((a, b) => a.day.localeCompare(b.day)),
      documents: { total: num(t.documents), by_platform_top: [] },
      annotations_total: num(t.annotations),
      events_total: num(t.events),
      source: 'supabase',
    };
  }

  async function announcements() {
    const [a, s] = await Promise.all([
      rest('/announcements?select=*&order=created_at.desc&limit=50'),
      rest('/v_announcement_stats?select=*'),
    ]);
    const stats = new Map((Array.isArray(s.body) ? s.body : []).map((x) => [x.id, x]));
    return (Array.isArray(a.body) ? a.body : []).map((x) => {
      const st = stats.get(x.id) || {};
      return { ...x, seen: num(st.seen), dismissed: num(st.dismissed), last_seen_at: st.last_seen_at || null };
    });
  }

  async function createAnnouncement(b) {
    const r = await req('POST', '/rest/v1/announcements', {
      title: b.title, body: b.body,
      target_platform: ['all', 'windows', 'android'].includes(b.target_platform) ? b.target_platform : 'all',
      target_min_version: b.target_min_version || null,
      created_by: me ? me.id : null,
    }, { prefer: 'return=representation' });
    return { ok: r.ok, status: r.status, body: r.body };
  }

  async function setPublished(id, published) {
    const r = await req('PATCH', '/rest/v1/announcements?id=eq.' + encodeURIComponent(id), {
      published, published_at: published ? new Date().toISOString() : null, updated_at: new Date().toISOString(),
    }, { prefer: 'return=minimal' });
    return { ok: r.ok, status: r.status };
  }

  return { login, googleUrl, resume, exchange, overview, devices, renderDevices, announcements, createAnnouncement, setPublished, who: () => me, source: 'supabase' };
}

window.createLive = createLive;
