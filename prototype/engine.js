// Moonsulk engine: dates, sky and cycle maths. No network, no DOM. Dates are "YYYY-MM-DD" local days.
const Moonsulk = (() => {
  const R = Math.PI / 180, mod = (a, n) => ((a % n) + n) % n;
  const SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  const PHASES = ['New moon','Waxing crescent','First quarter','Waxing gibbous','Full moon','Waning gibbous','Last quarter','Waning crescent'];
  const num = k => { const [y, m, d] = k.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
  const key = n => new Date(n * 864e5).toISOString().slice(0, 10); // n is a whole UTC day, so this is safe
  const today = () => { const d = new Date(); return key(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  const j2000 = n => n + 0.5 - 10957.5; // noon UTC of the day, in days since J2000

  const sunLon = d => { const g = (357.528 + 0.9856003 * d) * R; return mod(280.46 + 0.9856474 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g), 360); };
  const moonLon = d => {
    const M = (134.963 + 13.064993 * d) * R, D = (297.85 + 12.190749 * d) * R, F = (93.272 + 13.22935 * d) * R, S = (357.528 + 0.9856003 * d) * R;
    return mod(218.316 + 13.176396 * d + 6.289 * Math.sin(M) + 1.274 * Math.sin(2 * D - M) + 0.658 * Math.sin(2 * D)
      + 0.214 * Math.sin(2 * M) - 0.186 * Math.sin(S) - 0.114 * Math.sin(2 * F), 360);
  };
  const helio = (a, e, I, L, p, o) => { // orbital elements in degrees to ecliptic x, y
    const M = mod(L - p, 360) * R; let E = M;
    for (let i = 0; i < 8; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E), w = (p - o) * R, O = o * R, c = Math.cos(I * R);
    return [(Math.cos(w) * Math.cos(O) - Math.sin(w) * Math.sin(O) * c) * x + (-Math.sin(w) * Math.cos(O) - Math.cos(w) * Math.sin(O) * c) * y,
            (Math.cos(w) * Math.sin(O) + Math.sin(w) * Math.cos(O) * c) * x + (-Math.sin(w) * Math.sin(O) + Math.cos(w) * Math.cos(O) * c) * y];
  };
  const mercuryLon = d => {
    const T = d / 36525;
    const m = helio(0.387099, 0.205636, 7.00498, 252.25032 + 149472.67411 * T, 77.4578 + 0.16048 * T, 48.33077 - 0.12534 * T);
    const e = helio(1.000003, 0.016711, 0, 100.46457 + 35999.37245 * T, 102.93768 + 0.32327 * T, 0);
    return mod(Math.atan2(m[1] - e[1], m[0] - e[0]) / R, 360);
  };
  const sky = k => {
    const d = j2000(num(k)), angle = mod(moonLon(d) - sunLon(d), 360);
    return { angle, phase: PHASES[Math.floor(mod(angle + 22.5, 360) / 45)], lit: Math.round((1 - Math.cos(angle * R)) * 50),
      moonSign: SIGNS[Math.floor(moonLon(d) / 30)], retro: mod(mercuryLon(d + .5) - mercuryLon(d - .5) + 180, 360) < 180 };
  };
  const sunSign = k => SIGNS[Math.floor(sunLon(j2000(num(k))) / 30)];

  // Estimate from recorded starts only. Astrology never touches this.
  const cycle = (starts, on, typical = 28, periodLen = 5) => {
    const s = starts.map(num).filter(n => n <= num(on)).sort((a, b) => a - b);
    if (!s.length) return null;
    const gaps = s.slice(1).map((n, i) => n - s[i]).filter(g => g >= 15 && g <= 90).slice(-6);
    const sorted = [...gaps].sort((a, b) => a - b), h = sorted.length >> 1;
    const length = gaps.length ? Math.round(sorted.length % 2 ? sorted[h] : (sorted[h - 1] + sorted[h]) / 2) : typical;
    const far = gaps.length ? Math.max(...gaps.map(g => Math.abs(g - length))) : 0;
    const spread = gaps.length < 2 ? 4 : Math.max(gaps.length < 4 ? 2 : 1, far);
    const last = s[s.length - 1], day = num(on) - last + 1, next = last + length, now = num(on);
    const late = Math.max(0, now - (next + spread));
    let level = day <= 2 ? 4 : day <= periodLen ? 3 : next - now <= 2 ? 3 : next - now <= 7 ? 2 : next - now <= 11 || day <= periodLen + 3 ? 1 : 0;
    if (late) level = 4;
    return { day, length, spread, gaps, late, level, last: key(last), from: key(next - spread), to: key(next + spread),
      inFrom: next - spread - now, inTo: next + spread - now, onPeriod: day <= periodLen };
  };
  return { num, key, today, sky, sunSign, cycle, SIGNS };
})();
if (typeof module !== 'undefined') module.exports = Moonsulk;
