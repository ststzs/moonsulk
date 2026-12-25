// Our own small drawings: eight moon faces for moods, twelve patches for the body.
const Icon = (() => {
  const INK = '#2a0f16', BONE = '#f6e9d6', DIM = '#d8c3b0', RED = '#e0505c', BLUE = '#8fc0cc';
  const wrap = s => `<svg viewBox="0 0 44 44" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
  const face = s => wrap(`<circle cx="22" cy="22" r="18" fill="${BONE}"/><path d="M29 5.400a18 18 0 0 1 0 33.200A20 20 0 0 0 29 5.400z" fill="${DIM}"/><circle cx="14" cy="11.500" r="2" fill="${DIM}"/><g stroke="${INK}" stroke-width="2.200">${s}</g>`);
  const ink = s => `<g fill="${INK}" stroke="none">${s}</g>`, line = (s, w = 2.4) => `<g stroke="${BONE}" stroke-width="${w}">${s}</g>`;
  const all = {
    Calm: face('<path d="M12 21q3 2.500 6 0M26 21q3 2.500 6 0M18.500 29q3.500 2.500 7 0"/>'),
    Bright: face(ink('<circle cx="15" cy="20" r="3"/><circle cx="29" cy="20" r="3"/>') + '<path d="M16 27.500q6 6 12 0"/>'),
    Weepy: face(ink('<circle cx="15" cy="20.500" r="2.600"/><circle cx="29" cy="20.500" r="2.600"/>') + '<path d="M11.500 16.500l5.500-1.500M32.500 16.500L27 15M18 31q4-3.500 8 0"/>' + `<path d="M31 25c2 2.800 3 4.200 3 5.800a3 3 0 0 1-6 0c0-1.600 1-3 3-5.800z" fill="${BLUE}" stroke="none"/>`),
    Irritable: face(ink('<path d="M11 18.500l8 2.500a4 4 0 0 1-8-2.500zM33 18.500L25 21a4 4 0 0 0 8-2.500z"/>') + '<path d="M10.500 16.500l9 3M33.500 16.500l-9 3M18 30h8"/>'),
    Anxious: face(`<g fill="#fff" stroke-width="1.600"><circle cx="15" cy="20" r="4.200"/><circle cx="29" cy="20" r="4.200"/></g>` + ink('<circle cx="15" cy="20.500" r="1.500"/><circle cx="29" cy="20.500" r="1.500"/>') + '<path d="M15 31q1.800-3 3.500 0t3.500 0 3.500 0 3.500 0" stroke-width="2"/>'),
    Flat: face(ink('<path d="M11 20h8a4 4 0 0 1-8 0zM25 20h8a4 4 0 0 1-8 0z"/>') + '<path d="M10.500 19.500h9M24.500 19.500h9M18 30h8"/>'),
    Cuddly: face('<path d="M12 21q3-4 6 0M26 21q3-4 6 0"/>') .replace('</svg>', `<path d="M4 29q9-4 18-1t18-1v6a18 18 0 0 1-36 1z" fill="${RED}"/><path d="M4 29q9-4 18-1t18-1" stroke="#ffb0a8" stroke-width="2.200"/></svg>`),
    Feral: face(ink('<path d="M11 17l9 4.500a4.200 4.200 0 0 1-9-4.500zM33 17l-9 4.500a4.200 4.200 0 0 0 9-4.500zM15 27.500h14l-2 5-2.500-2.500-2.500 3-2.500-3L17 32.500z"/>') + '<path d="M10.500 15l9 4.500M33.500 15l-9 4.500"/>'),
    Cramps: wrap(line('<path d="M9 8c4 8 4 20 0 28M35 8c-4 8-4 20 0 28"/>') + `<path d="M25 9l-9 14h6l-3 12 10-15h-6z" fill="${RED}"/>`),
    Headache: wrap(`<circle cx="22" cy="25" r="14" fill="${BONE}"/><path d="M20 11l4 5-4 4 5 5" stroke="${INK}" stroke-width="2.400"/><path d="M14 27h5M26 27h5" stroke="${INK}" stroke-width="2.400"/><path d="M7 9l4 4M22 3v4M37 9l-4 4" stroke="${RED}" stroke-width="3"/>`),
    Bloating: wrap(`<path d="M22 5c9 0 14 6 14 13s-7 14-14 14S8 25 8 18 13 5 22 5z" fill="${RED}"/><path d="M14 16c0-4 3-6 6-6" stroke="#ffc9c2" stroke-width="2.400"/>` + line('<path d="M19.500 35h5L22 32zM22 35c-3 3 3 4 0 7"/>', 2)),
    'Sore chest': wrap(line('<path d="M9 7l2 13M35 7l-2 13"/>') + `<path d="M7 21c4-3 11-3 15 2 4-5 11-5 15-2 1 9-2 14-8 14-4 0-6-3-7-6-1 3-3 6-7 6-6 0-9-5-8-14z" fill="${RED}"/><path d="M7 21c4-3 11-3 15 2 4-5 11-5 15-2" stroke="${BONE}" stroke-width="2.400"/>`),
    Tired: wrap(line('<rect x="6" y="13" width="29" height="18" rx="5"/><path d="M39 19v6"/>') + `<rect x="10" y="17" width="6" height="10" rx="2" fill="${RED}"/>`),
    Cravings: wrap(`<path d="M10 6h16a4 4 0 0 0 4 4 4 4 0 0 0 4 4v22a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z" fill="#8a4a3a"/><path d="M22 7v13M10 14h20M10 22h24" stroke="#5f2e26" stroke-width="2"/><path d="M8 23h28v13a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" fill="${RED}"/><path d="M8 23l3.500 3 3.500-3 3.500 3 3.500-3 3.500 3 3.500-3 3.500 3 3.500-3" stroke="${BONE}" stroke-width="2.200"/>`),
    'Back ache': wrap([0, 1, 2, 3, 4].map(i => `<rect x="${[17, 14.5, 13.5, 14.5, 17][i]}" y="${5 + i * 7.2}" width="13" height="5" rx="2.500" fill="${i === 3 ? RED : BONE}"/>`).join('') + `<path d="M36 23l4-3M37 28.500h5M36 34l4 3" stroke="${RED}" stroke-width="2.600"/>`),
    'Bad sleep': wrap(`<circle cx="22" cy="24" r="14" fill="${BONE}"/><path d="M22 24V15M22 24h7" stroke="${INK}" stroke-width="2.600"/><path d="M8 11l6-5M36 11l-6-5M13 36l-3 4M31 36l3 4" stroke="${RED}" stroke-width="3.200"/>`),
    Breakouts: wrap(`<circle cx="22" cy="22" r="17" fill="${BONE}"/><path d="M13 20h5M26 20h5M18 30h8" stroke="${INK}" stroke-width="2.400"/><g fill="${RED}"><circle cx="22" cy="11" r="2.600"/><circle cx="11.500" cy="27" r="2.300"/><circle cx="32" cy="27.500" r="3"/><circle cx="28" cy="13" r="1.600"/></g>`),
    Nausea: wrap(`<path d="M22 22c0-2 3-2 3 1s-5 5-8 2-2-10 5-11 12 5 11 12-9 12-16 10S6 26 8 18 17 5 25 6s12 5 13 9" stroke="${BONE}" stroke-width="2.800"/><circle cx="38" cy="16" r="2.600" fill="${RED}"/>`),
    'Hot flushes': wrap(`<path d="M23 4c2 7 11 11 11 22a12 12 0 0 1-24 0c0-5 3-8 5-12 1 3 2 4 4 5 1-5 0-10 4-15z" fill="${RED}"/><path d="M22 38a6 6 0 0 1-6-6c0-4 4-5 5-9 4 3 7 5 7 9a6 6 0 0 1-6 6z" fill="${BONE}"/>`),
    Libido: wrap(`<path d="M22 38C10 30 5 23 5 16a8.500 8.500 0 0 1 17-2 8.500 8.500 0 0 1 17 2c0 7-5 14-17 22z" fill="${RED}"/><path d="M11 17c0-3 2-4.500 4-4.500" stroke="#ffc9c2" stroke-width="2.600"/><path d="M33 6l1-3M38 9l3-2" stroke="${BONE}" stroke-width="2.400"/>`)
  };
  return n => all[n] || '';
})();
