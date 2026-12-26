// Reglas de entrenamiento: funciones puras, sin pantalla ni almacenamiento.
import { EX, MUSCLES, alternatives } from './catalog.js';

// Diferencia que solo viene de convertir entre lb y kg.
export const SAME = 0.1;
export const MAX_SETS = 16, MIN_SETS = 6, LIGHT_AFTER = 7;
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const round2 = n => Math.round(n * 100) / 100;
const sum = a => a.reduce((x, y) => x + y, 0);

export function parseNum(text) {
  const t = String(text ?? '').trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(t)) return null;
  return round2(Number(t));
}

export const e1rm = (w, r) => w * (1 + r / 30);

// Peso de trabajo: el más repetido; si empatan, el mayor.
export function workWeight(entry) {
  const n = new Map();
  for (const { w } of entry.rows) n.set(w, (n.get(w) || 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0];
}

// Baja un porcentaje en saltos disponibles. Nunca llega a cero salvo que ya fuera cero.
export function lower(weight, pct, inc) {
  if (weight <= inc) return weight;
  const steps = Math.max(1, Math.round((weight * pct) / inc));
  let w = weight - steps * inc;
  while (w <= 0) w += inc;
  return round2(w);
}

const commonReps = (a, b) => {
  const n = Math.min(a.rows.length, b.rows.length);
  return [a, b].map(e => sum(e.rows.slice(0, n).map(r => r.r)));
};

export function compareEntries(prev, cur) {
  const a = workWeight(prev), b = workWeight(cur);
  if (b > a + SAME) return cur.rows[0].r >= cur.min ? 'sube' : 'igual';
  if (b < a - SAME) {
    const best = e => Math.max(...e.rows.map(r => e1rm(r.w, r.r)));
    const d = best(cur) / best(prev) - 1;
    return d > 0.005 ? 'sube' : d < -0.025 ? 'baja' : 'igual';
  }
  const [x, y] = commonReps(prev, cur);
  return y > x ? 'sube' : y <= x - 2 ? 'baja' : 'igual';
}

// Índices donde se cumplen 4 sesiones con el mismo peso sin sumar repeticiones. Con 3, la variación normal de un día a otro parece estancamiento.
function stalls(entries) {
  const out = [];
  let from = 0;
  for (let i = 3; i < entries.length; i++) {
    if (i - 3 < from) continue;
    const [a, ...rest] = entries.slice(i - 3, i + 1);
    const w = workWeight(a);
    if (rest.some(e => workWeight(e) !== w)) continue;
    const flat = e => { const [x, y] = commonReps(a, e); return y <= x; };
    if (rest.every(flat)) { out.push(i); from = i + 1; }
  }
  return out;
}

// Tras un salto mayor a 10 % se aceptan menos repeticiones que el mínimo: 6 (5 si el rango empieza en 6).
const BIG = 0.1, landing = min => Math.min(min - 1, 6);

// Repeticiones por serie necesarias para subir: el máximo del rango, o alguna más si con el peso nuevo
// no quedarían al menos esas repeticiones según la fuerza estimada. Nunca más de 20, salvo que el rango ya llegue ahí.
export function repsToRaise(w, inc, { min, max }, bw = false) {
  if (bw || !w) return max;
  const need = Math.ceil((e1rm(w + inc, landing(min)) / w - 1) * 30 - 1e-6);
  return clamp(need, max, Math.max(max, 20));
}

// entries: sesiones normales de este ejercicio, de la más antigua a la más reciente.
export function nextTarget(entries, slot, { inc, start = null, light = false, unit = 'kg', bw = false } = {}) {
  const { min, max } = slot;
  const sets = light ? Math.ceil(slot.sets / 2) : slot.sets;
  const fill = r => Array(sets).fill(r);
  const mid = Math.ceil((min + max) / 2);
  const make = (kind, weight, reps, reason, suggestSwap = false) =>
    ({ kind, weight, reps, reason, suggestSwap, top: weight == null ? max : repsToRaise(weight, inc, slot, bw) });

  if (!entries.length) {
    if (!start || start.w == null) return make('nuevo', null, fill(min), 'Primera vez: elige un peso con el que te queden 1 o 2 repeticiones.');
    return make('nuevo', start.w, fill(clamp(start.r || min, min, max)), 'Parte del peso que anotaste.');
  }
  const last = entries[entries.length - 1];
  const w = workWeight(last);
  const top = repsToRaise(w, inc, slot, bw);
  const low = !bw && w > inc && inc / (w - inc) > BIG ? landing(min) : min;
  if (light) return make('ligera', w, fill(min), 'Semana ligera: mitad de series y sin llegar cerca del fallo.');

  if (last.rows.length >= (last.sets || slot.sets) && last.rows.every(r => r.w >= w && r.r >= top))
    return make('sube', round2(w + inc), fill(bw || !w || inc / w <= BIG ? min : clamp(Math.floor((e1rm(w, top) / (w + inc) - 1) * 30), landing(min), min)), `Completaste todas las series con ${top}: sube ${inc} ${unit}.`);

  const prev = entries[entries.length - 2];
  if (prev && workWeight(prev) === w && prev.rows[0].r < low && last.rows[0].r < low) {
    const down = lower(w, 0.05, inc);
    return down < w
      ? make('baja', down, fill(mid), `Dos sesiones por debajo de ${low}: baja un poco y retoma.`)
      : make('igual', w, fill(min), `Ya es el peso mínimo: busca llegar a ${min}.`, true);
  }

  const st = stalls(entries);
  if (st[st.length - 1] === entries.length - 1) {
    const before = st[st.length - 2];
    const again = before != null && w <= workWeight(entries[before]);
    const down = lower(w, 0.10, inc);
    const why = again ? 'Te estancaste otra vez: conviene probar un sustituto.' : 'Cuatro sesiones sin mejorar: baja cerca de 10 % y reconstruye.';
    // En pesos muy ligeros un solo escalón es una caída enorme: se conserva el peso y se retoman las repeticiones.
    if (!bw && w && inc / w > 0.15) return make('igual', w, fill(mid), again ? why : `Cuatro sesiones sin mejorar: conserva el peso y retoma desde ${mid} repeticiones.`, again);
    return down < w ? make('baja', down, fill(mid), why, again)
      : make('igual', w, fill(mid), 'Cuatro sesiones sin mejorar con el peso mínimo: prueba un sustituto.', true);
  }

  // Misma carga, una repetición más en total.
  const raw = Array.from({ length: sets }, (_, i) => last.rows[i] ? last.rows[i].r : last.rows[last.rows.length - 1].r);
  const reps = raw.map(r => clamp(r, low, top));
  if (sum(reps) <= sum(raw)) {
    const least = Math.min(...reps);
    if (least < top) reps[reps.indexOf(least)]++;
  }
  return make('igual', w, reps, 'Mismo peso: busca una repetición más.');
}

// Primer peso a partir de una serie de prueba: reps hechas y cuántas más podía hacer.
export function firstWeight(w, reps, left, { min, max }, inc) {
  const goal = Math.ceil((min + max) / 2) + 1.5;
  const raw = Math.min(w * 1.3, e1rm(w, reps + left) / (1 + goal / 30));
  let out = w + Math.floor((raw - w) / inc + 1e-9) * inc;
  while (out <= 0) out += inc;
  return { weight: round2(out), rough: left >= 5 || reps > 15 };
}

export function entriesFor(history, ex) {
  const out = [];
  for (const h of history) {
    if (h.light) continue;
    for (const it of h.items) if (it.ex === ex && it.rows.length) out.push({ ...it, date: h.date, week: h.week });
  }
  return out;
}

export function volume(program) {
  const v = Object.fromEntries(Object.keys(MUSCLES).map(m => [m, 0]));
  for (const d of program) for (const s of d.slots) {
    v[EX[s.ex].m] += s.sets;
    for (const m of EX[s.ex].s) v[m] += s.sets / 2;
  }
  return v;
}

// feedback: { músculo: 'recuperado' | 'normal' | 'cansado' | 'molestia' }
export function weeklyReview({ program, history, week, feedback = {}, weeksSinceLight = 0, wasLight = false, missing = [] }) {
  if (wasLight) return [];
  const slots = program.flatMap(d => d.slots);
  const vol = volume(program);
  const trend = {};
  for (const m of Object.keys(MUSCLES)) {
    const now = [], flat = [];
    for (const ex of new Set(slots.filter(s => EX[s.ex].m === m).map(s => s.ex))) {
      const es = entriesFor(history, ex), n = es.length;
      if (n < 2 || es[n - 1].week !== week) continue;
      now.push(compareEntries(es[n - 2], es[n - 1]));
      if (n >= 3) flat.push(now[now.length - 1] !== 'sube' && compareEntries(es[n - 3], es[n - 2]) !== 'sube');
    }
    trend[m] = !now.length ? null
      : now.filter(x => x === 'baja').length * 2 >= now.length ? 'baja'
      : flat.length === now.length && flat.every(Boolean) ? 'estancado' : 'bien';
  }

  const changes = [];
  const down = Object.values(trend).filter(t => t === 'baja').length;
  const light = weeksSinceLight >= LIGHT_AFTER || down >= 3;
  if (light) changes.push({
    id: 'light', type: 'light', title: 'Semana ligera',
    reason: down >= 3 ? `${down} músculos bajaron de rendimiento.` : `Llevas ${weeksSinceLight} semanas seguidas de trabajo.`,
  });

  for (const m of Object.keys(MUSCLES)) {
    const own = slots.filter(s => EX[s.ex].m === m);
    if (!own.length) continue;
    const f = feedback[m], name = MUSCLES[m];
    if (f === 'molestia') {
      for (const s of own) {
        const to = alternatives(s.ex, program, missing)[0];
        if (to) changes.push({ id: `swap-${s.id}`, type: 'swap', slot: s.id, to, title: `${EX[s.ex].name}: cambiar por ${EX[to].name}`, reason: `Marcaste molestia en ${name.toLowerCase()}. Si sigue, consulta a un profesional de salud.` });
      }
    } else if (f === 'cansado') {
      const s = [...own].sort((a, b) => b.sets - a.sets)[0];
      if (vol[m] - 1 >= MIN_SETS && s.sets > 1)
        changes.push({ id: `sets-${m}`, type: 'sets', slot: s.id, delta: -1, title: `${name}: una serie menos en ${EX[s.ex].name}`, reason: 'Terminaste la semana muy cansado ahí.' });
    } else if (!light && f === 'recuperado' && trend[m] === 'estancado') {
      const s = [...own].sort((a, b) => a.sets - b.sets)[0];
      if (vol[m] + 1 <= MAX_SETS && s.sets < 5)
        changes.push({ id: `sets-${m}`, type: 'sets', slot: s.id, delta: 1, title: `${name}: una serie más en ${EX[s.ex].name}`, reason: 'Dejó de progresar, pero te recuperas bien.' });
    }
  }
  return changes;
}

export function applyChanges(program, changes) {
  const next = JSON.parse(JSON.stringify(program));
  const find = id => next.flatMap(d => d.slots).find(s => s.id === id);
  for (const c of changes) {
    if (c.type === 'sets') find(c.slot).sets += c.delta;
    if (c.type === 'swap') find(c.slot).ex = c.to;
  }
  return next;
}

// Fechas locales AAAA-MM-DD.
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = fromIso(s); d.setDate(d.getDate() + n); return iso(d); };
export const monday = s => addDays(s, -((fromIso(s).getDay() + 6) % 7));

export function weeklyBody(body) {
  const w = new Map();
  for (const b of body) { const k = monday(b.date); w.set(k, [...(w.get(k) || []), b.kg]); }
  return [...w].sort((a, b) => a[0] < b[0] ? -1 : 1).map(([week, k]) => ({ week, kg: round2(sum(k) / k.length) }));
}

// Compara las últimas 4 semanas consecutivas (3 cambios).
export function bodyTrend(body) {
  const w = weeklyBody(body).slice(-4);
  if (w.length < 4) return null;
  for (let i = 1; i < 4; i++) if (addDays(w[i - 1].week, 7) !== w[i].week) return null;
  const rates = [1, 2, 3].map(i => (w[i].kg / w[i - 1].kg - 1) * 100);
  const rate = sum(rates) / 3;
  return { rate, status: rates.every(r => r < 0.25) ? 'bajo' : rates.every(r => r > 0.5) ? 'alto' : 'bien' };
}
