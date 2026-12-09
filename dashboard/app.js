'use strict';
// SV PDF dashboard. Every number comes from the admin API; the charts are plain SVG, so the
// page needs no libraries and no CDN.

const S = {
  lang: localStorage.getItem('svpdf.dash.lang') || 'en',
  days: Number(localStorage.getItem('svpdf.dash.days') || 30),
  plat: 'all',
  token: localStorage.getItem('svpdf.dash.token') || '',
  data: null,
  ann: [],
  annPlat: 'all',
  timer: null,
};

const T = {
  en: {
    title: 'SV PDF', sub: 'Users, satisfaction, versions and features',
    login: 'Sign in', email: 'Email', pass: 'Password', sublogin: 'Private. Sign in with your admin account.',
    google: 'Sign in with Google', or: 'or',
    gRedirecting: 'Taking you to Google...',
    gChecking: 'Checking your Google account...',
    gFallback: 'Open the Google sign-in page directly',
    gStuck: 'The page did not move. Use the link below.',
    gBlocked: 'Google blocked the sign-in because this page was opened inside another app. Open the dashboard in Chrome or Safari and try again.',
    gDenied: 'Google refused the sign-in for that account. If the Google project is still in testing, add that account as a test user, then try again.',
    gRedirectUri: 'Google rejected the return address for this app (redirect_uri_mismatch).',
    gRedirectNotAllowed: 'Supabase rejected the return address for this page.',
    gNoSession: 'Google sent you back without a session. Try again, or use the link below.',
    gFailed: 'Google sign-in did not finish.',
    all: 'All', windows: 'Windows', android: 'Android', refresh: 'Refresh', out: 'Sign out',
    live: 'live now', users: 'Users', dau: 'Daily', wau: 'Weekly', mau: 'Monthly', new7: 'New this week',
    ratings: 'Rating', avg: 'average', count: 'ratings', guests: 'guest devices',
    sat: 'Satisfaction', stars: 'Star distribution', readers: 'Readers over time', plat: 'Platforms',
    ver: 'Version adoption', feat: 'Feature usage', speed: 'Speed', targets: 'Targets',
    comments: 'What readers wrote', ann: 'Announcements',
    noComments: 'No written comments yet.', noAnn: 'No announcements yet.',
    draft: 'draft', liveb: 'live', publish: 'Publish', unpublish: 'Unpublish',
    seen: 'seen', dismissed: 'dismissed', saveDraft: 'Save draft', saved: 'Draft saved',
    annTitle: 'Title', annBody: 'Message to your readers', annMin: 'Min version (optional) e.g. 1.5.0',
    samples: 'samples', median: 'median', p95: 'p95', target: 'target', perMonth: 'per month', perDay: 'per day', perSession: 'per session',
    devices: 'devices', uses: 'uses', readersN: 'readers', generated: 'Updated',
    filterNote: 'Platform filter applies to platforms, versions, features and comments.',
    loadErr: 'Could not load the numbers.', badCreds: 'Wrong email or password.',
    notAdmin: 'That account is not an admin, so it cannot read these numbers.',
    noTrend: 'No weekly trend yet.', noDays: 'Not enough days yet: this fills in as the app is used.',
    events: 'events',
  },
  ar: {
    title: 'SV PDF', sub: 'المستخدمون والرضا والإصدارات والمزايا',
    login: 'تسجيل الدخول', email: 'البريد', pass: 'كلمة المرور', sublogin: 'خاص. سجّل بحساب المدير.',
    google: 'الدخول بجوجل', or: 'أو',
    gRedirecting: 'جارٍ تحويلك إلى جوجل...',
    gChecking: 'جارٍ التحقق من حساب جوجل...',
    gFallback: 'افتح صفحة الدخول بجوجل مباشرة',
    gStuck: 'لم تنتقل الصفحة. استخدم الرابط أدناه.',
    gBlocked: 'منع جوجل الدخول لأن الصفحة مفتوحة داخل تطبيق آخر. افتح اللوحة في كروم أو سفاري وحاول مرة أخرى.',
    gDenied: 'رفض جوجل الدخول لهذا الحساب. إن كان مشروع جوجل ما زال في وضع الاختبار، أضف هذا الحساب كمستخدم تجريبي ثم حاول مرة أخرى.',
    gRedirectUri: 'رفض جوجل عنوان العودة لهذا التطبيق (redirect_uri_mismatch).',
    gRedirectNotAllowed: 'رفض سوبابيز عنوان العودة لهذه الصفحة.',
    gNoSession: 'أعادك جوجل دون جلسة. حاول مرة أخرى أو استخدم الرابط أدناه.',
    gFailed: 'لم يكتمل الدخول بجوجل.',
    all: 'الكل', windows: 'ويندوز', android: 'أندرويد', refresh: 'تحديث', out: 'خروج',
    live: 'متصل الآن', users: 'المستخدمون', dau: 'يومي', wau: 'أسبوعي', mau: 'شهري', new7: 'جديد هذا الأسبوع',
    ratings: 'التقييم', avg: 'المتوسط', count: 'تقييم', guests: 'أجهزة بلا حساب',
    sat: 'الرضا', stars: 'توزيع النجوم', readers: 'القراء عبر الوقت', plat: 'المنصات',
    ver: 'انتشار الإصدارات', feat: 'استخدام المزايا', speed: 'السرعة', targets: 'المستهدفات',
    comments: 'ما كتبه القراء', ann: 'الإعلانات',
    noComments: 'لا توجد تعليقات مكتوبة بعد.', noAnn: 'لا توجد إعلانات بعد.',
    draft: 'مسودة', liveb: 'منشور', publish: 'نشر', unpublish: 'إلغاء النشر',
    seen: 'شاهدوه', dismissed: 'أغلقوه', saveDraft: 'حفظ كمسودة', saved: 'تم حفظ المسودة',
    annTitle: 'العنوان', annBody: 'رسالتك إلى القراء', annMin: 'أقل إصدار (اختياري) مثل 1.5.0',
    samples: 'قراءة', median: 'الوسيط', p95: 'الشريحة 95', target: 'المستهدف', perMonth: 'شهريًا', perDay: 'يوميًا', perSession: 'لكل جلسة',
    devices: 'جهاز', uses: 'استخدام', readersN: 'قارئ', generated: 'آخر تحديث',
    filterNote: 'فلتر المنصة يؤثر على المنصات والإصدارات والمزايا والتعليقات.',
    loadErr: 'تعذر تحميل الأرقام.', badCreds: 'البريد أو كلمة المرور غير صحيحة.',
    notAdmin: 'هذا الحساب ليس مديرًا، فلا يمكنه قراءة هذه الأرقام.',
    noTrend: 'لا يوجد اتجاه أسبوعي بعد.', noDays: 'الأيام غير كافية بعد: تمتلئ مع استخدام التطبيق.',
    events: 'حدث',
  },
};
const t = (k) => (T[S.lang] && T[S.lang][k]) || T.en[k] || k;

const $ = (s) => document.querySelector(s);
const el = (tag, attrs, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'class') n.className = v;
    else if (k === 'html') n.innerHTML = v;
    else if (k === 'text') n.textContent = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (v !== null && v !== undefined) n.setAttribute(k, v);
  }
  for (const kid of kids.flat()) if (kid != null) n.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  return n;
};
const svgEl = (tag, attrs) => {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, v);
  return n;
};
const fmt = (n) => (n === null || n === undefined || n === '' ? '—' : Number(n).toLocaleString(S.lang === 'ar' ? 'ar-EG' : 'en-GB'));
const dt = (s) => { if (!s) return '—'; const d = new Date(s); return isNaN(d) ? '—' : d.toLocaleDateString(S.lang === 'ar' ? 'ar-EG' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); };
const COLORS = ['#38BDF8', '#A78BFA', '#34D399', '#FBBF24', '#FB7185', '#60A5FA'];

/* ---------------- data source ---------------- */
const CFG = window.SVPDF_CONFIG || { mode: 'local' };
let LIVE = null;
const isLive = () => CFG.mode === 'supabase' && !!window.createLive;

/* ---------------- Google sign-in state ---------------- */
// Every way this can go wrong has to end in words on the card, never a silent no-op.
let gstat = null;                 // { key, arg, bad }, kept so a language switch redraws it
function drawGstat() {
  const n = $('#lg-gstat');
  if (!n) return;
  n.className = 'gstat' + (gstat && gstat.bad ? ' bad' : '');
  n.textContent = gstat ? t(gstat.key) : '';
  if (gstat && gstat.arg) {
    // the provider's own words, kept on their own line and left-to-right so they do not
    // scramble the Arabic sentence around them
    const raw = el('span', { class: 'raw', dir: 'ltr' });
    raw.textContent = '(' + gstat.arg + ')';
    n.append(raw);
  }
}
function setGstat(key, arg, bad) { gstat = key ? { key, arg: String(arg || ''), bad: !!bad } : null; drawGstat(); }
function cleanUrl() { try { history.replaceState(null, '', location.pathname); } catch {} }
const shortRaw = (s) => String(s || '').slice(0, 140);
// What the provider handed back: tokens in the fragment, a code in the query, or an error.
function readReturn() {
  const h = new URLSearchParams(String(location.hash || '').replace(/^#/, ''));
  const q = new URLSearchParams(String(location.search || '').replace(/^\?/, ''));
  const pick = (k) => h.get(k) || q.get(k) || '';
  return { token: pick('access_token'), code: pick('code'), error: pick('error') || pick('error_code'), errCode: pick('error_code'), desc: pick('error_description') || pick('msg') || '' };
}
function googleErrorKey(err, desc) {
  const s = (String(err || '') + ' ' + String(desc || '')).toLowerCase();
  if (s.includes('useragent') || s.includes('disallowed') || s.includes('may not be secure') || s.includes('webview')) return 'gBlocked';
  if (s.includes('access_denied')) return 'gDenied';
  if (s.includes('redirect_uri_mismatch')) return 'gRedirectUri';
  if (s.includes('redirect') && (s.includes('not allowed') || s.includes('invalid'))) return 'gRedirectNotAllowed';
  return 'gFailed';
}
// PKCE: without it Supabase can hand back a ?code= this page has no way to swap for a session.
async function pkcePair() {
  try {
    const b64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const verifier = b64(crypto.getRandomValues(new Uint8Array(32)));
    const challenge = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
    return { verifier, challenge };
  } catch { return null; }
}
const googleRedirect = () => location.origin + location.pathname;

async function dataLogin(email, password) {
  if (isLive()) {
    LIVE = window.createLive(CFG);
    const r = await LIVE.login(email, password);
    if (r.ok) { S.token = 'live'; localStorage.setItem('svpdf.dash.who', JSON.stringify(r.user)); return { ok: true }; }
    LIVE = null;
    return { ok: false, error: r.error };
  }
  const r = await api('/api/v1/admin/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  if (r.ok && r.body.session) { S.token = r.body.session.access_token; localStorage.setItem('svpdf.dash.token', S.token); return { ok: true }; }
  return { ok: false, error: r.status === 401 ? 'bad_credentials' : (r.body && r.body.error) };
}
async function dataOverview(days) {
  if (isLive()) { try { return { ok: true, body: await LIVE.overview(days) }; } catch (e) { return { ok: false, status: 0, body: { error: String(e) } }; } }
  return api('/api/v1/admin/overview?days=' + days);
}
async function dataAnnouncements() {
  if (isLive()) { try { return { ok: true, body: { announcements: await LIVE.announcements() } }; } catch (e) { return { ok: false, body: { announcements: [] } }; } }
  return api('/api/v1/admin/announcements');
}
async function dataCreateAnn(b) {
  if (isLive()) return LIVE.createAnnouncement(b);
  return api('/api/v1/admin/announcements', { method: 'POST', body: JSON.stringify(b) });
}
async function dataPublish(id, published) {
  if (isLive()) return LIVE.setPublished(id, published);
  return api('/api/v1/admin/announcements/' + id + '/publish', { method: 'POST', body: JSON.stringify({ published }) });
}

/* ---------------- api (development server) ---------------- */
async function api(path, opts = {}) {
  const r = await fetch(path, { ...opts, headers: { 'content-type': 'application/json', ...(S.token ? { authorization: 'Bearer ' + S.token } : {}), ...(opts.headers || {}) } });
  const body = await r.json().catch(() => ({}));
  return { status: r.status, ok: r.ok, body };
}

/* ---------------- charts ---------------- */
function donut(svg, segs, centerValue, centerLabel) {
  svg.replaceChildren();
  const total = segs.reduce((a, s) => a + s.value, 0) || 1;
  const cx = 80, cy = 80, r = 62, w = 18;
  const circ = 2 * Math.PI * r;
  let off = 0;
  svg.append(svgEl('circle', { cx, cy, r, fill: 'none', stroke: '#0D1930', 'stroke-width': w }));
  for (const s of segs) {
    const len = (s.value / total) * circ;
    const c = svgEl('circle', { cx, cy, r, fill: 'none', stroke: s.color, 'stroke-width': w, 'stroke-dasharray': `${Math.max(0, len - 3)} ${circ}`, 'stroke-dashoffset': -off, transform: `rotate(-90 ${cx} ${cy})`, 'stroke-linecap': 'round' });
    svg.append(c);
    off += len;
  }
  const v = svgEl('text', { x: cx, y: cy + 2, class: 'dv' }); v.textContent = centerValue; svg.append(v);
  const l = svgEl('text', { x: cx, y: cy + 20, class: 'dl' }); l.textContent = centerLabel; svg.append(l);
}

function gauge(svg, value, max, label, sub) {
  svg.replaceChildren();
  const cx = 100, cy = 100, r = 82, w = 16;
  const circ = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, (value || 0) / max));
  svg.append(svgEl('circle', { cx, cy, r, fill: 'none', stroke: '#0D1930', 'stroke-width': w }));
  const arc = svgEl('circle', { cx, cy, r, fill: 'none', stroke: 'url(#grad)', 'stroke-width': w, 'stroke-dasharray': `${pct * circ * 0.75} ${circ}`, 'stroke-dashoffset': 0, transform: `rotate(135 ${cx} ${cy})`, 'stroke-linecap': 'round' });
  const defs = svgEl('defs');
  const grad = svgEl('linearGradient', { id: 'grad', x1: '0', y1: '0', x2: '1', y2: '1' });
  grad.append(svgEl('stop', { offset: '0', 'stop-color': '#0EA5E9' }), svgEl('stop', { offset: '1', 'stop-color': '#38BDF8' }));
  defs.append(grad); svg.append(defs, arc);
  const v = svgEl('text', { x: cx, y: cy + 8, class: 'gv' }); v.textContent = value === null || value === undefined ? '—' : value; svg.append(v);
  const l = svgEl('text', { x: cx, y: cy + 28, class: 'gl' }); l.textContent = label; svg.append(l);
  if (sub) { const s = svgEl('text', { x: cx, y: cy + 46, class: 'gl' }); s.textContent = sub; svg.append(s); }
}

function lineChart(svg, pts, label) {
  svg.replaceChildren();
  const W = 600, H = 200, pad = 26;
  const max = Math.max(1, ...pts.map((p) => p.y));
  const stepX = pts.length > 1 ? (W - pad * 2) / (pts.length - 1) : 0;
  const y = (v) => H - pad - (v / max) * (H - pad * 2);
  for (let i = 0; i <= 3; i++) {
    const yy = pad + ((H - pad * 2) / 3) * i;
    svg.append(svgEl('line', { x1: pad, y1: yy, x2: W - pad, y2: yy, stroke: '#1B2A47', 'stroke-width': 1 }));
    const lab = svgEl('text', { x: pad - 6, y: yy + 4, fill: '#6B82A4', 'font-size': 10, 'text-anchor': 'end' });
    lab.textContent = Math.round(max - (max / 3) * i);
    svg.append(lab);
  }
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${pad + i * stepX},${y(p.y)}`).join(' ');
  const area = `${line} L${pad + (pts.length - 1) * stepX},${H - pad} L${pad},${H - pad} Z`;
  svg.append(svgEl('path', { d: area, fill: 'rgba(56,189,248,.14)' }));
  svg.append(svgEl('path', { d: line, fill: 'none', stroke: '#38BDF8', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
  pts.forEach((p, i) => {
    svg.append(svgEl('circle', { cx: pad + i * stepX, cy: y(p.y), r: 2.6, fill: '#38BDF8' }));
  });
}

function barBlock(label, value, max, cls, right) {
  const pct = max ? Math.max(2, Math.round((value / max) * 100)) : 0;
  return el('div', { class: 'bar ' + (cls || '') },
    el('span', { class: 'lab', text: label }),
    el('span', { class: 'val', text: right === undefined ? fmt(value) : right }),
    el('div', { class: 'track' }, el('div', { class: 'fill', style: `width:${pct}%` })));
}

function ring(pct, label, sub, color) {
  const r = 34, circ = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(100, pct || 0));
  return el('div', { class: 'ring', html:
    `<svg viewBox="0 0 90 90"><circle cx="45" cy="45" r="${r}" fill="none" stroke="#0D1930" stroke-width="9"/>` +
    `<circle cx="45" cy="45" r="${r}" fill="none" stroke="${color || '#38BDF8'}" stroke-width="9" stroke-linecap="round" ` +
    `stroke-dasharray="${(p / 100) * circ} ${circ}" transform="rotate(-90 45 45)"/>` +
    `<text x="45" y="50" fill="#E8EFF9" font-size="17" font-weight="700" text-anchor="middle">${p}%</text></svg>` +
    `<div class="lab">${label}</div><div class="sub">${sub || ''}</div>` });
}

/* ---------------- render ---------------- */
function renderKpis(d) {
  const box = $('#kpis'); box.replaceChildren();
  const u = d.users || {};
  const cards = [
    { k: t('live'), v: fmt((d.live && d.live.count) || 0), s: t('devices') },
    { k: t('users'), v: fmt(u.total), s: (u.guests || 0) + ' ' + t('guests') },
    { k: t('dau'), v: fmt(u.dau), s: t('wau') + ' ' + fmt(u.wau) + ' · ' + t('mau') + ' ' + fmt(u.mau) },
    { k: t('new7'), v: fmt(u.new_7d), s: (u.new_in_range || 0) + ' / ' + d.range_days + 'd' },
    { k: t('ratings'), v: d.ratings && d.ratings.average !== null ? d.ratings.average : '—', s: fmt(d.ratings && d.ratings.count) + ' ' + t('count') },
    { k: t('events'), v: fmt(d.events_total), s: fmt(d.annotations_total) + ' ink' },
  ];
  for (const c of cards) box.append(el('div', { class: 'kpi' }, el('div', { class: 'k', text: c.k }), el('div', { class: 'v', text: c.v }), el('div', { class: 's', text: c.s })));
}

function renderSatisfaction(d) {
  const r = d.ratings || {};
  gauge($('#gauge'), r.average, 5, t('avg'), '/ 5');
  const side = $('#sat-side'); side.replaceChildren();
  side.append(el('div', { class: 'kpi', style: 'background:#101D35' },
    el('div', { class: 'k', text: t('count') }), el('div', { class: 'v', text: fmt(r.count) })));
  const trend = (r.trend || []).filter((x) => x.avg !== null).slice(-6);
  if (trend.length) {
    const max = 5;
    for (const w of trend) side.append(barBlock(w.week_start.slice(5), w.avg, max, 'green', w.avg + ' ★'));
  } else side.append(el('div', { class: 'empty', text: t('noTrend') }));
}

function renderStars(d) {
  const box = $('#stars'); box.replaceChildren();
  const dist = (d.ratings && d.ratings.distribution) || [];
  const max = Math.max(1, ...dist.map((x) => x.count));
  for (const s of dist.slice().reverse()) box.append(barBlock('★'.repeat(s.stars), s.count, max, 'amber', fmt(s.count)));
}

function renderUsers(d) {
  const pts = (d.activity || []).map((a) => ({ x: a.day, y: a.users }));
  if (pts.length < 2) {
    const svg = $('#line'); svg.replaceChildren();
    const msg = svgEl('text', { x: 300, y: 100, fill: '#6B82A4', 'font-size': 12, 'text-anchor': 'middle' });
    msg.textContent = t('noDays');
    svg.append(svgEl('line', { x1: 26, y1: 170, x2: 574, y2: 170, stroke: '#1B2A47' }), msg);
  } else lineChart($('#line'), pts);
  const lg = $('#line-legend'); lg.replaceChildren();
  lg.append(el('span', {}, el('i', { style: 'background:#38BDF8' }), t('readersN')),
    el('span', { class: 'muted', text: (d.activity && d.activity.length ? dt(d.activity[0].day) + ' → ' + dt(d.activity[d.activity.length - 1].day) : '') }));
}

function renderPlatforms(d) {
  const list = (d.platforms || []).filter((p) => S.plat === 'all' || p.platform === S.plat);
  donut($('#donut-plat'), list.map((p, i) => ({ value: p.devices, color: COLORS[i % COLORS.length] })), fmt(list.reduce((a, p) => a + p.devices, 0)), t('devices'));
  const lg = $('#plat-legend'); lg.replaceChildren();
  list.forEach((p, i) => lg.append(el('div', { class: 'bar' },
    el('span', { class: 'lab' }, el('i', { style: `display:inline-block;width:9px;height:9px;border-radius:3px;background:${COLORS[i % COLORS.length]};margin-inline-end:7px` }), p.platform),
    el('span', { class: 'val', text: fmt(p.users) + ' ' + t('readersN') }),
    el('div', { class: 'track' }, el('div', { class: 'fill', style: `width:${Math.max(3, p.share || (p.devices / Math.max(1, list[0].devices)) * 100)}%` })))));
}

function renderVersions(d) {
  const box = $('#versions'); box.replaceChildren();
  const list = (d.versions || []).filter((v) => S.plat === 'all' || v.platform === S.plat).slice(0, 8);
  const max = Math.max(1, ...list.map((v) => v.devices));
  if (!list.length) { box.append(el('div', { class: 'empty', text: '—' })); return; }
  for (const v of list) box.append(barBlock(v.platform + ' ' + v.version, v.devices, max, 'violet', fmt(v.devices) + ' · ' + v.share + '%'));
}

function renderFeatures(d) {
  const box = $('#features'); box.replaceChildren();
  const list = (d.features || []).map((f) => ({ ...f, uses: S.plat === 'all' ? f.uses : ((f.by_platform || {})[S.plat] || 0) })).filter((f) => f.uses > 0).sort((a, b) => b.uses - a.uses).slice(0, 8);
  const max = Math.max(1, ...list.map((f) => f.uses));
  if (!list.length) { box.append(el('div', { class: 'empty', text: '—' })); return; }
  for (const f of list) box.append(barBlock(f.feature, f.uses, max, '', fmt(f.uses) + ' · ' + fmt(f.users) + ' ' + t('readersN')));
}

function renderSpeed(d) {
  const box = $('#speed'); box.replaceChildren();
  const list = d.performance || [];
  if (!list.length) { box.append(el('div', { class: 'empty', text: '—' })); return; }
  for (const p of list) {
    const target = (d.targets || []).find((x) => x.metric === 'perf_' + p.metric);
    const ok = target && p.median_ms !== null ? p.median_ms <= target.target : null;
    box.append(el('div', { class: 'bar ' + (ok === true ? 'green' : ok === false ? 'rose' : '') },
      el('span', { class: 'lab', text: p.metric.replace(/_/g, ' ') }),
      el('span', { class: 'val', text: fmt(p.median_ms) + ' ms · p95 ' + fmt(p.p95_ms) }),
      el('div', { class: 'track' }, el('div', { class: 'fill', style: `width:${Math.min(100, ((p.median_ms || 0) / Math.max(1, (target ? target.target : p.p95_ms || 1))) * 100)}%` }))));
  }
}

function renderTargets(d) {
  const box = $('#targets'); box.replaceChildren();
  for (const tg of d.targets || []) {
    const pct = tg.pct === null || tg.pct === undefined ? 0 : Math.min(100, Math.max(0, tg.pct));
    const color = tg.met === true ? '#34D399' : tg.met === false ? '#FB7185' : '#38BDF8';
    box.append(ring(pct, tg.metric.replace(/^perf_/, '').replace(/_/g, ' '), (tg.actual === null ? '—' : fmt(tg.actual)) + ' / ' + fmt(tg.target), color));
  }
}

function renderComments(d) {
  const box = $('#comments'); box.replaceChildren();
  const list = ((d.ratings && d.ratings.latest) || []).filter((c) => S.plat === 'all' || c.platform === S.plat);
  if (!list.length) { box.append(el('div', { class: 'empty', text: t('noComments') })); return; }
  for (const c of list) {
    box.append(el('div', { class: 'cmt' },
      el('div', { class: 'stars', text: '★'.repeat(c.stars) + '☆'.repeat(5 - c.stars) }),
      el('div', { class: 'txt', text: c.comment || '—' }),
      el('div', { class: 'meta' },
        el('span', { class: 'tag', text: c.platform || '—' }),
        el('span', { class: 'tag', text: 'v' + (c.app_version || '—') }),
        el('span', { text: dt(c.created_at) }))));
  }
}

function renderAnnouncements() {
  const box = $('#ann-list'); box.replaceChildren();
  if (!S.ann.length) { box.append(el('div', { class: 'empty', text: t('noAnn') })); return; }
  for (const a of S.ann) {
    const pub = el('button', { class: 'mini', onclick: () => toggleAnn(a) }, a.published ? t('unpublish') : t('publish'));
    box.append(el('div', { class: 'ann' },
      el('div', { class: 'h' }, el('b', { text: a.title }), el('span', { class: 'badge ' + (a.published ? 'live' : 'draft'), text: a.published ? t('liveb') : t('draft') })),
      el('div', { class: 'body', text: a.body }),
      el('div', { class: 'meta' },
        el('span', { class: 'tag', text: a.target_platform === 'all' ? t('all') : a.target_platform }),
        a.target_min_version ? el('span', { class: 'tag', text: '≥ ' + a.target_min_version }) : null,
        el('span', { text: fmt(a.seen) + ' ' + t('seen') }),
        el('span', { text: fmt(a.dismissed) + ' ' + t('dismissed') }),
        el('span', { text: dt(a.published_at || a.created_at) }),
        pub)));
  }
}

function render() {
  const d = S.data; if (!d) return;
  renderKpis(d); renderSatisfaction(d); renderStars(d); renderUsers(d); renderPlatforms(d);
  renderVersions(d); renderFeatures(d); renderSpeed(d); renderTargets(d); renderComments(d);
  renderAnnouncements();
  $('#h-live').textContent = (d.live && d.live.count ? d.live.count : 0) + ' ' + t('live');
  $('#foot').textContent = t('generated') + ' ' + new Date(d.generated_at).toLocaleString(S.lang === 'ar' ? 'ar-EG' : 'en-GB') + ' · ' + t('filterNote');
}

function applyLang() {
  document.documentElement.lang = S.lang;
  document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
  const set = (sel, txt) => { const n = $(sel); if (n) n.textContent = txt; };
  set('#lg-title', t('title')); set('#lg-sub', t('sublogin')); set('#lg-email-l', t('email')); set('#lg-pass-l', t('pass')); set('#lg-go', t('login'));
  set('#lg-google', t('google')); set('#lg-or', t('or')); set('#lg-google-link', t('gFallback'));
  const gl = $('#lg-google-link'); if (gl) gl.classList.toggle('hidden', !isLive());
  drawGstat();
  set('#h-title', t('title')); set('#h-sub', t('sub')); set('#t-sat', t('sat')); set('#t-stars', t('stars'));
  set('#t-users', t('readers')); set('#t-plat', t('plat')); set('#t-ver', t('ver')); set('#t-feat', t('feat'));
  set('#t-speed', t('speed')); set('#t-targets', t('targets')); set('#t-comments', t('comments')); set('#t-ann', t('ann'));
  set('#pl-all', t('all')); set('#pl-win', t('windows')); set('#pl-and', t('android'));
  set('#ap-all', t('all')); set('#ap-win', t('windows')); set('#ap-and', t('android'));
  set('#ann-go', t('saveDraft')); $('#ann-title').placeholder = t('annTitle');
  $('#ann-body').placeholder = t('annBody'); $('#ann-minver').placeholder = t('annMin');
  $('#lang').textContent = S.lang === 'ar' ? 'EN' : 'ع';
  render();
}

/* ---------------- data ---------------- */
async function load() {
  const [ov, an] = await Promise.all([dataOverview(S.days), dataAnnouncements()]);
  if (ov.status === 401) { signOut(); return; }
  if (!ov.ok) { $('#foot').textContent = t('loadErr'); return; }
  S.data = ov.body;
  S.ann = (an.ok && an.body.announcements) || [];
  render();
}

async function toggleAnn(a) {
  const r = await dataPublish(a.id, !a.published);
  if (r.ok) load();
}

function signOut() {
  S.token = ''; LIVE = null; localStorage.removeItem('svpdf.dash.token'); localStorage.removeItem('svpdf.dash.who');
  clearInterval(S.timer);
  $('#main').classList.add('hidden'); $('#login').classList.remove('hidden');
}

/* ---------------- wiring ---------------- */
function wire() {
  $('#lg-google').addEventListener('click', async () => {
    if (!isLive()) { setGstat('gFailed'); return; }
    LIVE = LIVE || window.createLive(CFG);
    const link = $('#lg-google-link');
    setGstat('gRedirecting');
    const p = await pkcePair();
    try { if (p) sessionStorage.setItem('svpdf.pkce', p.verifier); else sessionStorage.removeItem('svpdf.pkce'); } catch {}
    const target = LIVE.googleUrl(googleRedirect(), p && p.challenge);
    if (link) link.href = target;
    window.location.href = target;
    // if the navigation never happens, say so instead of leaving a dead button
    setTimeout(() => { if (document.visibilityState !== 'hidden') setGstat('gStuck', '', true); }, 3500);
  });
  $('#lg-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('#lg-err').textContent = '';
    const r = await dataLogin($('#lg-email').value.trim(), $('#lg-pass').value);
    if (!r.ok) { $('#lg-err').textContent = r.error === 'bad_credentials' ? t('badCreds') : r.error === 'not_admin' ? t('notAdmin') : (r.error || t('loadErr')); return; }
    $('#login').classList.add('hidden'); $('#main').classList.remove('hidden');
    await load();
    clearInterval(S.timer); S.timer = setInterval(load, 30000);
  });

  $('#lang').addEventListener('click', () => { S.lang = S.lang === 'ar' ? 'en' : 'ar'; localStorage.setItem('svpdf.dash.lang', S.lang); applyLang(); });
  $('#refresh').addEventListener('click', load);
  $('#out').addEventListener('click', signOut);
  for (const b of document.querySelectorAll('#range button')) {
    b.addEventListener('click', () => {
      S.days = Number(b.dataset.days);
      localStorage.setItem('svpdf.dash.days', S.days);
      for (const x of document.querySelectorAll('#range button')) x.classList.toggle('on', x === b);
      load();
    });
  }
  for (const b of document.querySelectorAll('#platform button')) {
    b.addEventListener('click', () => {
      S.plat = b.dataset.plat;
      for (const x of document.querySelectorAll('#platform button')) x.classList.toggle('on', x === b);
      render();
    });
  }
  for (const b of document.querySelectorAll('#ann-plat button')) {
    b.addEventListener('click', () => {
      S.annPlat = b.dataset.plat;
      for (const x of document.querySelectorAll('#ann-plat button')) x.classList.toggle('on', x === b);
    });
  }
  $('#ann-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const r = await dataCreateAnn({
      title: $('#ann-title').value.trim(), body: $('#ann-body').value.trim(),
      target_platform: S.annPlat, target_min_version: $('#ann-minver').value.trim() || null,
    });
    if (r.ok) { $('#ann-title').value = ''; $('#ann-body').value = ''; $('#ann-minver').value = ''; $('#ann-msg').textContent = t('saved'); await load(); }
    else $('#ann-msg').textContent = r.body.error || t('loadErr');
  });
}

(async function start() {
  wire(); applyLang();
  const showCard = () => { $('#main').classList.add('hidden'); $('#login').classList.remove('hidden'); };

  if (!isLive()) {
    if (S.token) {
      $('#login').classList.add('hidden'); $('#main').classList.remove('hidden');
      await load();
      if (S.data) { clearInterval(S.timer); S.timer = setInterval(load, 30000); }
      else { showCard(); }
    } else {
      showCard();
    }
    return;
  }

  LIVE = window.createLive(CFG);
  const glink = $('#lg-google-link');
  if (glink) glink.href = LIVE.googleUrl(googleRedirect());

  const enter = async (r) => {
    if (r.ok) {
      localStorage.setItem('svpdf.dash.who', JSON.stringify(r.user));
      cleanUrl(); setGstat('');
      $('#login').classList.add('hidden'); $('#main').classList.remove('hidden');
      await load();
      if (S.data) { clearInterval(S.timer); S.timer = setInterval(load, 30000); return; }
      showCard(); setGstat('loadErr', '', true); return;
    }
    cleanUrl(); showCard();
    if (r.error === 'not_admin') setGstat('notAdmin', '', true);
    else if (r.error === 'profile_unreadable') setGstat('gFailed', 'no profile row', true);
    else if (r.error === 'session_invalid') setGstat('gFailed', 'session rejected', true);
    else setGstat('gFailed', shortRaw(r.error), true);
  };

  // back from Google: an error, a token in the fragment, or a code in the query
  const ret = readReturn();
  if (ret.error) {
    cleanUrl(); showCard();
    setGstat(googleErrorKey(ret.error + ' ' + ret.errCode, ret.desc), shortRaw(ret.desc || ret.error), true);
    return;
  }
  if (ret.token) { setGstat('gChecking'); await enter(await LIVE.resume()); return; }
  if (ret.code) {
    let verifier = '';
    try { verifier = sessionStorage.getItem('svpdf.pkce') || ''; sessionStorage.removeItem('svpdf.pkce'); } catch {}
    if (!verifier) { cleanUrl(); showCard(); setGstat('gNoSession', '', true); return; }
    setGstat('gChecking');
    await enter(await LIVE.exchange(ret.code, verifier));
    return;
  }
  showCard();
})();
