// Estado y guardado en el teléfono.
import { applyMissing, defaultProgram, EX, restFor } from './catalog.js';
import { applyChanges, entriesFor, monday, addDays, nextTarget } from './engine.js';

export const KEY = 'olimpian.v1';

const DEADLIFTS = ['rumano', 'rumanoMan'];

export function freshState(today) {
  return {
    v: 1, maq: true, sinPM: true, ready: false, profile: { height: null, rest: 180, unit: 'kg' }, missing: [...DEADLIFTS], ex: {},
    program: defaultProgram(), next: 0,
    week: { n: 1, start: monday(today), done: [], light: false, sinceLight: 0 },
    session: null, history: [], body: [], reviews: [], backup: today,
  };
}

const num = (x, a, b) => typeof x === 'number' && isFinite(x) && x >= a && x <= b;
const unit = x => x == null || x === 'kg' || x === 'lb';
const date = x => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x);
const slotOk = s => s && typeof s.id === 'string' && !!EX[s.ex] && num(s.sets, 1, 10) && num(s.min, 1, 50) && num(s.max, s.min, 60);

export function validate(o) {
  try {
    return !!o && o.v === 1 && typeof o.ready === 'boolean' && num(o.profile.rest, 5, 900) && [undefined, true, false].includes(o.profile.restAuto)
      && unit(o.profile.unit) && (o.profile.height === null || num(o.profile.height, 100, 250))
      && Array.isArray(o.missing) && o.missing.every(x => EX[x])
      && Object.entries(o.ex).every(([k, x]) => EX[k] && x && unit(x.unit) && (x.inc == null || num(x.inc, 0.25, 100)) && (x.rest == null || num(x.rest, 5, 900)) && (x.start == null || num(x.start.w, 0, 1000)))
      && Array.isArray(o.program) && o.program.length === 5 && o.program.every(d => typeof d.name === 'string' && d.slots.length && d.slots.every(slotOk))
      && num(o.next, 0, 4) && num(o.week.n, 1, 1e5) && date(o.week.start) && Array.isArray(o.week.done)
      && Array.isArray(o.history) && o.history.every(h => date(h.date) && num(h.day, 0, 4) && h.items.every(i => EX[i.ex] && i.rows.length && i.rows.every(r => num(r.w, 0, 1000) && num(r.r, 1, 200))))
      && Array.isArray(o.body) && o.body.every(b => date(b.date) && num(b.kg, 20, 300))
      && Array.isArray(o.reviews) && date(o.backup)
      && (o.session === null || (num(o.session.day, 0, 4) && o.session.items.every(i => slotOk(i) && i.rows.length && i.rows.every(r => (r.w === null || num(r.w, 0, 1000)) && num(r.r, 0, 200)))));
  } catch { return false; }
}

// Una sola vez: las rutinas guardadas pasan de barra a máquina en press plano y hip thrust. Lo anotado con barra se conserva.
function toMachines(o) {
  if (o.maq) return o;
  for (const s of o.program.flatMap(d => d.slots)) {
    if (s.ex === 'banca' && !o.missing.includes('pressMaq')) Object.assign(s, { ex: 'pressMaq', min: 8, max: 12 });
    if (s.ex === 'hip' && !o.missing.includes('hipMaq')) s.ex = 'hipMaq';
  }
  o.maq = true; return o;
}

// Una sola vez: el peso muerto se descarta y su lugar lo toma el hip thrust en máquina, o el primer sustituto disponible.
function noDeadlift(o) {
  if (o.sinPM) return o;
  for (const d of o.program) for (const s of d.slots)
    if (DEADLIFTS.includes(s.ex) && !o.missing.includes('hipMaq') && !d.slots.some(x => x.ex === 'hipMaq')) s.ex = 'hipMaq';
  o.missing = [...new Set([...o.missing, ...DEADLIFTS])];
  o.program = applyMissing(o.program, o.missing);
  o.sinPM = true; return o;
}
export const upgrade = o => noDeadlift(toMachines(o));

// Si lo guardado está dañado, se conserva aparte y nunca se sobrescribe.
export function load(storage, today) {
  const raw = storage.getItem(KEY);
  if (raw == null) return { state: freshState(today), damaged: false };
  try { const o = JSON.parse(raw); if (validate(o)) return { state: upgrade(o), damaged: false }; } catch { /* sigue abajo */ }
  if (storage.getItem(KEY + '.danado') == null) storage.setItem(KEY + '.danado', raw);
  return { state: freshState(today), damaged: true };
}

export function save(storage, state) {
  try { storage.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; }
}

// Todo se guarda en kg; cada ejercicio se muestra y progresa en su propia unidad.
const LB = 0.45359237, LB_INC = { 1: 2.5, 1.25: 2.5, 2: 5, 2.5: 5, 5: 10 };
export const toUnit = (w, u) => w == null ? null : u === 'lb' ? Math.round(w / LB * 4) / 4 : Math.round(w * 100) / 100;
export const toKg = (v, u) => v == null ? null : u === 'lb' ? Math.round(v * LB * 1000) / 1000 : v;
export const unitOf = (state, ex) => (ex && state.ex[ex]?.unit) || state.profile.unit || 'kg';
export const incOf = (state, ex) => state.ex[ex]?.inc ?? (unitOf(state, ex) === 'lb' ? LB_INC[EX[ex].inc] : EX[ex].inc);
export const inUnit = (entries, u) => entries.map(e => ({ ...e, rows: e.rows.map(r => ({ ...r, w: toUnit(r.w, u) })) }));

// ex = null cambia la unidad general. relabel: el número escrito se queda igual (aún no hay historial).
export function setUnit(state, u, ex, relabel) {
  const ids = ex ? [ex] : Object.keys(EX).filter(x => !state.ex[x]?.unit);
  const old = unitOf(state, ex);
  if (old === u) return;
  for (const x of ids) {
    const c = state.ex[x]; if (!c) continue;
    delete c.inc;
    if (relabel && c.start) c.start.w = toKg(toUnit(c.start.w, old), u);
  }
  if (ex) (state.ex[ex] ??= {}).unit = u;
  else { if (relabel) for (const b of state.body) b.kg = toKg(toUnit(b.kg, old), u); state.profile.unit = u; }
}
// Sin elección guardada se usa el recomendado de cada ejercicio.
export const restOf = (state, ex) => state.ex[ex]?.rest ?? (state.profile.restAuto === false ? state.profile.rest : restFor(ex));

// extra: lo hecho en la sesión abierta, para adelantar el consejo sin guardarlo.
export function targetFor(state, slot, extra = []) {
  const unit = unitOf(state, slot.ex), st = state.ex[slot.ex]?.start;
  const t = nextTarget(inUnit([...entriesFor(state.history, slot.ex), ...extra], unit), slot,
    { inc: incOf(state, slot.ex), start: st && { ...st, w: toUnit(st.w, unit) }, light: state.week.light, unit, bw: EX[slot.ex].bw });
  return { ...t, weight: toKg(t.weight, unit) };
}

// Qué toca la próxima vez en este ejercicio, cuando ya terminaste sus series.
export function nextFor(state, item) {
  if (state.week.light || !item.rows.every(r => r.done)) return null;
  return targetFor(state, item, [item]);
}

export function makeItem(state, slot) {
  const target = targetFor(state, slot);
  return { ...slot, sets: target.reps.length, target, note: '', rows: target.reps.map(r => ({ w: target.weight, r, done: false })) };
}

export function startSession(state, day, today) {
  state.session = { day, date: today, items: state.program[day].slots.map(s => makeItem(state, s)), restEnd: null, restEx: null };
}

export function finishSession(state) {
  const s = state.session;
  const items = s.items.map(i => ({ ex: i.ex, min: i.min, max: i.max, sets: i.sets, note: i.note, rows: i.rows.filter(r => r.done).map(({ w, r }) => ({ w, r })) })).filter(i => i.rows.length);
  state.session = null;
  if (!items.length) return null;
  const rec = { date: s.date, week: state.week.n, day: s.day, light: state.week.light, items };
  state.history.push(rec);
  if (!state.week.done.includes(s.day)) state.week.done.push(s.day);
  state.next = (s.day + 1) % 5;
  return rec;
}

// Devuelve true si toca revisar la semana. Una semana sin entrenar solo avanza la fecha.
export function weekDue(state, today) {
  if (state.session) return false;
  if (state.week.done.length === 5) return true;
  if (today < addDays(state.week.start, 7)) return false;
  if (state.week.done.length) return true;
  state.week.start = monday(today);
  return false;
}

export function closeWeek(state, accepted, today) {
  const light = accepted.some(c => c.type === 'light');
  state.program = applyChanges(state.program, accepted);
  state.reviews.push({ week: state.week.n, date: today, changes: accepted.map(({ title, reason }) => ({ title, reason })) });
  const full = state.week.done.length === 5 && today < addDays(state.week.start, 7);
  state.week = {
    n: state.week.n + 1, done: [], light,
    // Si se completa antes de tiempo, la nueva semana dura hasta el final de la siguiente.
    start: full ? addDays(state.week.start, 7) : monday(today),
    sinceLight: state.week.light ? 0 : state.week.sinceLight + 1,
  };
}
