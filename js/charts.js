// Línea de una sola serie, con lectura al tocar.
export function lineChart(points, label) {
  if (points.length < 2) return `<p class="q s">La gráfica aparece con 2 registros.</p>`;
  const W = 340, H = 170, L = 38, R = 14, T = 16, B = 26, vs = points.map(p => p.v);
  let lo = Math.min(...vs), hi = Math.max(...vs); const pad = (hi - lo || Math.max(1, hi * .05)) * .12; lo = Math.max(0, lo - pad); hi += pad;
  const x = i => L + i * (W - L - R) / (points.length - 1), y = v => T + (hi - v) / (hi - lo) * (H - T - B), f = n => String(Math.round(n * 10) / 10);
  const grid = [0, .5, 1].map(k => lo + (hi - lo) * k).map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#3a4a58"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${f(v)}</text>`).join('');
  const data = points.map((p, i) => [x(i) / W * 100, `${p.d}: ${p.t}`]);
  return `<div class="graf" data-pts='${JSON.stringify(data).replace(/'/g, '&#39;')}'><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}. De ${points[0].t} a ${points.at(-1).t}.">${grid}
  <path d="M${points.map((p, i) => `${x(i)} ${y(p.v)}`).join('L')}" fill="none" stroke="#6ea8ef" stroke-width="2" stroke-linejoin="round"/>
  <circle cx="${x(points.length - 1)}" cy="${y(points.at(-1).v)}" r="4.5" fill="#6ea8ef" stroke="#1e2a35" stroke-width="2"/>
  <text x="${L}" y="${H - 6}">${points[0].d}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${points.at(-1).d}</text></svg><output hidden></output></div>`;
}
const show = ev => {
  const g = ev.target.closest?.('.graf'); if (!g) return;
  const b = g.getBoundingClientRect(), at = (ev.clientX - b.left) / b.width * 100;
  const p = JSON.parse(g.dataset.pts).reduce((a, c) => Math.abs(c[0] - at) < Math.abs(a[0] - at) ? c : a), o = g.querySelector('output');
  o.hidden = false; o.textContent = p[1]; o.style.left = `clamp(75px, ${p[0]}%, calc(100% - 75px))`;
};
document.addEventListener('pointermove', show); document.addEventListener('pointerdown', show);
