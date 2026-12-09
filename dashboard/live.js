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

  async function overview(days) {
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

  return { login, googleUrl, resume, exchange, overview, announcements, createAnnouncement, setPublished, who: () => me, source: 'supabase' };
}

window.createLive = createLive;
