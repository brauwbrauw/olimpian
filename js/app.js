import { EX, MUSCLES, alternatives, applyMissing, defaultProgram, restFor } from './catalog.js';
import { parseNum, e1rm, workWeight, entriesFor, volume, weeklyReview, weeklyBody, bodyTrend, firstWeight, repsToRaise, SAME, iso, fromIso, addDays } from './engine.js';
import * as S from './store.js';
import { unlockAudio, beep, keepAwake, mmss } from './timer.js';
import { lineChart } from './charts.js';
import { plate } from './plate.js';

const $ = s => document.querySelector(s), main = $('#main'), rest = $('#rest'), sheet = $('#sheet');
const today = () => iso(new Date());
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const kg = n => n == null ? '' : String(n);
const day = d => fromIso(d).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
const un = ex => S.unitOf(state, ex), val = (ex, w) => kg(S.toUnit(w, un(ex)));
const wt = (ex, w) => w == null ? 'Por definir' : EX[ex].bw && !w ? 'Tu cuerpo' : `${EX[ex].bw ? '+' : ''}${val(ex, w)} ${un(ex)}`;
const bodyWt = w => `${val(null, w)} ${un()}`;
// Selector kg / lb: general (ex vacío) o de un ejercicio.
const seg = ex => `<span class="uni" role="group" aria-label="Unidad${ex ? ` de ${EX[ex].name}` : ''}">${['kg', 'lb'].map(u => `<button data-a="unit" data-u="${u}" data-ex="${ex || ''}" aria-pressed="${un(ex) === u}">${u}</button>`).join('')}</span>`;
const cover = (small, title) => `<header class="tapa">${small ? `<p>${small}</p>` : ''}<h1>${title}</h1></header>`;
const dayHead = (d, i, done) => `<h2 class="dia d${i}">Día ${i + 1}, ${d.name.toLowerCase()}${done ? ' ✓' : ''}</h2>`;

const loaded = S.load(localStorage, today());
let state = loaded.state, damaged = loaded.damaged, tab = 'hoy', pick = null, review = null, chartEx = null, metric = 'peso', awake = true, saveFailed = false;
const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const ios = /iPhone|iPad/.test(navigator.userAgent);

function save() {
  const ok = S.save(localStorage, state);
  if (!ok && !saveFailed) toast('No se pudo guardar. Exporta una copia desde Ajustes antes de cerrar.', 8000);
  saveFailed = !ok; return ok;
}
let tt; function toast(t, ms = 3500) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), ms); }
function render(top) {
  document.body.className = `d${state.session?.day ?? pick ?? state.next}`;
  $('#nav').hidden = !state.ready;
  $('#nav').innerHTML = [['hoy', 'Hoy'], ['semana', 'Semana'], ['progreso', 'Progreso'], ['ajustes', 'Ajustes']].map(([k, n]) => `<button data-a="tab" data-k="${k}" ${tab === k ? 'aria-current="page"' : ''}>${n}</button>`).join('');
  main.innerHTML = (saveFailed ? '<div class="aviso mal"><p>Los últimos cambios no se han guardado. Exporta una copia desde Ajustes.</p></div>' : '')
    + (damaged ? '<div class="aviso mal"><p>Los datos guardados estaban dañados. Se conservó una copia aparte; puedes importar tu último respaldo.</p><button data-a="rescue">Descargar la copia dañada</button></div>' : '')
    + (!state.ready ? setup() : { hoy, semana, progreso, ajustes }[tab]());
  if (top) { scrollTo(0, 0); main.focus({ preventScroll: true }); }
  drawRest(); keepAwake(!!state.session, ok => { if (awake !== ok) { awake = ok; drawRest(); } });
}

const head = x => `<h3>${EX[x].name}</h3><p class="s">${EX[x].how} ${photos(x)}</p>`;
const photos = x => `<a href="https://www.google.com/search?udm=2&q=${encodeURIComponent(EX[x].name + ' ejercicio')}" target="_blank" rel="noopener noreferrer">Ver fotos reales</a>`;

// Ayuda para la primera vez con un ejercicio sin historial.
function probe(it) {
  if (it.target.kind !== 'nuevo' || it.target.weight != null || it.rows.some(r => r.done)) return '';
  if (EX[it.ex].bw) return `<div class="aviso"><p>Empieza con 0, solo tu cuerpo. Si no llegas a ${it.min} repeticiones con buena técnica, toca «Cambiar ejercicio».</p></div>`;
  return `<form class="aviso" data-f="probe"><h3>Encuentra tu peso</h3><p class="s">Elige un peso que se sienta fácil y haz una serie de prueba, sin llegar al fallo. No la marques como hecha.</p>
  <div class="fila"><label class="x s">Peso (${un(it.ex)})<input name="w" inputmode="decimal"></label><label class="x s">Hiciste<input name="r" inputmode="numeric" placeholder="Reps"></label></div>
  <label class="s" style="margin:10px 0">¿Cuántas más podías hacer?<select name="left"><option value="5">5 o más</option><option value="4">4</option><option value="3">3</option><option value="2">2</option><option value="1">1</option><option value="0">Ninguna</option></select></label>
  <button>Calcular mi peso</button></form>`;
}

/* Primer uso */
function setup() {
  const seen = new Set();
  return `${cover('Olimpian', 'Prepara tu rutina')}
  ${ios && !standalone ? '<div class="aviso"><p>Primero instala la app: toca Compartir y luego «Agregar a inicio». Ábrela desde ahí, porque Safari guarda sus datos por separado.</p></div>' : ''}
  <p>Anota tus pesos recientes. <b>Si nunca has usado un ejercicio, deja su peso vacío:</b> la app te ayuda a encontrarlo el primer día.</p><div class="fila" style="margin:14px 0"><span class="x">Unidad general</span>${seg()}</div>
  <div class="fila"><label class="x">Peso corporal (${un()})<input inputmode="decimal" data-c="setBody" value="${val(null, state.body.at(-1)?.kg)}"></label><label class="x">Estatura (cm)<input inputmode="numeric" data-c="height" value="${state.profile.height ?? ''}"></label></div>
  ${state.program.map((d, i) => `${dayHead(d, i)}<ul class="lista">${d.slots.map(s => { if (seen.has(s.ex)) return `<li><h3>${EX[s.ex].name}</h3><p class="q s">Usa el peso que anotaste arriba.</p></li>`; seen.add(s.ex); const st = state.ex[s.ex]?.start; return `<li>${head(s.ex)}<div class="fila" style="margin:10px 0 4px"><label class="x s">Peso ${EX[s.ex].bw ? 'extra' : EX[s.ex].per} (${un(s.ex)})<input inputmode="decimal" data-c="startW" data-ex="${s.ex}" placeholder="Vacío si es nuevo" value="${val(s.ex, st?.w)}"></label><label class="x s">Repeticiones<input inputmode="numeric" data-c="startR" data-ex="${s.ex}" value="${st?.r ?? ''}"></label></div><div class="fila"><button class="t x" data-a="miss" data-ex="${s.ex}">No lo tengo, dame otro</button>${seg(s.ex)}</div></li>`; }).join('')}</ul>`).join('')}
  ${missingList()}
  <p class="q s">Si tienes una lesión o dolor, consúltalo con un profesional de salud antes de empezar.</p>
  <button class="p" data-a="ready">Guardar y ver mi rutina</button>
  <label class="s" style="margin-top:28px">¿Ya tienes un respaldo?<input type="file" accept=".json,application/json" data-c="import"></label>`;
}
const missingList = () => state.missing.length ? `<h2>No hay en tu gimnasio</h2><ul class="lista">${state.missing.map(x => `<li class="fila"><span class="x">${EX[x].name}</span><button data-a="have" data-ex="${x}">Sí lo tengo</button></li>`).join('')}</ul>` : '';

/* Hoy */
function hoy() {
  if (state.session) return sesion();
  if (S.weekDue(state, today())) return revision();
  save();
  const i = pick ?? state.next, d = state.program[i], b = state.body.at(-1), tr = bodyTrend(state.body);
  return `${cover(`Semana ${state.week.n}${state.week.light ? ', ligera' : ''}. ${state.week.done.length} de 5 días hechos.`, `Día ${i + 1}<br>${d.name}`)}
  <div class="barra" role="group" aria-label="Elegir día">${state.program.map((x, k) => { const h = state.week.done.includes(k); return `<button class="disco d${k} ${h ? 'h' : ''}" data-a="pick" data-i="${k}" aria-current="${k === i}" aria-label="Día ${k + 1}, ${x.name}${h ? ', hecho' : ''}">${h ? '✓' : k + 1}</button>`; }).join('')}</div>
  <p class="q s">Toca un disco para entrenar otro día.</p>
  ${addDays(state.backup, 14) <= today() && state.history.length ? '<div class="aviso"><p>Hace 2 semanas o más que no guardas una copia de tus datos.</p><button data-a="export">Exportar copia</button></div>' : ''}
  <ul class="lista">${d.slots.map(s => { const t = S.targetFor(state, s); return `<li class="fila"><div class="x"><h3>${EX[s.ex].name}</h3><span class="q s">${t.reps.length} series de ${Math.min(s.min, ...t.reps)} a ${t.top}</span></div><div class="n ${t.kind === 'sube' ? 'sube' : ''}">${t.kind === 'sube' ? '<small>Sube a</small>' : ''}${wt(s.ex, t.weight)}</div></li>`; }).join('')}</ul>
  <button class="p fijo" data-a="start" data-d="${i}">Empezar entrenamiento</button>
  <h2>Peso corporal</h2>${b ? `<p class="q">Último: ${bodyWt(b.kg)}, ${day(b.date)}</p>` : ''}${tr && tr.status !== 'bien' ? `<div class="aviso"><p>${tr.status === 'bajo' ? 'Llevas 3 semanas subiendo menos de lo previsto. Prueba comer un poco más.' : 'Llevas 3 semanas subiendo más rápido de lo previsto. Prueba comer un poco menos.'}</p></div>` : ''}
  <form data-f="body" class="fila"><input class="x" name="kg" inputmode="decimal" aria-label="Peso de hoy en ${un()}" placeholder="Peso de hoy, ${un()}"><button>Guardar</button></form>`;
}

// Por qué toca esta meta y cuándo sube el peso; al terminar, qué toca la próxima vez.
function advice(it) {
  const x = it.ex, nx = S.nextFor(state, it), more = w => wt(x, S.toKg(S.toUnit(w, un(x)) + S.incOf(state, x), un(x)));
  if (nx) return `<div class="aviso"><h3 ${nx.kind === 'sube' ? 'style="color:var(--t)"' : ''}>La próxima vez: ${nx.kind === 'sube' ? 'sube a ' : nx.kind === 'baja' ? 'baja a ' : ''}${wt(x, nx.weight)}</h3><p class="s">${nx.kind === 'sube' ? `Empieza con ${nx.reps[0]} repeticiones por serie.` : `${nx.reps.join(', ')} repeticiones. ${nx.reason}`}</p></div>`;
  const w = it.target.weight ?? it.rows[0].w, top = w == null ? null : repsToRaise(S.toUnit(w, un(x)), S.incOf(state, x), it, EX[x].bw);
  return `<p>${it.target.reason}${top && !state.week.light ? ` Subes a ${more(w)} cuando hagas ${top} en todas las series.${top > it.max + 3 ? ' El salto es muy grande: si hay un peso intermedio, cambia el aumento en Ajustes.' : ''}` : ''}</p>`;
}

function sesion() {
  const s = state.session, c = Math.min(s.cur ?? 0, s.items.length - 1), it = s.items[c], x = EX[it.ex], last = entriesFor(state.history, it.ex).at(-1), all = s.items.every(i => i.rows.every(r => r.done));
  const w = it.target.weight ?? it.rows.find(r => r.w != null)?.w, body = x.bw && !w, n = it.rows.filter(r => r.done).length, reps = it.target.reps.join(', ');
  const u = un(it.ex), num = w == null ? '?' : body ? 'Cuerpo' : `${x.bw ? '+' : ''}${val(it.ex, w)}`, unit = w == null ? 'por definir' : body ? 'sin peso extra' : `${u}${x.bw ? ' extra' : x.per === 'total' ? '' : ` ${x.per}`}`;
  return `<p class="q" style="margin:16px 0 0">Día ${s.day + 1}, ${state.program[s.day].name.toLowerCase()}. Ejercicio ${c + 1} de ${s.items.length}</p>
  <div class="barra ej" role="group" aria-label="Ejercicios">${s.items.map((i, k) => { const n = i.rows.filter(r => r.done).length; return `<button class="disco" data-a="cur" data-i="${k}" aria-current="${k === c}" aria-label="${EX[i.ex].name}, ${n} de ${i.rows.length} series"><i style="height:${n / i.rows.length * 100}%"></i></button>`; }).join('')}</div>
  ${plate({ label: `Meta de hoy: ${num} ${unit}, ${reps} repeticiones. ${n} de ${it.rows.length} series hechas.`, top: 'Meta de hoy', num, unit, bottom: `${reps} reps`, done: n, n: it.rows.length })}
  <h1 style="font-size:34px;line-height:1">${x.name}</h1><p class="s" style="margin:4px 0">${x.how}</p>
  <div class="fila ante"><div class="x"><span class="q s">Última vez</span><b>${last ? `${wt(it.ex, workWeight(last))} × ${last.rows.map(r => r.r).join(', ')}` : 'Sin registro'}</b></div>${seg(it.ex)}</div>${probe(it)}
  <div class="cab"><span>${`${u === 'lb' ? 'Libras' : 'Kilos'} ${x.bw ? 'extra' : x.per}`}</span><span>Repeticiones</span><span>Hecha</span></div>
  ${it.rows.map((r, k) => `<div class="serie ${r.done ? 'hecha' : ''}"><div class="paso"><button data-a="step" data-k="w" data-d="-1" data-r="${k}" aria-label="Menos peso, serie ${k + 1}">−</button><input inputmode="decimal" data-c="w" data-r="${k}" value="${val(it.ex, r.w)}" aria-label="Peso, serie ${k + 1}"><button data-a="step" data-k="w" data-d="1" data-r="${k}" aria-label="Más peso, serie ${k + 1}">+</button></div><div class="paso"><button data-a="step" data-k="r" data-d="-1" data-r="${k}" aria-label="Menos repeticiones, serie ${k + 1}">−</button><input inputmode="numeric" data-c="r" data-r="${k}" value="${r.r}" aria-label="Repeticiones, serie ${k + 1}"><button data-a="step" data-k="r" data-d="1" data-r="${k}" aria-label="Más repeticiones, serie ${k + 1}">+</button></div><button class="ok" data-a="done" data-r="${k}" aria-pressed="${r.done}" aria-label="Serie ${k + 1} hecha">✓</button></div>`).join('')}
  ${advice(it)}<p>${x.tip} ${photos(it.ex)}</p>
  <p class="q s">Termina cada serie cuando te queden 1 o 2 repeticiones y descansa ${mmss(S.restOf(state, it.ex))}.</p>
  <label class="s">Nota<input data-c="note" maxlength="300" value="${esc(it.note)}"></label>
  <div class="acc"><button data-a="swap">Cambiar ejercicio</button>${c < s.items.length - 1 ? `<button data-a="cur" data-i="${c + 1}">Siguiente: ${EX[s.items[c + 1].ex].name}</button>` : ''}</div>
  <div style="margin-top:34px"><button ${all ? 'class="p"' : ''} data-a="finish">Terminar entrenamiento</button> <button class="t r" data-a="discard" style="margin-left:14px">Descartar</button></div>`;
}

/* Revisión semanal */
function revision() {
  review ??= { fb: {}, changes: null };
  if (state.week.light) return `${cover(`Semana ${state.week.n}`, 'Semana ligera terminada')}<p>Retoma tus pesos normales.</p><button class="p" data-a="close">Empezar semana ${state.week.n + 1}</button>`;
  if (review.changes) return `${cover('Revisión semanal', `Tu semana ${state.week.n + 1}`)}${review.changes.length ? `<p>Desmarca lo que no quieras cambiar.</p><ul class="lista">${review.changes.map((c, i) => `<li><label class="fila"><input type="checkbox" checked data-ch="${i}"><span class="x"><b>${c.title}</b><br><span class="q s">${c.reason}</span></span></label></li>`).join('')}</ul>` : '<p>Tus series se mantienen. Los pesos y repeticiones de cada ejercicio ya están actualizados con lo que hiciste.</p>'}<button class="p" data-a="close">Empezar semana ${state.week.n + 1}</button><button class="t" data-a="back">Volver a las respuestas</button>`;
  return `${cover('Revisión semanal', `Revisa tu semana ${state.week.n}`)}<p>¿Cómo llegó cada músculo al final? Cambia solo los que no estén normales.</p><ul class="lista">${Object.entries(MUSCLES).map(([m, n]) => `<li><fieldset class="opc"><legend>${n}</legend>${[['recuperado', 'Fresco'], ['normal', 'Normal'], ['cansado', 'Cansado'], ['molestia', 'Molestia']].map(([v, t]) => `<label><input type="radio" name="fb-${m}" data-c="fb" data-m="${m}" value="${v}" ${(review.fb[m] || 'normal') === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset></li>`).join('')}</ul><button class="p" data-a="analyze">Ver cambios</button>`;
}

/* Semana */
function semana() {
  const v = volume(state.program), rv = state.reviews.at(-1);
  return `${cover(state.week.light ? 'Semana ligera: harás la mitad de las series.' : `${state.week.done.length} de 5 días hechos.`, `Semana ${state.week.n}`)}
  ${rv ? `<div class="aviso">${rv.changes.length ? rv.changes.map(c => `<p><b>${c.title}</b><br><span class="s">${c.reason}</span></p>`).join('') : '<p>Las series siguen igual que la semana pasada.</p>'}</div>` : ''}
  ${state.program.map((d, i) => `${dayHead(d, i, state.week.done.includes(i))}<ul class="lista">${d.slots.map(s => `<li class="fila"><div class="x">${EX[s.ex].name}<br><span class="q s">${s.sets} series de ${s.min} a ${s.max}</span></div><button data-a="swapSlot" data-s="${s.id}" aria-label="Cambiar ${EX[s.ex].name}">Cambiar</button></li>`).join('')}</ul>`).join('')}
  <h2>Series por músculo</h2><p class="q s">Los músculos que ayudan en un ejercicio cuentan media serie.</p>${Object.entries(v).map(([m, n]) => `<div class="vol"><span>${MUSCLES[m]}</span><i style="width:${n / 16 * 100}%"></i><span class="n">${kg(n)}</span></div>`).join('')}`;
}

/* Progreso */
function progreso() {
  const used = [...new Set(state.history.flatMap(h => h.items.map(i => i.ex)))], w = weeklyBody(state.body);
  if (!used.includes(chartEx)) chartEx = state.history.at(-1)?.items[0].ex ?? null;
  let body = '<p>Termina tu primer entrenamiento para ver tu avance por ejercicio.</p>';
  if (chartEx) {
    const u = un(chartEx), es = S.inUnit(entriesFor(state.history, chartEx), u), bw = EX[chartEx].bw, m = bw && metric === 'fuerza' ? 'peso' : metric;
    const top = e => Math.max(...e.rows.map(r => r.w)), reps = e => Math.max(...e.rows.map(r => r.r)), rm = e => Math.max(...e.rows.map(r => e1rm(r.w, r.r)));
    const pt = { peso: top, reps, fuerza: rm }[m], unit = m === 'reps' ? ' rep.' : ` ${u}`, r1 = n => Math.round(n * 10) / 10;
    const a = es[0], z = es.at(-1), bestW = es.length ? Math.max(...es.map(top)) : 0, diff = es.length ? r1(workWeight(z) - workWeight(a)) : 0, bestR = Math.max(...es.flatMap(e => e.rows).filter(r => r.w === bestW).map(r => r.r));
    body = `<label>Ejercicio<select data-c="chartEx">${used.sort((p, q) => EX[p].name.localeCompare(EX[q].name)).map(x => `<option value="${x}" ${x === chartEx ? 'selected' : ''}>${EX[x].name}</option>`).join('')}</select></label>
    ${es.length ? `<div class="fila" style="margin:18px 0;gap:20px">${plate({ label: `Récord de peso: ${bw && !bestW ? 'tu cuerpo' : `${kg(bestW)} ${u}`}, ${bestR} repeticiones`, top: 'Récord', num: bw && !bestW ? 'Cuerpo' : kg(bestW), unit: bw && !bestW ? 'sin peso extra' : u, bottom: `${bestR} reps`, done: 1, small: true })}<div class="x"><span class="q s">Desde el ${day(a.date)}</span><div class="n" style="font-size:50px;color:var(--t)">${diff > 0 ? '+' : diff < 0 ? '−' : ''}${kg(Math.abs(diff))} ${u}</div></div></div>
    <label>Mostrar<select data-c="metric">${[['peso', 'Peso máximo'], ['reps', 'Repeticiones máximas'], ...(bw ? [] : [['fuerza', 'Fuerza estimada (1 repetición)']])].map(([k, n]) => `<option value="${k}" ${k === m ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    ${lineChart(es.map(e => ({ d: day(e.date), v: r1(pt(e)), t: kg(r1(pt(e))) + unit })), EX[chartEx].name)}
    <table><tr><th>Fecha</th><th>Series (${u})</th></tr>${es.slice(-12).reverse().map(e => `<tr><td>${day(e.date)}</td><td>${e.rows.map(r => `${kg(r.w)}×${r.r}`).join(', ')}${e.note ? `<br><span class="q">${esc(e.note)}</span>` : ''}</td></tr>`).join('')}</table>` : '<p class="q">Solo tiene registros de semana ligera.</p>'}`;
  }
  return `${cover('', 'Progreso')}${body}
  <h2>Peso corporal</h2>${w.length ? `<p class="q s">Promedio por semana. Meta: subir entre 0.25 y 0.5 % semanal.</p>${lineChart(w.map(b => ({ d: day(b.week), v: S.toUnit(b.kg, un()), t: bodyWt(b.kg) })), 'Peso corporal')}<details><summary>Ver registros</summary><table>${state.body.map((b, i) => `<tr><td>${day(b.date)}</td><td>${bodyWt(b.kg)}</td><td><button class="t r" data-a="delBody" data-i="${i}">Borrar</button></td></tr>`).reverse().join('')}</table></details>` : '<p>Anota tu peso en Hoy.</p>'}
  ${state.history.length ? `<h2>Entrenamientos</h2><p>${state.history.length} en total.</p><details><summary>Ver y corregir</summary><table>${state.history.map((h, i) => `<tr><td>${day(h.date)}</td><td>Día ${h.day + 1}, ${h.items.reduce((n, x) => n + x.rows.length, 0)} series</td><td><button class="t r" data-a="delSes" data-i="${i}">Borrar</button></td></tr>`).reverse().slice(0, 40).join('')}</table></details>` : ''}`;
}

/* Ajustes */
function ajustes() {
  const xs = [...new Set(state.program.flatMap(d => d.slots.map(s => s.ex)))], same = state.profile.restAuto === false;
  return `${cover('', 'Ajustes')}<h2 style="margin-top:0">Unidad general</h2><div class="fila"><span class="x q s">Se usa para tu peso corporal y los ejercicios sin unidad propia.</span>${seg()}</div><h2>Descanso</h2><div class="fila"><span class="uni" role="group" aria-label="Descanso"><button data-a="restMode" data-m="auto" aria-pressed="${same ? 'false' : 'true'}">Recomendado</button><button data-a="restMode" data-m="same" aria-pressed="${same}">Igual para todos</button></span></div>
  ${same ? `<div class="fila" style="margin-top:12px"><button data-a="restDef" data-d="-15">−15 s</button><span class="n" style="font-size:34px">${mmss(state.profile.rest)}</span><button data-a="restDef" data-d="15">+15 s</button></div>` : '<p class="q s">2:30 en sentadilla, peso muerto rumano y ejercicios a una pierna. 2:00 en presses, remos, jalones y hip thrust. 1:30 en los demás.</p>'}
  <button style="margin-top:12px" data-a="test">Probar sonido</button>
  <h2>Por ejercicio</h2><p class="q s">El aumento es el salto de peso más pequeño que permite tu equipo. Deja el descanso vacío para usar el que elegiste arriba.</p>
  <ul class="lista">${xs.map(x => `<li><b>${EX[x].name}</b><div class="fila"><label class="x s">Aumento (${un(x)})<input inputmode="decimal" data-c="inc" data-ex="${x}" value="${kg(S.incOf(state, x))}"></label><label class="x s">Descanso (segundos)<input inputmode="numeric" data-c="restEx" data-ex="${x}" value="${state.ex[x]?.rest ?? ''}" placeholder="${same ? state.profile.rest : restFor(x)}"></label></div><div class="fila"><button class="t x" data-a="miss" data-ex="${x}">No lo tengo, dame otro</button>${seg(x)}</div></li>`).join('')}</ul>
  ${missingList()}
  <h2>Copia de seguridad</h2><p>Tus datos viven solo en este teléfono. Si borras la app sin una copia, se pierden.</p><button class="p" data-a="export">Exportar copia</button>
  <label style="margin-top:18px">Importar una copia<input type="file" accept=".json,application/json" data-c="import"></label>
  <h2>Base de la rutina</h2><p class="s">Usa unas 10 series semanales por músculo grande, cerca del fallo, con progreso en repeticiones y peso. Si el siguiente peso es un salto grande, la app te pide más repeticiones antes de subir. Se apoya en la guía de ACSM 2026 y los estudios de Robinson (2024), Refalo (2024), Plotkin (2022), Singer (2024), Maeo (2022) e Iraki (2019). Los límites exactos de los ajustes semanales son criterio de diseño. No sustituye la atención de un profesional de salud.</p>`;
}

/* Descanso */
let rang = null;
function drawRest() {
  const end = state.session?.restEnd; rest.hidden = !end; if (!end) return;
  const left = Math.ceil((end - Date.now()) / 1000), fin = left <= 0;
  if (fin && rang !== end) { rang = end; if (left > -3) beep(); }
  rest.className = fin ? 'fin' : '';
  if (rest.dataset.m !== `${fin}${awake}` || !rest.firstChild) {
    rest.dataset.m = `${fin}${awake}`;
    rest.innerHTML = `<div><div class="fila"><b class="x"></b>${fin ? '<button data-a="skip">Listo</button>' : '<button data-a="rest" data-d="-15">−15 s</button><button data-a="rest" data-d="15">+15 s</button><button data-a="skip">Saltar</button>'}</div>${!awake && !fin ? '<p>Mantén la pantalla encendida para oír el aviso.</p>' : ''}</div>`;
  }
  rest.querySelector('b').textContent = fin ? (left > -5 ? 'A la siguiente serie' : `Listo hace ${mmss(-left)}`) : mmss(left);
}
setInterval(drawRest, 250); document.addEventListener('visibilitychange', drawRest);

function openSwap(slot, inSession) {
  const p = state.program, d = inSession ? state.session.items : p.find(x => x.slots.includes(slot)).slots;
  const alts = alternatives(slot.ex, p, state.missing).filter(x => !d.some(s => s.ex === x));
  sheet.innerHTML = `<h2 style="margin:0">Cambiar ${EX[slot.ex].name}</h2>${alts.length ? `<ul class="lista">${alts.map(x => `<li>${head(x)}<p class="q s">${EX[x].tip}</p><div class="acc">${inSession ? `<button data-a="doSwap" data-s="${slot.id}" data-ex="${x}" data-once="1">Solo hoy</button>` : ''}<button data-a="doSwap" data-s="${slot.id}" data-ex="${x}">Desde ahora</button></div></li>`).join('')}</ul>` : '<p>No quedan sustitutos con tu equipo. Revisa la lista de equipo en Ajustes.</p>'}<button data-a="closeSheet">Cancelar</button>`;
  sheet.showModal();
}
async function share(name, text) {
  const file = new File([text], name, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return true; } catch (e) { if (e.name === 'AbortError') return false; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return true;
}
const item = () => state.session.items[state.session.cur ?? 0];
const slotBy = id => state.program.flatMap(d => d.slots).find(s => s.id === id);
const exCfg = x => state.ex[x] ??= {};

const actions = {
  unit(d) {
    const ex = d.ex || null, old = un(ex), it = state.session && ex ? item() : null;
    // Sin historial, el número escrito es correcto y solo cambia su unidad; con historial se convierte.
    if (it && it.target.weight == null && !it.rows.some(r => r.done)) for (const r of it.rows) r.w = S.toKg(S.toUnit(r.w, old), d.u);
    S.setUnit(state, d.u, ex, !state.ready);
  },
  tab(d) { tab = d.k; return 'top'; },
  miss(d) {
    const slot = state.program.flatMap(x => x.slots).find(s => s.ex === d.ex);
    if (!state.missing.includes(d.ex)) state.missing.push(d.ex);
    state.program = applyMissing(state.ready ? state.program : defaultProgram(), state.missing);
    const now = slotBy(slot.id).ex; toast(now === d.ex ? 'No quedan sustitutos para este ejercicio.' : `Cambiado por ${EX[now].name}.`);
  },
  have(d) { state.missing = state.missing.filter(x => x !== d.ex); if (!state.ready) state.program = applyMissing(defaultProgram(), state.missing); else toast('Disponible otra vez. Puedes elegirlo desde Semana.'); },
  ready() { state.ready = true; tab = 'hoy'; navigator.storage?.persist?.().catch(() => {}); return 'top'; },
  start(d) { unlockAudio(); S.startSession(state, +d.d, today()); pick = null; return 'top'; },
  pick(d) { pick = +d.i; },
  cur(d) { state.session.cur = +d.i; return 'top'; },
  step(d) {
    const it = item(), r = it.rows[+d.r], n = +d.d;
    if (d.k === 'w') setW(+d.r, S.toKg(Math.max(0, Math.round(((S.toUnit(r.w, un(it.ex)) ?? 0) + n * S.incOf(state, it.ex)) * 100) / 100), un(it.ex))); else r.r = Math.min(200, Math.max(1, r.r + n));
  },
  done(d) {
    unlockAudio(); const it = item(), r = it.rows[+d.r], s = state.session;
    if (!r.done && r.w == null) { toast('Escribe primero el peso.'); return 'none'; }
    if (!r.done && r.r < 1) { toast('Escribe al menos 1 repetición.'); return 'none'; }
    r.done = !r.done; s.restEnd = r.done && !s.items.every(i => i.rows.every(x => x.done)) ? Date.now() + S.restOf(state, it.ex) * 1000 : null;
  },
  rest(d) { state.session.restEnd += +d.d * 1000; },
  skip() { state.session.restEnd = null; },
  restMode(d) { state.profile.restAuto = d.m === 'auto'; },
  restDef(d) { state.profile.rest = Math.min(900, Math.max(15, state.profile.rest + +d.d)); },
  test() { unlockAudio(); beep(); toast('Si no lo oíste, revisa el volumen y el modo silencio.'); return 'none'; },
  swap() { if (item().rows.some(r => r.done)) { toast('Desmarca las series hechas para cambiarlo.'); return 'none'; } openSwap(item(), true); return 'none'; },
  swapSlot(d) { openSwap(slotBy(d.s), false); return 'none'; },
  doSwap(d) {
    if (!d.once) slotBy(d.s).ex = d.ex;
    const s = state.session, i = s ? s.items.findIndex(x => x.id === d.s) : -1;
    if (i >= 0 && !s.items[i].rows.some(r => r.done)) s.items[i] = S.makeItem(state, { ...slotBy(d.s), ex: d.ex });
    sheet.close(); toast(`Cambiado por ${EX[d.ex].name}.`);
  },
  closeSheet() { sheet.close(); return 'none'; },
  finish() {
    const left = state.session.items.flatMap(i => i.rows).filter(r => !r.done).length;
    if (left && !confirm(`Faltan ${left} series. Solo se guardarán las marcadas. ¿Terminar?`)) return 'none';
    const old = state.history.slice(), rec = S.finishSession(state);
    if (!rec) toast('No marcaste ninguna serie, así que no se guardó.');
    else {
      const pr = rec.light ? [] : rec.items.filter(i => { const e = entriesFor(old, i.ex); return e.length && Math.max(...i.rows.map(r => r.w)) > Math.max(...e.flatMap(x => x.rows.map(r => r.w))) + SAME; });
      const up = rec.light ? 0 : rec.items.filter(i => S.targetFor(state, i).kind === 'sube').length;
      toast(`Entrenamiento guardado.${pr.length ? ` Nuevo récord en ${pr.map(i => EX[i.ex].name).join(', ')}.` : ''}${up ? ` La próxima vez subes de peso en ${up} ${up === 1 ? 'ejercicio' : 'ejercicios'}.` : ''}`, 6000);
    }
    return 'top';
  },
  discard() { if (!confirm('¿Descartar este entrenamiento? Se perderán sus series.')) return 'none'; state.session = null; return 'top'; },
  analyze() { review.changes = weeklyReview({ program: state.program, history: state.history, week: state.week.n, feedback: review.fb, weeksSinceLight: state.week.sinceLight + 1, missing: state.missing }); return 'top'; },
  back() { review.changes = null; return 'top'; },
  close() { const ok = (review?.changes || []).filter((_, i) => $(`[data-ch="${i}"]`)?.checked); S.closeWeek(state, ok, today()); review = null; return 'top'; },
  delBody(d) { if (!confirm('¿Borrar este registro de peso?')) return 'none'; state.body.splice(+d.i, 1); },
  delSes(d) { if (!confirm('¿Borrar este entrenamiento? No se puede deshacer.')) return 'none'; state.history.splice(+d.i, 1); },
  async export() { if (await share(`olimpian-${today()}.json`, JSON.stringify(state))) { state.backup = today(); save(); render(); toast('Copia exportada.'); } return 'none'; },
  async rescue() { await share('olimpian-datos-danados.json', localStorage.getItem(S.KEY + '.danado') || ''); return 'none'; },
};
function setW(k, w) { const rows = item().rows, old = rows[k].w; rows[k].w = w; for (const r of rows.slice(k + 1)) if (!r.done && r.w === old) r.w = w; }

document.addEventListener('click', async ev => {
  const b = ev.target.closest('[data-a]'); if (!b) return;
  const { a, ...d } = b.dataset, sel = Object.entries(b.dataset).map(([k, v]) => `[data-${k}="${v}"]`).join('');
  const out = await actions[a](d); if (out === 'none') return;
  save(); render(out === 'top'); if (out !== 'top') document.querySelector(sel)?.focus({ preventScroll: true });
});

// Devuelve el número o null; avisa y restaura si no es válido.
function readNum(el, min, max, empty = false) {
  if (empty && !el.value.trim()) return null;
  const n = parseNum(el.value);
  if (n == null || n < min || n > max) { toast(`Escribe un número entre ${kg(min)} y ${max}.`); return undefined; }
  return n;
}
const readBody = (el, empty) => { const lb = un() === 'lb', n = readNum(el, lb ? 45 : 20, lb ? 660 : 300, empty); return n == null ? n : S.toKg(n, un()); };
function setBody(n) { state.body = [...state.body.filter(b => b.date !== today()), { date: today(), kg: n }].sort((a, b) => a.date < b.date ? -1 : 1); }
const changes = {
  chartEx: el => { chartEx = el.value; }, metric: el => { metric = el.value; },
  fb: el => { review.fb[el.dataset.m] = el.value; return false; },
  note: el => { item().note = el.value; return false; },
  w: el => { const u = un(item().ex), n = readNum(el, 0, u === 'lb' ? 2200 : 1000); if (n !== undefined) setW(+el.dataset.r, S.toKg(n, u)); },
  r: el => { const n = readNum(el, 1, 200); if (n !== undefined) item().rows[+el.dataset.r].r = Math.round(n); },
  setBody: el => { const n = readBody(el, true); if (n) setBody(n); else if (n === null) state.body = state.body.filter(b => b.date !== today()); return n === undefined; },
  height: el => { const n = readNum(el, 100, 250, true); if (n !== undefined) state.profile.height = n; return n === undefined; },
  startW: el => { const u = un(el.dataset.ex), n = readNum(el, 0, u === 'lb' ? 2200 : 1000, true); if (n !== undefined) { const c = exCfg(el.dataset.ex); if (n === null) delete c.start; else c.start = { ...c.start, w: S.toKg(n, u) }; } return n === undefined; },
  startR: el => { const n = readNum(el, 1, 200, true), c = exCfg(el.dataset.ex); if (n === undefined) return true; if (!c.start) { if (n) toast('Escribe primero el peso.'); el.value = ''; return false; } if (n) c.start.r = Math.round(n); else delete c.start.r; return false; },
  inc: el => { const n = readNum(el, .25, 100); if (n) exCfg(el.dataset.ex).inc = n; },
  restEx: el => { const n = readNum(el, 5, 900, true); if (n === null) delete exCfg(el.dataset.ex).rest; else if (n) exCfg(el.dataset.ex).rest = Math.round(n); },
  import: async el => {
    let o; try { o = JSON.parse(await el.files[0].text()); } catch { /* se rechaza abajo */ }
    if (!S.validate(o)) { toast('Ese archivo no es una copia válida de esta app. Tus datos siguen igual.', 6000); return; }
    if ((state.history.length || state.body.length) && !confirm(`La copia tiene ${o.history.length} entrenamientos. Reemplazará todo lo que hay en este teléfono. ¿Continuar?`)) return;
    state = S.toMachines(o); damaged = false; review = pick = null; toast('Copia importada.');
  },
};
document.addEventListener('change', async ev => { const f = changes[ev.target.dataset.c]; if (!f) return; const redraw = await f(ev.target); save(); if (redraw !== false) render(); });
document.addEventListener('submit', ev => {
  const f = ev.target; ev.preventDefault();
  if (f.dataset.f === 'probe') {
    const it = item(), u = un(it.ex), w = readNum(f.w, .25, u === 'lb' ? 2200 : 1000); if (w === undefined) return;
    const r = readNum(f.r, 1, 50); if (r === undefined) return;
    const s = firstWeight(w, Math.round(r), +f.left.value, it, S.incOf(state, it.ex));
    for (const row of it.rows) if (!row.done) row.w = S.toKg(s.weight, u);
    save(); render(); toast(s.rough ? `Todavía era ligero. Descansa, prueba con ${s.weight} ${u} y vuelve a calcular.` : `Usa ${s.weight} ${u}. Descansa y empieza tu primera serie.`, 7000); return;
  }
  const n = readBody(f.kg); if (n) { setBody(n); save(); render(); toast('Peso guardado.'); }
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
render();
