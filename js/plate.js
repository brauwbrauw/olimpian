// Disco grande con una cifra al centro. El borde se divide en n series y se completa con las hechas.
const at = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return `${(140 + r * Math.cos(a)).toFixed(1)} ${(140 + r * Math.sin(a)).toFixed(1)}`; };
export function plate({ label, top, num, unit, bottom, done = 0, n = 1, small = false }) {
  const seg = 360 / n, gap = n > 1 ? 6 : 0.1, size = [0, 104, 104, 104, 84, 70, 58][num.length] ?? 48;
  const ring = Array.from({ length: n }, (_, i) => `<path class="r ${i < done ? 'on' : ''}" stroke-width="11" d="M${at(121, i * seg + gap / 2)}A121 121 0 ${seg - gap > 180 ? 1 : 0} 1 ${at(121, (i + 1) * seg - gap / 2)}"/>`).join('');
  return `<svg class="plato ${small ? 'chico' : ''}" viewBox="0 0 280 280" role="img" aria-label="${label}"><circle class="c" cx="140" cy="140" r="138"/>${ring}<circle class="r" cx="140" cy="140" r="105" stroke-width="2"/>
  <path id="arco-a" d="M58 140a82 82 0 0 1 164 0" fill="none"/><path id="arco-b" d="M44 140a96 96 0 0 0 192 0" fill="none"/>
  <text font-size="25" letter-spacing="2"><textPath href="#arco-a" startOffset="50%">${top}</textPath></text><text font-size="${bottom.length > 22 ? 18 : 23}" letter-spacing="1.5"><textPath href="#arco-b" startOffset="50%">${bottom}</textPath></text>
  <text x="140" y="${134 + size * .32}" font-size="${size}">${num}</text><text x="140" y="198" font-size="${unit.length > 12 ? 19 : 25}">${unit}</text></svg>`;
}
