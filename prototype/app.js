{
const M = Moonsulk, $ = s => document.querySelector(s), T = () => M.today();
const fmt = (k, o = { day: 'numeric', month: 'short' }) => new Date(M.num(k) * 864e5).toLocaleDateString('en-GB', { ...o, timeZone: 'UTC' });
const FULL = { weekday: 'long', day: 'numeric', month: 'long' }, plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const calm = matchMedia('(prefers-reduced-motion:reduce)');

/* ---------- Words ---------- */
const LEVELS = ['Fine', 'Fine, technically', 'Don’t start', 'Under the blanket', 'Do not perceive me'];
const TYPES = [
  ['Silent Sulker', 'You go dark, tell nobody and come back with a haircut.', 'Starts near the new moon', 12, 3],
  ['Slow Simmer', 'You say “it’s fine” at gradually increasing volume.', 'Starts as the moon grows', 100, 2.3],
  ['Dramatic Eclipse', 'You don’t enter a mood. You premiere it.', 'Starts near the full moon', 192, 4],
  ['Professional Sigher', 'One exhale and the whole room apologises.', 'Starts as the moon shrinks', 262, 2.5]];
const FLOW = ['None', 'Light', 'Medium', 'Heavy'], MOOD = ['Calm', 'Bright', 'Weepy', 'Irritable', 'Anxious', 'Flat', 'Cuddly', 'Feral'], SYM = ['Cramps', 'Headache', 'Bloating', 'Sore chest', 'Tired', 'Cravings', 'Back ache', 'Bad sleep', 'Breakouts', 'Nausea', 'Hot flushes', 'Libido'];
const pick = (a, k, extra = 0) => a[(M.num(k) + extra) % a.length];

/* ---------- State, kept in this browser only ---------- */
const KEY = 'moonsulk-proto-1', PAST = 180, AHEAD = 45;
const sample = () => { const t = M.num(T()), at = n => M.key(t - n), logs = {}, starts = [136, 107, 80, 51, 24].map(at);
  const L = (n, flow, mood, sym, lvl = null) => logs[at(n)] = { flow, mood, sym, lvl };
  L(109, null, ['Irritable'], ['Cravings']); L(107, 2, ['Flat'], ['Cramps']); L(83, null, ['Weepy'], ['Cravings', 'Bad sleep']); L(80, 3, [], ['Cramps', 'Tired'], 4);
  L(54, null, ['Irritable'], ['Bloating']); L(52, null, ['Weepy'], []); L(51, 2, [], ['Cramps', 'Back ache']); L(27, null, ['Irritable'], ['Cravings', 'Tired']);
  L(24, 3, ['Flat'], ['Cramps'], 4); L(23, 2, ['Flat'], ['Tired'], 4); L(12, null, ['Bright'], []); L(1, null, ['Irritable'], ['Cravings']);
  return { v: 2, sample: true, on: T(), starts, typical: 28, len: 5, birth: '1999-11-08', discreet: false, them: 'Virgo', logs }; };
const blank = o => ({ v: 2, sample: false, starts: [], typical: 28, len: 5, birth: '', discreet: false, them: '', logs: {}, ...o });
const isDay = k => /^\d{4}-\d\d-\d\d$/.test(k) && M.key(M.num(k)) === k;
const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.starts) && s.logs && !(s.sample && s.on !== T())) return { ...blank(), ...s }; } catch {} return sample(); };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
let meeting = false, S = load(), undo, timer, poke = 0, origin = M.num(T()) - PAST, pos = PAST, sel = T(), calTab = 'months', youTab = 'type';
const toast = (msg, old) => { undo = () => { S = JSON.parse(old); save(); refresh(); }; $('#toast span').textContent = msg; $('#toast').hidden = false; clearTimeout(timer); timer = setTimeout(() => $('#toast').hidden = true, 6000); };
const start = k => { S.starts = S.starts.filter(s => Math.abs(M.num(s) - M.num(k)) >= 10).concat(k).sort(); };

/* ---------- Reading a day ---------- */
const day = k => M.day(S.starts, k, T(), S.typical, S.len);
const level = k => S.logs[k]?.lvl ?? day(k)?.level ?? 0;
const bled = k => { const n = M.num(k), f = S.logs[k]?.flow; return n <= M.num(T()) && (S.starts.includes(k) || f > 0 || f !== 0 && S.starts.some(s => n > M.num(s) && n < M.num(s) + S.len)); };
const type = () => { const s = S.starts[S.starts.length - 1]; return s ? Math.floor(((M.sky(s).angle + 45) % 360) / 90) : -1; };
const range = (a, b) => fmt(a, { month: 'short' }) === fmt(b, { month: 'short' }) ? `${fmt(a, { day: 'numeric' })}–${fmt(b)}` : `${fmt(a)} – ${fmt(b)}`;
const stats = (k, d) => { if (!d) return []; const a = [`Day ${d.day}`, d.when === 'future' ? 'if things go to plan' : Lines.phase[M.phase(d)][0]];
  if (d.when === 'today') return [a, d.late ? [`+${d.late}`, d.late === 1 ? 'day past your usual' : 'days past your usual'] : d.onPeriod ? [range(d.from, d.to), 'next one, probably'] : d.inFrom <= 0 ? ['Any day', `probably by ${fmt(d.to)}`] : [`${d.inFrom}–${d.inTo}`, 'days until your period']];
  if (d.when === 'past') return [a, bled(k) ? ['Period', FLOW[S.logs[k]?.flow] ? `${FLOW[S.logs[k].flow].toLowerCase()} flow` : 'logged'] : d.toNext ? [`${d.toNext}`, `${d.toNext === 1 ? 'day' : 'days'} before your period`] : null].filter(Boolean);
  return [a, d.likely ? ['Likely', 'your period starts about now'] : d.onPeriod ? ['Period', 'probably still going'] : null].filter(Boolean); };

/* ---------- The moon ---------- */
const flat = (cv, o) => { const x = cv.getContext('2d'); if (!x) return; const { w, h, scale, angle, level, cx, cy, r } = o; cv.width = w * scale; cv.height = h * scale; x.scale(scale, scale); // no WebGL: a plain drawing
  x.fillStyle = '#1b1826'; x.fillRect(0, 0, w, h); x.fillStyle = '#6d6068'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
  const a = angle > 180 ? 360 - angle : angle, c = Math.cos(a * Math.PI / 180); x.save(); x.translate(cx, cy); if (angle > 180) x.scale(-1, 1); x.fillStyle = '#f6e9d6'; x.beginPath(); x.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); x.ellipse(0, 0, Math.abs(c) * r, r, 0, Math.PI / 2, -Math.PI / 2, c > 0); x.fill(); x.restore();
  x.fillStyle = '#210a10'; for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * r * .33, cy, r * .13, 0, Math.PI); x.fill(); } x.fillStyle = '#4d1421'; x.fillRect(0, cy + r * (1.2 - level * .25), w, h); };
const canvas = $('#sky'); let scene = null; try { scene = Scene(canvas); } catch (e) { console.warn(e); }
const cur = { angle: null, level: 0, look: 0, blink: 0 }; let asleep = false; const want = { angle: 0, level: 0, look: 0 }; let raf = 0, blinkAt = 0, sharp = false;
const geo = () => { const w = $('#hero').clientWidth, h = $('#hero').clientHeight; return { w, h, cx: w / 2, cy: h * .305, r: Math.min(w * .40, h * .213), text: $('#say').offsetTop }; };
const paint = scale => { const g = geo(); if (!g.w) return; const o = { ...g, ...cur, scale }; scene ? scene.draw(o) : flat(canvas, o); thread(o); };
// One stitch per cycle day along the hem, with the needle at the day you're on.
const thread = o => { const el = $('#thread'), i = Math.round(pos), d = day(M.key(origin + i)); if (!d || meeting) { el.innerHTML = ''; return; }
  const n = Math.max(d.length, d.day), at = Math.max(1, Math.min(n, d.day + pos - i)), step = (o.w - 44) / n, off = o.r * .185, xy = t => { const x = 22 + (t - .5) * step; return [x, Scene.hem(o, x) + off]; };
  let h = ''; for (let k = 1; k <= n; k++) { const [x, y] = xy(k - .3), [x2, y2] = xy(k + .3); h += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${k <= S.len ? '#ff7d86' : '#f6e9d6'}" opacity="${k <= at ? 1 : .34}"/>`; }
  const [x, y] = xy(at); el.setAttribute('viewBox', `0 0 ${o.w} ${o.h}`);
  el.innerHTML = `${h}<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${at > n * .8 ? -128 : -52})"><path d="M-9 0L23 -1.300Q27 0 23 1.300z" transform="translate(0 0)" fill="#210a10" stroke="#210a10" stroke-width="4" opacity=".45"/><path d="M-9 0L22 -1.900Q28 0 22 1.900z" fill="#fff8ea" stroke="none"/><path d="M19.500 0h3.500" stroke="#4d1421" stroke-width="1.400"/></g>`; };
const turn = (a, b) => ((b - a + 540) % 360) - 180;
const frame = t => { raf = 0; if ($('#today').hidden) return; let busy = false;
  if (cur.angle === null || calm.matches) Object.assign(cur, want, { blink: asleep ? 1 : 0 }); else {
    const da = turn(cur.angle, want.angle); cur.angle = Math.abs(da) < .15 ? want.angle : (busy = true, cur.angle + da * .24);
    for (const [k, v] of [['level', .15], ['look', .16]]) { const d = want[k] - cur[k]; cur[k] = Math.abs(d) < .004 ? want[k] : (busy = true, cur[k] + d * v); }
    if (asleep || cur.blink && !blinkAt) { const d = (asleep ? 1 : 0) - cur.blink; cur.blink = Math.abs(d) < .02 ? +asleep : (busy = true, cur.blink + d * .09); }
    else if (blinkAt) { const p = (t - blinkAt) / 240; if (p >= 1) { blinkAt = 0; cur.blink = 0; } else cur.blink = Math.sin(Math.max(0, p) * Math.PI); busy = true; } }
  const q = devicePixelRatio || 1; paint(busy ? Math.min(q, 1.25) : Math.min(q, 2)); if (busy) kick(); };
const kick = () => { raf = raf || requestAnimationFrame(frame); };
const blink = () => { if (!calm.matches && !$('#today').hidden && !document.hidden) { blinkAt = performance.now(); kick(); } };
(function nap() { setTimeout(() => { blink(); nap(); }, 4500 + Math.random() * 5000); })();
const aim = lvl => { const i = Math.floor(pos), f = pos - i, e = f * f * (3 - 2 * f), a = M.key(origin + i), b = M.key(origin + i + 1);
  want.angle = M.angleAt(origin + pos); want.level = lvl ?? level(a) * (1 - e) + (f ? level(b) * e : 0); want.look = (want.level < 1 ? .1 : .9) * (poke % 2 ? -1 : 1); kick(); };

/* ---------- Today ---------- */
const drawRuler = () => { origin = M.num(T()) - PAST; $('#ruler').innerHTML = Array.from({ length: PAST + AHEAD + 1 }, (_, i) => { const k = M.key(origin + i), d = day(k);
  return `<i data-i="${i}" class="${bled(k) ? 'p' : d?.likely ? 'e' : ''}">${i === PAST ? 'Now' : fmt(k, { weekday: 'short' }).slice(0, 2)}<b>${fmt(k, { day: 'numeric' })}</b><u></u></i>`; }).join(''); };
const drawDay = () => { const k = sel, d = day(k), s = M.sky(k), l = level(k), now = T(), n = M.num(k) - M.num(now), L = S.logs[k];
  $('#date').textContent = fmt(k, FULL); $('#phase').innerHTML = `${s.phase}<br><span style="font-weight:400;font-size:14px">${s.lit}% lit</span>`;
  $('#sub').textContent = n ? 'Back to today' : S.sample ? 'Sample data. Use mine' : ''; $('#sub').hidden = !$('#sub').textContent || meeting;
  $('#quip').textContent = d ? pick(Lines.daily[l], k, poke) : 'Tell me when it last started and I’ll sulk accordingly.';
  $('#nums').innerHTML = stats(k, d).map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('');
  $('#act').textContent = n > 0 ? 'Today' : !d && !n ? 'Set up' : n ? `Log ${fmt(k)}` : 'Log today';
  const r = $('#ruler'); r.setAttribute('aria-valuemin', -PAST); r.setAttribute('aria-valuemax', AHEAD); r.setAttribute('aria-valuenow', n); r.setAttribute('aria-valuetext', `${fmt(k, FULL)}, ${s.phase}${d ? `, day ${d.day}` : ''}`);
  canvas.setAttribute('aria-label', `${s.phase}. The moon’s mood: ${LEVELS[l]}`);
  const me = S.birth && M.sunSign(S.birth).replace(/^/, ''), tol = Math.max(0, Math.min(4, (M.num(k) * 7 + M.SIGNS.indexOf(S.them) * 5) % 5 + (l > 2 ? -1 : l < 1 ? 1 : 0)));
  const t = day(now), had = L ? [FLOW[L.flow] && L.flow ? `${FLOW[L.flow]} flow` : '', ...L.mood, ...L.sym].filter(Boolean) : [];
  $('#more').innerHTML = `${had.length ? `<section><h2>${n ? 'You logged' : 'Logged today'}</h2><p>${had.join(', ')}</p></section>` : ''}
<section><h2>Moon in ${s.moonSign}</h2><p>${pick(Lines.moon[s.moonSign], k)}${s.retro ? ' Mercury is in retrograde, so blame that.' : ''}</p>${me ? `<h3>You, a ${me}</h3><p>${pick(Lines.sun[me], k)}</p>` : ''}</section>
${d ? `<section><h2>What’s going on in there</h2>${curve(d)}<p>${Lines.phase[M.phase(d)][1]}</p><p class="fine">A textbook pattern placed on your dates, not a measurement. Don’t use it to avoid or plan a pregnancy.</p></section>` : ''}
<section><h2>Who is testing you today?</h2><div class="signs" role="radiogroup" aria-label="Their sign">${M.SIGNS.map(x => `<button role="radio" aria-checked="${S.them === x}" data-them="${x}">${x}</button>`).join('')}</div>${S.them ? `<p>${Lines.them[S.them]}</p><div class="tol"><span>${[0, 1, 2, 3, 4].map(i => `<u class="${i <= tol ? 'y' : ''}"></u>`).join('')}</span><b>${Lines.verdict[tol]}</b></div>` : '<p>Pick their sign. I’ll take your side.</p>'}</section>
${t ? `<section><h2>Your cycle</h2><dl style="margin-top:6px"><div><dt>Usual length</dt><dd>${plural(t.length, 'day')}</dd></div><div><dt>Next start</dt><dd>${range(t.from, t.to)}</dd></div><div><dt>Sulk level</dt><dd>${LEVELS[l]}</dd></div></dl></section>` : ''}
<section><p class="fine" style="margin:0">Dates are estimated from what you log. They aren’t birth control or medical advice. The astrology is for fun and never changes them.</p></section>`; showSign(); };
const showSign = () => { const b = $('.signs [aria-checked=true]'), r = $('.signs'); if (b) r.scrollLeft = b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2; };
const curve = d => { const w = $('#today').clientWidth - 40, h = 132, b = 108, n = Math.max(d.length, d.day), ov = Math.max(S.len + 2, d.length - 14), g = (x, s) => Math.exp(-((x / s) ** 2)), X = t => (t - 1) / (n - 1) * w;
  const E = t => .14 + .72 * g(t - ov + 1, t < ov - 1 ? 4.6 : 2) + .40 * g(t - ov - 7, 4.6), P = t => .07 + .80 * g(t - ov - 7, 4.7), path = f => Array.from({ length: 61 }, (_, i) => { const t = 1 + (n - 1) * i / 60; return `${i ? 'L' : 'M'}${X(t).toFixed(1)} ${(b - f(t) * 92).toFixed(1)}`; }).join('');
  const x = X(d.day); return `<svg class="cur" width="${w}" height="${h}" role="img" aria-label="Typical estrogen and progesterone over a cycle, with day ${d.day} marked"><rect width="${X(S.len + .5).toFixed(1)}" height="${b}" fill="#c9303f" opacity=".32" rx="6"/><path d="${path(P)}" stroke="#ff9a8c"/><path d="${path(E)}" stroke="#f6e9d6"/>
<text x="${Math.max(0, X(ov - 3.2)).toFixed(1)}" y="${b - 82}" text-anchor="end" fill="#f6e9d6">Estrogen</text><text x="${X(ov + 7).toFixed(1)}" y="${b - 88}" text-anchor="middle" fill="#ff9a8c">Progesterone</text><path d="M${x.toFixed(1)} 0V${b}" stroke="#f6e9d6" stroke-width="1.500" stroke-dasharray="2 5"/><circle cx="${x.toFixed(1)}" cy="${b}" r="5" fill="#f6e9d6"/><text x="${Math.max(18, Math.min(w - 18, x)).toFixed(1)}" y="${h - 4}" text-anchor="middle" fill="#cfaea9">Day ${d.day}</text></svg>`; };
const go = (i, smooth = true) => $('#ruler').scrollTo({ left: i * 46, behavior: smooth && !calm.matches ? 'smooth' : 'instant' });
const index = k => M.num(k) - origin;
$('#ruler').addEventListener('scroll', e => { pos = Math.max(0, Math.min(PAST + AHEAD, e.target.scrollLeft / 46)); if (Math.abs(pos - Math.round(pos)) < .02) pos = Math.round(pos); const k = M.key(origin + Math.round(pos)); if (k !== sel) { sel = k; poke = 0; drawDay(); } aim(); }, { passive: true });
$('#ruler').onclick = e => { const i = e.target.closest('i'); if (i) go(+i.dataset.i); };
$('#ruler').onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1, PageUp: -7, PageDown: 7 }[e.key]; if (d) { e.preventDefault(); go(index(sel) + d); } if (e.key === 'Home') { e.preventDefault(); go(PAST); } };
$('#more').onclick = e => { const b = e.target.closest('[data-them]'); if (b) { S.them = b.dataset.them; save(); drawDay(); $(`[data-them=${S.them}]`).focus({ preventScroll: true }); } };
$('#poke').onclick = () => { poke++; blink(); drawDay(); aim(); };
$('#sub').onclick = () => sel !== T() ? go(PAST) : setup();
$('#act').onclick = () => { if (view() !== 'today') { location.hash = 'today'; show(); go(PAST, false); return S.starts.length ? log(T()) : setup(); } if (M.num(sel) > M.num(T())) go(PAST); else if (!S.starts.length && sel === T()) setup(); else log(sel); };

/* ---------- Calendar ---------- */
const lit = (r, a) => { const w = a > 180, x = w ? 360 - a : a, c = Math.cos(x * Math.PI / 180); return `<path ${w ? 'transform="scale(-1 1)"' : ''} d="M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${Math.abs(c) * r} ${r} 0 0 ${c > 0 ? 0 : 1} 0 ${-r}Z" fill="#f6e9d6"/>`; };
const glyph = (a, dark = '#6b4650') => `<svg viewBox="-10 -10 20 20" aria-hidden="true"><circle r="9.500" fill="${dark}"/>${lit(9.500, a)}</svg>`;
const quarter = n => { for (const q of [0, 90, 180, 270]) if (turn(M.angleAt(n - .5), q) >= 0 && turn(M.angleAt(n + .5), q) < 0) return q; return null; };
const tabs = (a, on) => `<div class="tabs" role="tablist">${a.map(([k, t]) => `<button role="tab" data-tab="${k}" aria-selected="${k === on}">${t}</button>`).join('')}</div>`;
const month = (y, m) => { const a = Date.UTC(y, m, 1) / 864e5, n = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), off = (new Date(a * 864e5).getUTCDay() + 6) % 7, t = M.num(T()), kind = d => { const k = M.key(d); return bled(k) ? 'p' : d > t && day(k)?.likely ? 'e' : ''; };
  let h = ''; for (let i = 0; i < n; i++) { const d = a + i, k = M.key(d), c = kind(d), col = (off + i) % 7, q = quarter(d), L = S.logs[k];
    const cls = [c, c && (kind(d - 1) !== c || !col || !i) && 'a', c && (kind(d + 1) !== c || col === 6 || i === n - 1) && 'z', d === t && 't', d > t && 'f'].filter(Boolean).join(' ');
    h += `<button data-day="${k}" class="${cls}"${i ? '' : ` style="grid-column:${off + 1}"`} aria-label="${fmt(k, FULL)}${c === 'p' ? ', period' : c ? ', likely start' : ''}${q === null ? '' : `, ${M.sky(k).phase}`}"><span>${i + 1}</span><small>${q === null ? '' : glyph(q)}${L ? '<u></u>' : ''}</small></button>`; }
  return `<h2 class="m" id="m${y}-${m}">${fmt(M.key(a), { month: 'long', year: 'numeric' })}</h2><div class="mo">${h}</div>`; };
const drawCal = jump => { const el = $('#calendar'), y0 = el.scrollTop, [y, m] = T().split('-').map(Number);
  let body; if (calTab === 'months') { const f = S.starts[0] ? S.starts[0].split('-').map(Number) : [y, m], back = Math.min(18, Math.max(1, (y - f[0]) * 12 + m - f[1]));
    body = `<div class="pad">${Array.from({ length: back + 4 }, (_, i) => { const d = new Date(Date.UTC(y, m - 1 - back + i, 1)); return month(d.getUTCFullYear(), d.getUTCMonth()); }).join('')}<div class="key" style="padding-top:22px"><span><b></b>Period</span><span><b class="e"></b>Likely start</span><span><u></u>Logged</span></div></div>`; }
  else { const c = M.cycle(S.starts, T(), S.typical, S.len), s = S.starts.map(M.num), g = s.slice(1).map((x, i) => [s[i], x - s[i]]).slice(-6).reverse(), mx = Math.max(...g.map(x => x[1]), 1), b = M.before(S.starts, S.logs).slice(0, 5);
    const lo = Math.min(...(c?.gaps || [])), hi = Math.max(...(c?.gaps || []));
    body = `<div class="pad">${g.length ? `<p class="lead">${c.gaps.length ? hi - lo <= 1 ? `About ${hi} days, like clockwork.` : `Usually ${c.length} days, anywhere from ${lo} to ${hi}.` : 'Too soon to say.'}</p><p>Based on your last ${plural(c.gaps.length, 'cycle')}. ${hi - lo > 7 ? 'Yours varies, so I give you a wider range instead of a wrong date.' : 'Steady enough for a narrow estimate.'}${c.gaps.length && (hi > 35 || lo < 21) ? ' Most cycles run 21 to 35 days. If yours usually don’t, or your pattern changes, it’s worth asking a doctor.' : ''}</p>
<section class="sec"><h2>Past cycles</h2>${g.map(([a, l]) => `<div class="cy"><span>${fmt(M.key(a))}</span><div style="width:${l / mx * 100}%"><u style="width:${Math.min(100, S.len / l * 100)}%"></u></div><b>${l}</b></div>`).join('')}</section>
<section class="sec"><h2>The week before</h2><p class="fine" style="margin-bottom:6px">What you logged in the seven days before each period, oldest cycle first.</p>${b.length ? b.map(([t, a]) => `<div class="tag"><span>${t}</span><div role="img" aria-label="${a.filter(Boolean).length} of ${a.length} cycles">${a.map(x => `<u class="${x ? 'y' : ''}"></u>`).join('')}</div></div>`).join('') : '<p>Nothing yet. Log a few grumpy days and it will fill up.</p>'}</section>`
      : '<p class="lead">Two starts make one cycle.</p><p>Log your next one and this page gets opinions.</p>'}</div>`; }
  el.innerHTML = `<div class="top"><h1>Calendar</h1>${tabs([['months', 'Months'], ['patterns', 'Patterns']], calTab)}${calTab === 'months' ? `<div class="wk">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(x => `<span>${x}</span>`).join('')}</div>` : ''}</div>${body}`;
  if (jump && calTab === 'months') { const h = $(`#m${y}-${m - 1}`); el.scrollTop = h.offsetTop - $('#calendar .top').offsetHeight - 6; } else el.scrollTop = jump ? 0 : y0; };
$('#calendar').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.tab) { calTab = b.dataset.tab; drawCal(true); } else if (b.dataset.day) { const k = b.dataset.day, i = index(k); if (i < 0 || i > PAST + AHEAD) return i < 0 ? log(k) : 0; location.hash = 'today'; show(); go(i, false); if (i <= PAST) log(k); } };

/* ---------- You ---------- */
const pcv = document.createElement('canvas'); let pscene;
const poster = async (cv, i) => { try { await Promise.all([document.fonts.load('60px Gloock'), document.fonts.load('500 40px "Hanken Grotesk"')]); } catch {}
  if (pscene === undefined) { try { pscene = Scene(pcv); } catch { pscene = null; } }
  const [name, line, , angle, lvl] = TYPES[i], o = { w: 360, h: 450, scale: 3, cx: 180, cy: 158, r: 134, text: 292, angle, level: lvl, look: i % 2 ? -.9 : .9 }, x = cv.getContext('2d'); cv.width = 1080; cv.height = 1350;
  pscene ? pscene.draw(o) : flat(pcv, o); x.drawImage(pcv, 0, 0); x.fillStyle = '#f6e9d6'; x.textBaseline = 'alphabetic';
  x.font = '400 126px Gloock, Georgia, serif'; const rows = name.split(' '); rows.forEach((t, j) => x.fillText(t, 66, 985 + j * 118));
  x.font = '500 41px "Hanken Grotesk", sans-serif'; const words = line.split(' '); let l = '', y = 1000 + rows.length * 118 - 30; for (const w of words) { if (x.measureText(l + w).width > 940) { x.fillText(l, 66, y); y += 52; l = ''; } l += w + ' '; } x.fillText(l, 66, y);
  x.fillStyle = '#cfaea9'; x.font = '500 34px "Hanken Grotesk", sans-serif'; if (S.birth) x.fillText(`${M.sunSign(S.birth)} sun`, 66, 1296); x.textAlign = 'right'; x.fillText('Moonsulk', 1014, 1296); x.textAlign = 'left'; };
let files = null; window.claude?.use?.('downloads').then(d => { files = d; if (!$('#you').hidden) drawYou(); }, () => {});
const stepper = (id, v, a, b) => `<div class="stp"><button type="button" data-step="${id}" data-by="-1" data-min="${a}" data-max="${b}" aria-label="Less">−</button><output id="${id}">${v}</output><button type="button" data-step="${id}" data-by="1" data-min="${a}" data-max="${b}" aria-label="More">+</button></div>`;
const step = b => { const o = $('#' + b.dataset.step); o.textContent = Math.max(+b.dataset.min, Math.min(+b.dataset.max, +o.textContent + +b.dataset.by)); return +o.textContent; };
const note = () => { const d = day(T()), s = M.sky(T()); return S.discreet ? ['Moon phases', `${s.phase}, ${s.lit}% lit tonight.`] : ['Moonsulk', d && !d.onPeriod && d.inFrom > 0 ? `Blanket season in about ${plural(d.inFrom, 'day')}. Hide the white trousers.` : Lines.notes[0], noteAt % (Lines.notes.length + 1) ? Lines.notes[noteAt % (Lines.notes.length + 1) - 1] : ''].filter(Boolean).filter((x, i, a) => i === 0 || i === a.length - 1); }; let noteAt = 0;
const drawYou = jump => { const el = $('#you'), y0 = el.scrollTop, i = type(); let body;
  if (youTab === 'type') body = i < 0 ? '<p class="lead">The moon hasn’t met you yet.</p><p>Log one period start and it will judge you properly.</p>' : `<canvas id="poster" role="img" aria-label="${TYPES[i][0]}. ${TYPES[i][1]}"></canvas><div class="two">${files ? '<button class="btn" id="keep">Save image</button>' : ''}<button class="btn ${files ? 'q' : ''}" id="copy">Copy as text</button></div><p class="fine" style="margin-top:12px">${TYPES[i][2]}, going by your last one. The card never shows your dates.</p>
<section class="sec"><h2>The other three</h2>${TYPES.map((t, j) => j === i ? '' : `<div class="ty">${glyph([4, 90, 180, 270][j])}<div><h3>${t[0]}</h3><p>${t[2]}. ${t[1]}</p></div></div>`).join('')}</section>`;
  else { const [a, b] = note(); body = `<div class="set"><label for="birth">Birthday<small>${S.birth ? `${M.sunSign(S.birth)} sun` : 'For your sun sign'}</small></label><input type="date" id="birth" value="${S.birth}" max="${T()}"></div>
<div class="set"><div>Period length<small>Days, usually</small></div>${stepper('len', S.len, 1, 12)}</div><div class="set"><div>Cycle length<small>Used until two starts are logged</small></div>${stepper('typical', S.typical, 15, 90)}</div>
<div class="set" style="border:0"><label for="disc">Discreet notifications<small>Reads like a plain moon phase app</small></label><input class="sw" role="switch" type="checkbox" id="disc" ${S.discreet ? 'checked' : ''}></div>
<div id="lock" role="img" aria-label="Notification preview: ${a}. ${b}"><time>21:40</time><div>${glyph(M.sky(T()).angle)}<span><b>${a}</b><br>${b}</span></div></div>${S.discreet ? '' : '<button class="link" id="another" style="margin-top:10px">Show me another</button>'}
<section class="sec"><h2>Your data</h2><p>No account, no ads. This prototype saves only in this browser. The Android app won’t have internet permission at all.</p><div class="two"><button class="btn q" id="wipe">Erase everything</button></div></section>`; }
  el.innerHTML = `<div class="top"><h1>You</h1>${tabs([['type', 'Sulk type'], ['settings', 'Settings']], youTab)}</div><div class="pad">${body}</div>`; el.scrollTop = jump ? 0 : y0; if ($('#poster')) poster($('#poster'), i); };
$('#you').onclick = async e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.tab) { youTab = b.dataset.tab; drawYou(true); } else if (b.dataset.step) { S[b.dataset.step] = step(b); save(); } else if (b.id === 'another') { noteAt++; drawYou(); } else if (b.id === 'wipe') wipe();
  else if (b.id === 'copy') { const t = TYPES[type()]; try { await navigator.clipboard.writeText(`My sulk type: ${t[0]}. ${t[1]}`); b.textContent = 'Copied'; } catch { b.textContent = 'Couldn’t copy here'; } }
  else if (b.id === 'keep') $('#poster').toBlob(async data => { try { await files.save({ filename: 'moonsulk-card.png', data }); } catch { b.textContent = 'Not saved'; } }); };
$('#you').onchange = e => { const i = e.target; if (i.id === 'birth') S.birth = isDay(i.value) ? i.value : ''; if (i.id === 'disc') S.discreet = i.checked; save(); drawYou(); if (i.id === 'disc') $('#disc').focus(); };

/* ---------- Sheets ---------- */
const D = $('#dlg'); let onclose;
const sheet = (html, big, done) => { D.className = big ? 'big' : ''; D.innerHTML = html; onclose = done; D.showModal(); D.scrollTop = 0; };
D.onclose = () => { const f = onclose; onclose = null; f?.(); }; D.onclick = e => { if (e.target === D) D.close(); };
const drop = i => `<svg viewBox="0 0 22 26" aria-hidden="true"><defs><clipPath id="d${i}"><rect y="${[26, 17, 10, 0][i]}" width="22" height="26"/></clipPath></defs><path id="dp" d="M11 2.500C14 7 18.500 11.500 18.500 16.500a7.500 7.500 0 0 1-15 0C3.500 11.500 8 7 11 2.500z" fill="currentColor" clip-path="url(#d${i})"/><path d="M11 2.500C14 7 18.500 11.500 18.500 16.500a7.500 7.500 0 0 1-15 0C3.500 11.500 8 7 11 2.500z" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linejoin="round"/></svg>`;
const tiles = (n, a, on) => `<div class="tiles">${a.map(x => `<label><input type="checkbox" name="${n}" value="${x}" ${on.includes(x) ? 'checked' : ''}><span>${Icon(x)}${x}</span></label>`).join('')}</div>`;
const log = k => { $('#toast').hidden = true; $('#today').scrollTop = 0; const old = JSON.stringify(S), L = S.logs[k] || { flow: null, lvl: null, mood: [], sym: [] }, guess = day(k)?.level ?? 0; let lvl = L.lvl;
  const how = () => { $('#how').textContent = LEVELS[lvl ?? level(k)]; $('#who').textContent = lvl === null ? 'The moon’s guess' : 'Your call'; };
  sheet(`<form id="f"><div class="sh"><h2>${k === T() ? 'How bad is it?' : fmt(k, FULL)}</h2><button type="submit">Done</button></div>
<div class="how"><b id="how"></b><span id="who"></span></div><input type="range" id="lvl" min="0" max="4" step="1" value="${lvl ?? guess}" aria-label="Sulk level">
<div class="set" style="border-top:1px solid var(--rule);margin-top:8px"><label for="st">Period started ${k === T() ? 'today' : 'this day'}</label><input class="sw" role="switch" type="checkbox" id="st" ${S.starts.includes(k) ? 'checked' : ''}></div>
<fieldset><legend>Flow</legend><div class="flow">${FLOW.map((x, i) => `<label><input type="radio" name="flow" value="${i}" ${L.flow === i ? 'checked' : ''}><span>${drop(i)}${x}</span></label>`).join('')}</div></fieldset>
<fieldset><legend>Mood</legend>${tiles('mood', MOOD, L.mood)}</fieldset><fieldset><legend>Body</legend>${tiles('sym', SYM, L.sym)}</fieldset>
${S.logs[k] || S.starts.includes(k) ? '<div class="two" style="margin-top:22px"><button type="button" class="btn q" id="clr">Clear this day</button></div>' : ''}</form>`, false,
    () => { refresh(); if (JSON.stringify(S) !== old) toast(S.starts.includes(k) && !JSON.parse(old).starts.includes(k) ? 'Noted. Blanket deployed.' : 'Saved.', old); });
  const f = $('#f'); how();
  const keep = () => { const v = new FormData(f), was = S.starts.includes(k), st = $('#st').checked; const r = { flow: v.has('flow') ? +v.get('flow') : null, lvl, mood: v.getAll('mood'), sym: v.getAll('sym') };
    if (r.flow !== null || r.lvl !== null || r.mood.length || r.sym.length) S.logs[k] = r; else delete S.logs[k];
    if (st && !was) start(k); if (!st && was) S.starts = S.starts.filter(s => s !== k); save(); if (lvl === null) $('#lvl').value = level(k); how(); if (sel === k) aim(level(k)); };
  f.oninput = e => { if (e.target.id === 'lvl') lvl = +e.target.value; keep(); }; f.onsubmit = e => { e.preventDefault(); D.close(); };
  if ($('#clr')) $('#clr').onclick = () => { delete S.logs[k]; S.starts = S.starts.filter(s => s !== k); save(); D.close(); }; };
// First meeting: the moon wakes up and asks three things.
const setup = () => { const old = JSON.stringify(S), was = sel, A = { start: '', len: 28, birth: '' }; let at = 0, weeks = 5, done = false; meeting = true; asleep = true; $('#today').scrollTop = 0; document.body.classList.add('meet');
  const steps = [
    () => ['Oh. It’s you.', '<p>I’m the moon. I’ll be keeping an eye on things. Half an eye, most days.</p><p class="soft">Three questions, then we can both lie down. Everything stays in this browser.</p>', 'Fine, ask'],
    () => { const t = M.num(T()), end = t + (6 - (new Date(t * 864e5).getUTCDay() + 6) % 7), a = end - weeks * 7 + 1; let h = ''; for (let n = a; n <= end; n++) { const k = M.key(n), f = n === a || k.endsWith('-01'); h += `<button type="button" data-pick="${k}" ${n > t ? 'disabled' : ''} aria-pressed="${A.start === k}" aria-label="${fmt(k, FULL)}"><small>${f ? fmt(k, { month: 'short' }) : ''}</small>${fmt(k, { day: 'numeric' })}</button>`; }
      return ['When did it last start?', `<p class="soft">First day of bleeding. A rough guess is fine.</p><div class="wk">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(x => `<span>${x}</span>`).join('')}</div><div class="pick">${h}</div>${weeks < 14 ? '<button type="button" class="link" id="early">Longer ago</button>' : ''}`, 'Next']; },
    () => ['How long between them, usually?', `<p class="soft">From one first day to the next. Leave it at 28 if you have no idea. I’ll learn yours.</p><div class="bigstep"><button type="button" data-step="gap" data-by="-1" data-min="15" data-max="90" aria-label="Less">−</button><span><output id="gap">${A.len}</output> days</span><button type="button" data-step="gap" data-by="1" data-min="15" data-max="90" aria-label="More">+</button></div>`, 'Next'],
    () => ['And your birthday?', `<p class="soft">So I know what I’m dealing with. You can skip this one.</p><input type="date" id="bd" aria-label="Birthday" value="${A.birth}" max="${T()}" style="width:100%;margin-top:14px"><p class="roast" id="roast" role="status">${A.birth ? Lines.meet[M.sunSign(A.birth)] : ''}</p>`, 'Get under the blanket']];
  const mood = () => aim([3, 2, 1, .4][at]);
  const put = () => { const [t, b, n] = steps[at](); D.innerHTML = `<form id="f"><div class="sh"><h2>${t}</h2><span class="pips" aria-label="Step ${at + 1} of 4">${steps.map((_, i) => `<u class="${i <= at ? 'y' : ''}"></u>`).join('')}</span></div>${b}<div class="two" style="margin-top:20px"><button type="button" class="btn q" id="x">${at ? 'Back' : 'Not now'}</button><button class="btn" id="n" ${at === 1 && !A.start ? 'disabled' : ''}>${n}</button></div></form>`; D.scrollTop = 0; mood();
    $('#x').onclick = () => { if (!at) return D.close(); at--; put(); };
    $('#f').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.pick) { A.start = b.dataset.pick; const y = D.scrollTop; put(); D.scrollTop = y; $(`[data-pick="${A.start}"]`).focus({ preventScroll: true }); blink(); } else if (b.dataset.step) A.len = step(b); else if (b.id === 'early') { weeks += 5; put(); } };
    if ($('#bd')) $('#bd').onchange = e => { const v = e.target.value; A.birth = isDay(v) && M.num(v) < M.num(T()) ? v : ''; $('#roast').textContent = A.birth ? Lines.meet[M.sunSign(A.birth)] : ''; poke++; mood(); blink(); };
    $('#f').onsubmit = e => { e.preventDefault(); if (at === 0) { asleep = false; kick(); } if (at < 3) { at++; put(); return; } done = true; S = blank({ starts: [A.start], typical: A.len, birth: A.birth }); save(); D.close(); }; };
  sel = T(); go(PAST, false); sheet('', false, () => { meeting = asleep = false; document.body.classList.remove('meet'); poke = 0; sel = done ? T() : was; location.hash = 'today'; refresh(); if (done) toast('Welcome to the blanket.', old); }); put(); };
const wipe = () => sheet(`<form method="dialog"><div class="sh"><h2 style="font-size:28px">Erase everything?</h2></div><p style="color:var(--soft)">Every logged day and setting goes. You’ll have a few seconds to undo it.</p><div class="two" style="margin-top:20px"><button class="btn q">Keep it</button><button class="btn" id="yes" type="button">Erase</button></div></form>`, true) || ($('#yes').onclick = () => { const old = JSON.stringify(S); S = blank(); save(); D.close(); refresh(); toast('All gone.', old); });

/* ---------- Moving around ---------- */
const view = () => ['today', 'calendar', 'you'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'today'; let shown;
const show = () => { const v = view(), fresh = v !== shown; shown = v; for (const s of ['today', 'calendar', 'you']) $('#' + s).hidden = s !== v; document.querySelectorAll('#bar a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (v === 'calendar') drawCal(fresh); if (v === 'you') drawYou(fresh); if (v === 'today') { if (fresh) go(index(sel), false); drawDay(); aim(); } else $('#act').textContent = S.starts.length ? 'Log today' : 'Set up'; };
const refresh = () => { const i = index(sel); drawRuler(); if (view() === 'today') go(i, false); show(); };
$('#toast button').onclick = () => { $('#toast').hidden = true; undo?.(); };
addEventListener('hashchange', show); const ro = new ResizeObserver(() => { if (!$('#today').hidden) { go(index(sel), false); kick(); } }); ro.observe($('#hero')); const so = new ResizeObserver(kick); so.observe($('#say'));
document.addEventListener('visibilitychange', () => { if (!document.hidden && origin !== M.num(T()) - PAST) { sel = T(); refresh(); go(PAST, false); } });
drawRuler(); show();
}
