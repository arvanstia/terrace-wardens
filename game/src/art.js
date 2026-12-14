// Terrace Wardens — original flat-vector unit art (inline SVG, animated eyes).
function unitArt(cls) {
  const c = CLASSES[cls];
  const body = `hsl(${c.hue} 72% 52%)`, dark = `hsl(${c.hue} 70% 34%)`, light = `hsl(${c.hue} 88% 74%)`;
  const eyes = `<circle cx="42" cy="46" r="5" fill="#fff"/><circle cx="58" cy="46" r="5" fill="#fff"/>
    <circle class="pupil" cx="42" cy="47" r="2.6" fill="#1c2430"/><circle class="pupil" cx="58" cy="47" r="2.6" fill="#1c2430"/>`;
  const hats = {
    spear: `<path d="M50 4 L60 30 L40 30 Z" fill="${dark}"/><rect x="76" y="10" width="5" height="66" rx="2" fill="#8a5a2b"/><path d="M78 0 L86 16 L70 16 Z" fill="#cfd8e3"/>`,
    archer: `<path d="M28 34 Q50 8 72 34 L66 40 Q50 24 34 40 Z" fill="${dark}"/><path d="M82 22 Q96 50 82 78" stroke="#8a5a2b" stroke-width="5" fill="none"/><line x1="82" y1="22" x2="82" y2="78" stroke="#eee" stroke-width="2"/>`,
    monk: `<circle cx="50" cy="20" r="13" fill="#ffd94d"/><circle cx="50" cy="20" r="19" fill="none" stroke="#ffb347" stroke-width="3" opacity=".7"/>`,
    rider: `<ellipse cx="50" cy="84" rx="34" ry="15" fill="#5b4a68"/><path d="M18 78 Q6 62 20 54 M82 78 Q94 62 80 54" stroke="#e8dcc8" stroke-width="6" fill="none"/>`,
    pest: `<path d="M30 30 L22 8 L44 22 M70 30 L78 8 L56 22" fill="${dark}"/>`,
    spitter: `<circle cx="34" cy="26" r="10" fill="${light}"/><circle cx="66" cy="26" r="10" fill="${light}"/>`,
    brute: `<path d="M50 26 Q34 2 18 12 M50 26 Q66 2 82 12 M50 26 L50 6" stroke="${dark}" stroke-width="7" fill="none"/>`,
    wraith: `<path d="M26 88 Q34 74 42 88 Q50 74 58 88 Q66 74 74 88 L74 40 Q50 18 26 40 Z" fill="${light}" opacity=".92"/>`,
    boss: `<path d="M28 30 L34 8 L46 24 L54 4 L64 24 L74 10 L76 32 Z" fill="#ffd94d" stroke="#c98a12" stroke-width="2"/>`,
  };
  return `<svg viewBox="0 0 100 100" class="unit-svg" aria-hidden="true">
    <ellipse cx="50" cy="93" rx="30" ry="6" fill="rgba(0,0,0,.28)"/>
    <path d="M26 92 Q24 44 50 34 Q76 44 74 92 Z" fill="${body}"/>
    <path d="M26 92 Q24 44 50 34 Q60 38 64 52 Q44 66 30 92 Z" fill="${light}" opacity=".55"/>
    <circle cx="50" cy="48" r="19" fill="#ffe3c2"/>
    ${hats[cls] || ""}${eyes}
    <path d="M42 60 Q50 66 58 60" stroke="#7a4a21" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="50" cy="80" r="7" fill="#ffd94d" stroke="${dark}" stroke-width="2"/>
  </svg>`;
}
