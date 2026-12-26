// Dibujos animados propios: cada ejercicio va de la posición 0 a la 1.
// Ángulos en grados: 0 abajo, 90 al frente (derecha), 180 arriba. El suelo está en y = 140.
import { EX } from './catalog.js';

const T = 42, A = 22, L = 30, C = { body: '#f1f4f6', far: '#8d9ba8', hot: '#f3c331', gear: '#5d7284', load: '#6ea8ef' };
const rad = a => a * Math.PI / 180, go = (p, a, n) => [p[0] + Math.sin(rad(a)) * n, p[1] + Math.cos(rad(a)) * n];
const lerp = (a, b, k) => Array.isArray(a) ? a.map((x, i) => lerp(x, b[i], k)) : a + (b - a) * k;
const at = (v, k) => v && (Array.isArray(v[0]) || (typeof v[0] === 'number' && v.pair)) ? lerp(v[0], v[1], k) : v;
const P = (a, b = a) => Object.assign([a, b], { pair: true });
// Dos huesos iguales de p a q; side elige hacia dónde dobla.
function bend(p, q, len, side) {
  let dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1; const m = 2 * len - .1;
  if (d > m) { q = [p[0] + dx / d * m, p[1] + dy / d * m]; dx = q[0] - p[0]; dy = q[1] - p[1]; d = m; }
  const h = Math.sqrt(len * len - d * d / 4) * side;
  return [[(p[0] + q[0]) / 2 - dy / d * h, (p[1] + q[1]) / 2 + dx / d * h], q];
}
const n1 = x => Math.round(x * 10) / 10;
const line = (ps, c, w) => `<polyline points="${ps.map(p => p.map(n1).join()).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (p, r, c, s = '') => `<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="${r}" fill="${c}" ${s}/>`;

/* Piezas: reciben las articulaciones J y dibujan */
const g = (...ps) => () => line(ps, C.gear, 4);                       // estructura fija
const pad = (...ps) => () => line(ps, C.gear, 8);                     // acolchado fijo
const back = (side = 1) => J => { const o = J.t + 90 * side; return line([go(go(J.hip, J.t, 2), o, 10), go(go(J.sh, J.t, 4), o, 10)], C.gear, 7); };
const seat = J => line([[J.hip[0] - 10, J.hip[1] + 10], [J.hip[0] + 16, J.hip[1] + 10]], C.gear, 7) + line([[J.hip[0], J.hip[1] + 12], [J.hip[0], 140]], C.gear, 4);
const db = J => line([[J.hand[0] - 7, J.hand[1]], [J.hand[0] + 7, J.hand[1]]], C.load, 4) + dot([J.hand[0] - 7, J.hand[1]], 5, C.load) + dot([J.hand[0] + 7, J.hand[1]], 5, C.load);
const plate = (j = 'hand', r = 14) => J => dot(J[j], r, 'none', `stroke="${C.load}" stroke-width="5"`) + dot(J[j], 3, C.load);
const grip = (j = 'hand') => J => dot(J[j], 5, C.load);
const cable = (x, y, j = 'hand') => J => line([[x, y], J[j]], C.load, 2) + dot([x, y], 5, C.gear) + dot(J[j], 4.5, C.load);
const lever = (x, y, j = 'hand') => J => line([[x, y], J[j]], C.load, 4) + dot([x, y], 5, C.gear) + dot(J[j], 6, C.load);
const rail = x => g([x, -10], [x, 140]);
const floor = () => line([[14, 142], [186, 142]], C.gear, 2);
const sled = J => { const o = go(J.ank, 220, 0); return line([go(o, 40, 18), go(o, 220, 24)].map(p => [p[0] + 5, p[1] - 4]), C.load, 7); };

const stand = { hip: [100, 78], t: 180, leg: { f: [100, 137] } };
const sit = { hip: [88, 106], t: 184, leg: { f: [118, 137] }, gear: [seat, back(1)] };
const mk = (base, o, ...gear) => ({ ...base, ...o, gear: [...(base.gear || []), ...gear] });
const front = (o, ...gear) => ({ v: 'f', ...o, gear });

const inc = { hip: [92, 108], t: 240, leg: { f: [130, 137] }, arm: { h: P([66, 82], [56, 43]), s: 1 }, gear: [seat, back(1)] };
const flat = { hip: [108, 100], t: 270, leg: { f: [138, 137] }, arm: { h: P([74, 90], [66, 56]), s: 1 }, gear: [back(1), g([75, 112], [75, 140]), g([110, 112], [110, 140])] };
const pull = { hip: [88, 106], t: P(178, 188), leg: { f: [118, 137] }, arm: { h: P([98, 20], [103, 62]), s: 1 }, gear: [seat, g([140, 140], [140, -8], [98, -8]), pad([102, 94], [114, 94])] };
const hipT = { hip: P([98, 113], [104, 92]), t: P(240, 270), leg: { f: [139, 137] }, arm: { h: P([90, 104], [98, 82]), s: 1 }, gear: [pad([44, 104], [66, 104]), g([55, 106], [55, 140])] };
const calf = { hip: P([100, 78], [102, 60]), t: 180, leg: { f: P([100, 137], [102, 119]) }, toe: [113, 128], arm: { a: [40, 170] }, gear: [pad([108, 134], [128, 134])] };
const squat = { hip: P([97, 80], [76, 110]), t: P(176, 146), leg: { f: [100, 137] }, arm: { a: P([20, 195], [-5, 165]) } };
const legSeat = { hip: [78, 96], t: 190, arm: { h: [84, 100], s: 1 }, gear: [seat, back(1), pad([88, 106], [102, 106])] };
const uni = { arm: { a: [0, 0] }, t: P(178, 168) };
const curl = { ...stand, arm: { a: P([4, 12], [8, 145]) } };
const rdl = { hip: P([100, 81], [80, 85]), t: P(178, 105), leg: { f: [100, 137] }, arm: { a: [0, 0] } };
const over = { ...stand, t: 176, arm: { a: P([168, 305], [172, 178]) } };
const row = { hip: [72, 100], t: 128, leg: { f: [58, 137] }, arm: { h: P([110, 116], [86, 86]), s: -1 }, gear: [back(-1), g([92, 98], [92, 140])] };

export const FIG = {
  pressIncMan: mk(inc, {}, db), pressIncSmith: mk(inc, { arm: { h: P([60, 80], [60, 43]), s: 1 } }, rail(60), plate()), pressIncMaq: mk(inc, {}, lever(20, 40)),
  pressMaq: mk(sit, { arm: { h: P([98, 74], [126, 66]), s: -1 } }, lever(130, 0)),
  banca: mk(flat, {}, plate()), pressMan: mk(flat, {}, db), pressSmith: mk(flat, { arm: { h: P([68, 88], [68, 56]), s: 1 } }, rail(68), plate()),
  fondos: { hip: P([96, 104], [96, 80]), t: 172, leg: { a: [5, -100] }, arm: { h: [106, 80], s: 1 }, gear: [g([80, 82], [140, 82]), g([136, 82], [136, 140])] },
  apertPolea: front({ el: P([22, 2], [15, 13]), ha: P([42, -4], [4, 20]) }, 'cable:88,-6'), peck: front({ sit: 1, el: P([22, 1], [14, 5]), ha: P([40, -6], [4, 0]) }, 'grip'), apertMan: front({ end: 1, el: P([22, 6], [12, -18]), ha: P([42, 0], [5, -38]) }, 'db'),
  remoPecho: mk(row, {}, lever(150, 138)), remoPolea: { hip: [68, 112], t: P(164, 184), leg: { f: [122, 122] }, arm: { h: P([120, 84], [84, 88]), s: -1 }, gear: [pad([54, 122], [84, 122]), g([68, 124], [68, 140]), g([132, 104], [132, 136]), cable(176, 86)] },
  remoMan: { hip: [72, 84], t: 106, leg: { f: [68, 137] }, arm: { h: P([112, 114], [88, 86]), s: -1 }, arm2: { h: [130, 106], s: 1 }, gear: [pad([112, 114], [170, 114]), g([122, 116], [122, 140]), g([162, 116], [162, 140]), db] }, remoBarra: { hip: [80, 86], t: 122, leg: { f: [92, 137] }, arm: { h: P([116, 106], [94, 86]), s: -1 }, gear: [plate()] },
  jalon: mk(pull, {}, cable(98, -8)), jalonNeutro: mk(pull, { arm: { h: P([100, 20], [109, 66]), s: 1 } }, cable(104, -8)), jalonUni: mk(pull, { arm: { h: P([96, 20], [100, 66]), s: 1 } }, cable(98, -8)),
  dominada: { hip: P([100, 98], [96, 66]), t: P(180, 186), leg: { a: [8, -80] }, arm: { h: [104, 12], s: 1 }, gear: [g([60, 12], [148, 12]), g([148, 12], [148, 140])] },
  latPolea: front({ one: 1, el: P([4, 21], [22, -1]), ha: P([4, 43], [44, -2]) }, 'low'), latMan: front({ el: P([4, 21], [22, -1]), ha: P([7, 43], [44, 0]) }, 'db'), latMaq: front({ sit: 1, el: P([7, 21], [22, -2]), ha: P([5, 38], [28, 16]) }, 'elbow'),
  hombroMan: front({ sit: 1, el: P([20, 9], [10, -20]), ha: P([20, -13], [5, -41]) }, 'db'), hombroMaq: front({ sit: 1, el: P([20, 9], [10, -20]), ha: P([20, -13], [8, -41]) }, 'side'), militar: { ...stand, arm: { h: P([110, 38], [102, -3]), s: 1 }, gear: [plate()] },
  postMaq: front({ sit: 1, el: P([12, 4], [22, 0]), ha: P([4, 2], [43, -3]) }, 'grip'), postPolea: front({ el: P([10, 2], [22, 0]), ha: P([-6, -2], [43, -2]) }, 'cross'), postMan: front({ end: 2, el: P([3, 22], [21, 5]), ha: P([5, 42], [42, 0]) }, 'db'),
  tricCabeza: { ...over, gear: [g([22, 140], [22, 20]), cable(22, 60)] }, tricMan: mk(sit, { arm: { a: P([176, 310], [178, 180]) } }, db), frances: mk(flat, { arm: { a: P([190, 285], [190, 188]) } }, plate('hand', 11)), tricJalon: { ...stand, t: 174, arm: { a: P([6, 115], [4, 12]) }, gear: [g([150, 140], [150, -8], [126, -8]), cable(126, -6)] },
  curlInc: { hip: [96, 106], t: 216, leg: { f: [128, 137] }, arm: { a: P([0, 4], [4, 142]) }, gear: [seat, back(1), db] }, curlPolea: { ...stand, arm: { a: P([-22, -10], [-16, 130]) }, gear: [g([26, 140], [26, 60]), cable(26, 130)] }, curlZ: mk(curl, {}, plate('hand', 11)),
  predicador: { hip: [76, 106], t: 162, leg: { f: [100, 137] }, arm: { a: P([52, 62], [52, 172]) }, gear: [seat, pad([98, 82], [114, 96]), g([106, 92], [106, 140]), lever(114, 82)] },
  martillo: mk(curl, {}, db), martilloCuerda: mk(curl, {}, g([168, 140], [168, 70]), cable(168, 132)), curlInverso: mk(curl, { arm: { a: P([4, 12], [6, 128]) } }, plate('hand', 11)),
  hack: { hip: P([98, 70], [111, 98]), t: 205, leg: { f: [124, 124] }, arm: { a: [40, 170] }, gear: [g([54, 0], [118, 140]), pad([112, 134], [142, 120]), back(1), J => dot(go(J.sh, 30, 4), 7, C.load)] },
  prensa: { hip: [72, 116], t: 232, leg: { f: P([116, 78], [97, 94]) }, toe: P([124, 88], [105, 104]), arm: { h: [80, 124], s: 1 }, gear: [back(1), pad([66, 128], [84, 128]), g([72, 130], [72, 140]), g([92, 118], [176, 48]), sled] },
  sentadilla: { ...squat, gear: [plate('sh')] }, sentSmith: { ...squat, hip: P([94, 80], [76, 110]), leg: { f: [108, 137] }, gear: [rail(100), plate('sh')] },
  bulgara: { ...uni, hip: P([92, 84], [84, 108]), leg: { f: [112, 137] }, leg2: { f: [44, 112] }, gear: [pad([28, 120], [54, 120]), g([40, 122], [40, 140]), db] }, zancada: { ...uni, hip: P([104, 81], [92, 107]), leg: { f: [112, 137] }, leg2: { f: P([100, 137], [48, 134]) }, gear: [db] },
  escalon: { ...uni, hip: P([94, 81], [120, 60]), leg: { f: [122, 116] }, leg2: { f: P([88, 137], [116, 116]) }, gear: [pad([108, 124], [152, 124]), g([112, 126], [112, 140]), g([148, 126], [148, 140]), db] },
  rumano: { ...rdl, gear: [plate()] }, rumanoMan: { ...rdl, gear: [db] }, hiperext: { hip: [90, 86], t: P(142, 62), leg: { f: [52, 130] }, arm: { a: P([70, 215], [10, 140]) }, gear: [pad([84, 102], [100, 88]), g([92, 98], [92, 140]), pad([42, 122], [48, 128])] },
  extension: mk(legSeat, { leg: { a: P([88, -5], [90, 84]) } }, lever(108, 100, 'ank')), extensionUni: mk(legSeat, { leg: { a: P([88, -5], [90, 84]) }, leg2: { a: [84, 0] } }, lever(108, 100, 'ank')),
  sissy: { hip: P([98, 80], [88, 104]), t: P(182, 222), leg: { f: [96, 137] }, arm: { h: P([128, 66], [106, 74]), s: 1 }, toe: [108, 140], gear: [g([132, 60], [132, 140])] },
  femSentado: mk(legSeat, { leg: { a: P([88, 78], [90, -35]) } }, lever(108, 100, 'ank')), femAcostado: { hip: [92, 98], t: 92, leg: { a: P([270, 268], [270, 178]) }, arm: { h: [142, 118], s: -1 }, gear: [pad([64, 109], [146, 109]), g([80, 112], [80, 140]), g([132, 112], [132, 140]), lever(62, 104, 'ank')] },
  femPie: { ...stand, t: 168, leg: { a: P([2, 0], [2, -105]) }, leg2: { f: [103, 137] }, arm: { h: [132, 70], s: 1 }, gear: [g([134, 60], [134, 140]), lever(112, 108, 'ank')] }, femDesliz: { hip: P([112, 112], [106, 106]), t: P(296, 304), leg: { f: P([166, 136], [132, 136]) }, arm: { h: [104, 136], s: 1 }, gear: [J => line([[J.ank[0] - 8, 140], [J.ank[0] + 10, 140]], C.load, 5)] },
  pantPie: mk(calf, {}, g([60, 140], [60, 10]), J => line([[60, J.sh[1] - 8], [J.sh[0] + 6, J.sh[1] - 8]], C.load, 7)), pantSmith: mk(calf, {}, rail(100), plate('sh')), pantMan: mk(calf, { arm: { a: [0, 0] }, leg2: { a: [15, -70] } }, db),
  pantPrensa: { hip: [72, 116], t: 232, leg: { f: [116, 79] }, toe: P([119, 91], [127, 84]), arm: { h: [80, 124], s: 1 }, gear: [back(1), pad([66, 128], [84, 128]), g([72, 130], [72, 140]), g([92, 118], [176, 48]), J => line([go(J.toe, 40, 12), go(J.toe, 220, 26)].map(p => [p[0] + 4, p[1] - 3]), C.load, 7)] },
  hip: mk(hipT, {}, plate('hip', 17)), hipMaq: mk(hipT, {}, lever(160, 120, 'lap')), hipSmith: mk(hipT, {}, rail(102), plate('hip', 17)),
  absPolea: { hip: [88, 108], t: P(168, 100), leg: { a: [0, -90] }, arm: { h: P([110, 52], [142, 112]), s: 1 }, gear: [g([160, 140], [160, -8], [128, -8]), cable(128, -6)] }, absMaq: mk({ ...sit, gear: [seat, pad([74, 100], [70, 58])] }, { t: P(184, 138), arm: { h: P([100, 58], [128, 74]), s: 1 } }, lever(76, 96)),
  absColgado: { hip: P([100, 73], [98, 71]), t: 180, leg: { a: P([0, 0], [100, 75]) }, arm: { h: [101, -12], s: 1 }, gear: [g([60, -12], [148, -12]), g([148, -12], [148, 140])] },
};

const HOT = { pecho: 'torso', espalda: 'torso', abdomen: 'torso', lateral: 'sh', posterior: 'sh', biceps: 'arm', triceps: 'arm', cuadriceps: 'thigh', femoral: 'thigh', gluteo: 'hip', pantorrilla: 'shin' };

function side(f, k, hot) {
  const hip = at(f.hip, k), t = at(f.t, k), sh = go(hip, t, T), head = go(sh, t, 15);
  const limb = (o, p, len, s) => { if (o.a) { const [u, v] = at(o.a, k), m = go(p, u, len); return [m, go(m, v, len)]; } return bend(p, at(o.h || o.f, k), len, o.s ?? s); };
  const [knee, ank] = limb(f.leg, hip, L, -1), [elb, hand] = limb(f.arm, sh, A, 1);
  const shin = Math.atan2(ank[0] - knee[0], ank[1] - knee[1]) * 180 / Math.PI, toe = at(f.toe, k) || go(ank, f.leg.a ? shin + 90 : 90, 11);
  const J = { hip, t, sh, knee, ank, elb, hand, toe, lap: [hip[0] + 4, hip[1] - 9] }, c = x => hot === x ? C.hot : C.body;
  const moving = f.gear.map(d => d(J)).join('');
  let far = '';
  if (f.leg2) { const [a, b] = limb(f.leg2, hip, L, -1); far += line([hip, a, b, go(b, 90, 9)], C.far, 7); }
  if (f.arm2) far += line([sh, ...limb(f.arm2, sh, A, 1)], C.far, 6);
  return floor() + far + moving + line([hip, knee], c('thigh'), 9) + line([knee, ank], c('shin'), 7) + line([ank, toe], C.body, 5)
    + line([hip, sh], c('torso'), 12) + dot(head, 8.5, C.body) + (hot === 'hip' ? dot(hip, 8, C.hot) : '')
    + line([sh, elb], hot === 'arm' ? C.hot : '#c9d3db', 6.5) + line([elb, hand], '#c9d3db', 5.5) + (hot === 'sh' ? dot(sh, 7, C.hot) : '');
}

function front_(f, k, hot) {
  const y = f.end ? 88 : f.sit ? 62 : 44, W = f.end ? 13 : 15, c = x => hot === x ? C.hot : C.body, gear = f.gear[0];
  const el = at(f.el, k), ha = at(f.ha, k);
  let o = floor(), arms = '';
  if (f.end) o += dot([100, y], 15, c('torso')) + (f.end === 1 ? line([[82, y + 20], [118, y + 20]], C.gear, 8) + line([[100, y + 22], [100, 140]], C.gear, 4) : line([[94, y + 14], [90, 138]], C.body, 8) + line([[106, y + 14], [110, 138]], C.body, 8)) + dot([100, y - (f.end === 1 ? 4 : -4)], 8.5, C.body, `stroke="${'#2a3845'}" stroke-width="2"`);
  else {
    if (f.sit) o += line([[100, y - 6], [100, y + 40]], C.gear, 26) + line([[82, y + 50], [118, y + 50]], C.gear, 8) + line([[100, y + 52], [100, 140]], C.gear, 4) + [-1, 1].map(s => line([[100 + s * 7, y + 42], [100 + s * 15, y + 48], [100 + s * 15, 137]], C.body, 8)).join('');
    else o += [-1, 1].map(s => line([[100 + s * 6, y + 40], [100 + s * 9, y + 68], [100 + s * 11, 137]], C.body, 8)).join('');
    o += `<path d="M85 ${y}L115 ${y}L108 ${y + 40}L92 ${y + 40}Z" fill="${c('torso')}" stroke="${c('torso')}" stroke-width="5" stroke-linejoin="round"/>` + dot([100, y - 17], 8.5, C.body);
  }
  for (const s of [-1, 1]) {
    const off = f.one && s < 0, e0 = off ? [4, 21] : el, h0 = off ? [2, 42] : ha;
    const p = [100 + s * W, y], e = [p[0] + s * e0[0], y + e0[1]], h = [p[0] + s * h0[0], y + h0[1]];
    if (!off) {
      if (gear.startsWith('cable')) { const q = [100 + s * 88, -6]; o += line([[q[0], -6], [q[0], 140]], C.gear, 4) + line([q, h], C.load, 2); }
      if (gear === 'low') o += line([[14, 140], [14, 60]], C.gear, 4) + line([[14, 132], h], C.load, 2);
      if (gear === 'cross') { const q = [100 - s * 88, 20]; o += line([[q[0], -6], [q[0], 140]], C.gear, 4) + line([q, h], C.load, 2); }
      if (gear === 'side') o += line([[100 + s * 62, 140], [100 + s * 62, h[1]], h], C.load, 4);
    }
    arms += line([p, e], hot === 'arm' ? C.hot : '#c9d3db', 6.5) + line([e, h], '#c9d3db', 5.5) + (hot === 'sh' && !off ? dot(p, 7, C.hot) : '');
    if (!off) arms += gear === 'db' ? line([[h[0], h[1] - 6], [h[0], h[1] + 6]], C.load, 9) : gear === 'elbow' ? line([[e[0] + s * 3, e[1] - 6], [e[0] + s * 5, e[1] + 7]], C.load, 8) : gear === 'grip' ? line([[h[0], h[1] - 9], [h[0], h[1] + 9]], C.load, 5) : dot(h, 5, C.load);
  }
  return o + arms;
}

export const frame = (id, k) => { const f = FIG[id], hot = HOT[EX[id].m]; return f.v === 'f' ? front_(f, k, hot) : side(f, k, hot); };
export const figure = id => `<svg class="fig" data-fig="${id}" viewBox="4 -20 192 168" role="img" aria-label="Animación: ${EX[id].name}">${frame(id, 0)}</svg>`;

// Un solo reloj para las figuras visibles, a unos 30 cuadros por segundo.
let seen = new Set(), io, on = false, lastT = 0;
export function animate() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  io ??= new IntersectionObserver(es => { for (const e of es) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); if (seen.size && !on) { on = true; requestAnimationFrame(tick); } });
  for (const s of seen) if (!s.isConnected) { seen.delete(s); io.unobserve(s); }
  document.querySelectorAll('.fig').forEach(s => io.observe(s));
}
function tick(t) {
  if (!seen.size) { on = false; return; }
  if (t - lastT > 32) { lastT = t; const k = (1 - Math.cos(t / 3000 * 2 * Math.PI)) / 2; for (const s of seen) s.isConnected ? s.innerHTML = frame(s.dataset.fig, k) : seen.delete(s); }
  requestAnimationFrame(tick);
}
