// Ejercicios. g = patrón (para sustitutos), m = músculo principal, s = secundarios (cuentan media serie),
// inc = salto de peso en kg, per = cómo se anota el peso, bw = 0 kg significa solo peso corporal.
export const MUSCLES = {
  pecho: 'Pecho', espalda: 'Espalda', lateral: 'Hombro', posterior: 'Hombro posterior',
  cuadriceps: 'Cuádriceps', femoral: 'Femoral', gluteo: 'Glúteo', pantorrilla: 'Pantorrilla',
  biceps: 'Bíceps', triceps: 'Tríceps', abdomen: 'Abdomen',
};

const T = 'total', H = 'por mancuerna';
const e = (name, g, m, s, inc, per, tip, bw = false) => ({ name, g, m, s, inc, per, tip, bw });

export const EX = {
  pressIncMan: e('Press inclinado con mancuernas', 'pressInc', 'pecho', ['triceps', 'lateral'], 2, H, 'Banco a unos 30°. Baja hasta sentir estirado el pecho.'),
  pressIncSmith: e('Press inclinado en multipower', 'pressInc', 'pecho', ['triceps', 'lateral'], 2.5, T, 'Banco a unos 30°. La barra baja a la parte alta del pecho.'),
  pressIncMaq: e('Press inclinado en máquina', 'pressInc', 'pecho', ['triceps', 'lateral'], 2.5, T, 'Hombros atrás y abajo durante toda la serie.'),

  pressMaq: e('Press de pecho en máquina', 'press', 'pecho', ['triceps', 'lateral'], 2.5, T, 'Manijas a media altura del pecho. Controla la bajada.'),
  banca: e('Press de banca con barra', 'press', 'pecho', ['triceps', 'lateral'], 2.5, T, 'Pies firmes. Usa topes de seguridad o pide ayuda.'),
  pressMan: e('Press plano con mancuernas', 'press', 'pecho', ['triceps', 'lateral'], 2, H, 'Baja las mancuernas a los lados del pecho.'),
  pressSmith: e('Press plano en multipower', 'press', 'pecho', ['triceps', 'lateral'], 2.5, T, 'La barra baja a la mitad del pecho.'),
  fondos: e('Fondos en paralelas', 'press', 'pecho', ['triceps'], 2.5, T, 'Inclina un poco el torso. 0 kg es solo tu cuerpo.', true),

  apertPolea: e('Aperturas en polea', 'apertura', 'pecho', [], 2.5, T, 'Codos un poco doblados y fijos. Abre hasta estirar.'),
  peck: e('Aperturas en máquina', 'apertura', 'pecho', [], 2.5, T, 'Abre hasta estirar sin dolor en el hombro.'),
  apertMan: e('Aperturas con mancuernas', 'apertura', 'pecho', [], 2, H, 'Baja lento, con codos un poco doblados.'),

  remoPecho: e('Remo con pecho apoyado', 'remo', 'espalda', ['biceps', 'posterior'], 2.5, T, 'Pecho pegado al apoyo. Lleva los codos atrás.'),
  remoPolea: e('Remo sentado en polea', 'remo', 'espalda', ['biceps', 'posterior'], 2.5, T, 'Deja que la espalda se estire al frente, sin balancearte.'),
  remoMan: e('Remo con mancuerna a una mano', 'remo', 'espalda', ['biceps', 'posterior'], 2, H, 'Apoya la otra mano. Lleva el codo hacia la cadera.'),
  remoBarra: e('Remo con barra', 'remo', 'espalda', ['biceps', 'posterior'], 2.5, T, 'Espalda recta y torso inclinado todo el tiempo.'),

  jalon: e('Jalón al pecho', 'jalon', 'espalda', ['biceps'], 2.5, T, 'Estira arriba y baja la barra a la parte alta del pecho.'),
  dominada: e('Dominadas', 'jalon', 'espalda', ['biceps'], 2.5, T, 'Anota solo el peso extra. 0 kg es solo tu cuerpo.', true),
  jalonNeutro: e('Jalón con agarre neutro', 'jalon', 'espalda', ['biceps'], 2.5, T, 'Palmas frente a frente. Codos hacia las costillas.'),
  jalonUni: e('Jalón a una mano en polea', 'jalon', 'espalda', ['biceps'], 2.5, T, 'Mismo peso y repeticiones con cada brazo.'),

  latPolea: e('Elevación lateral en polea', 'lateral', 'lateral', [], 1.25, T, 'Polea abajo. Sube hasta la altura del hombro.'),
  latMan: e('Elevación lateral con mancuernas', 'lateral', 'lateral', [], 1, H, 'Sube hacia los lados sin impulso.'),
  latMaq: e('Elevación lateral en máquina', 'lateral', 'lateral', [], 2.5, T, 'Empuja con los codos, no con las manos.'),

  hombroMan: e('Press de hombro con mancuernas', 'hombro', 'lateral', ['triceps'], 2, H, 'Respaldo casi vertical. Baja hasta la altura de las orejas.'),
  hombroMaq: e('Press de hombro en máquina', 'hombro', 'lateral', ['triceps'], 2.5, T, 'Espalda pegada al respaldo.'),
  militar: e('Press militar con barra', 'hombro', 'lateral', ['triceps'], 2.5, T, 'Aprieta abdomen y glúteos para no arquearte.'),

  postMaq: e('Deltoide posterior en máquina', 'posterior', 'posterior', [], 2.5, T, 'Abre los brazos sin juntar de golpe los omóplatos.'),
  postPolea: e('Deltoide posterior en polea', 'posterior', 'posterior', [], 1.25, T, 'Cruza los cables y abre a la altura del hombro.'),
  postMan: e('Pájaros con mancuernas', 'posterior', 'posterior', [], 1, H, 'Pecho apoyado en banco inclinado si es posible.'),

  tricCabeza: e('Tríceps sobre la cabeza en polea', 'triceps', 'triceps', [], 2.5, T, 'Codos quietos. Estira bien detrás de la cabeza.'),
  tricMan: e('Tríceps sobre la cabeza con mancuerna', 'triceps', 'triceps', [], 2, H, 'Baja detrás de la cabeza con control.'),
  frances: e('Press francés con barra Z', 'triceps', 'triceps', [], 2.5, T, 'Baja la barra un poco detrás de la cabeza.'),
  tricJalon: e('Extensión de tríceps en polea', 'triceps', 'triceps', [], 2.5, T, 'Codos pegados al cuerpo.'),

  curlInc: e('Curl inclinado con mancuernas', 'curl', 'biceps', [], 1, H, 'Banco a unos 60°. Brazos colgando detrás del cuerpo.'),
  curlPolea: e('Curl en polea de espaldas', 'curl', 'biceps', [], 2.5, T, 'Da un paso al frente y deja el brazo atrás.'),
  curlZ: e('Curl con barra Z', 'curl', 'biceps', [], 2.5, T, 'Sin balancear el torso.'),
  predicador: e('Curl predicador en máquina', 'curl', 'biceps', [], 2.5, T, 'Baja casi hasta estirar el codo.'),

  martillo: e('Curl martillo', 'martillo', 'biceps', [], 1, H, 'Palmas frente a frente.'),
  martilloCuerda: e('Curl martillo con cuerda', 'martillo', 'biceps', [], 2.5, T, 'Polea abajo y codos quietos.'),
  curlInverso: e('Curl inverso con barra Z', 'martillo', 'biceps', [], 2.5, T, 'Palmas hacia abajo y muñecas rectas.'),

  hack: e('Sentadilla hack', 'sentadilla', 'cuadriceps', ['gluteo'], 5, T, 'Baja tan profundo como puedas sin despegar la cadera.'),
  prensa: e('Prensa de pierna', 'sentadilla', 'cuadriceps', ['gluteo'], 5, T, 'Baja sin que la cadera se despegue del asiento.'),
  sentadilla: e('Sentadilla con barra', 'sentadilla', 'cuadriceps', ['gluteo'], 2.5, T, 'Usa topes de seguridad. Espalda firme.'),
  sentSmith: e('Sentadilla en multipower', 'sentadilla', 'cuadriceps', ['gluteo'], 2.5, T, 'Pies un poco adelante de la barra.'),

  bulgara: e('Sentadilla búlgara', 'unilateral', 'cuadriceps', ['gluteo'], 2, H, 'Mismas repeticiones con cada pierna.'),
  zancada: e('Zancadas hacia atrás', 'unilateral', 'cuadriceps', ['gluteo'], 2, H, 'Mismas repeticiones con cada pierna.'),
  escalon: e('Subida al cajón', 'unilateral', 'cuadriceps', ['gluteo'], 2, H, 'Sube empujando con la pierna de arriba.'),

  rumano: e('Peso muerto rumano con barra', 'bisagra', 'femoral', ['gluteo'], 2.5, T, 'Cadera atrás, espalda recta y barra cerca de las piernas.'),
  rumanoMan: e('Peso muerto rumano con mancuernas', 'bisagra', 'femoral', ['gluteo'], 2, H, 'Cadera atrás hasta sentir estirado el femoral.'),
  hiperext: e('Hiperextensión a 45°', 'bisagra', 'femoral', ['gluteo'], 2.5, T, 'Dobla desde la cadera. 0 kg es solo tu cuerpo.', true),

  extension: e('Extensión de pierna', 'extension', 'cuadriceps', [], 2.5, T, 'Pausa breve arriba y baja lento.'),
  extensionUni: e('Extensión a una pierna', 'extension', 'cuadriceps', [], 2.5, T, 'Mismo peso y repeticiones con cada pierna.'),
  sissy: e('Sentadilla sissy', 'extension', 'cuadriceps', [], 2.5, T, 'Sujétate. Evítala si te molesta la rodilla.', true),

  femSentado: e('Curl femoral sentado', 'femoral', 'femoral', [], 2.5, T, 'Ajusta el muslo firme contra el asiento.'),
  femAcostado: e('Curl femoral acostado', 'femoral', 'femoral', [], 2.5, T, 'Cadera pegada al banco.'),
  femPie: e('Curl femoral de pie', 'femoral', 'femoral', [], 2.5, T, 'Mismas repeticiones con cada pierna.'),
  femDesliz: e('Curl femoral deslizante', 'femoral', 'femoral', ['gluteo'], 2.5, T, 'Cadera arriba. 0 kg es solo tu cuerpo.', true),

  pantPie: e('Pantorrilla de pie', 'pantorrilla', 'pantorrilla', [], 5, T, 'Rodilla estirada. Pausa abajo, en el estiramiento.'),
  pantPrensa: e('Pantorrilla en prensa', 'pantorrilla', 'pantorrilla', [], 5, T, 'Rodillas casi rectas. Baja todo el talón.'),
  pantSmith: e('Pantorrilla en multipower', 'pantorrilla', 'pantorrilla', [], 5, T, 'Punta del pie sobre un disco o escalón.'),
  pantMan: e('Pantorrilla a una pierna con mancuerna', 'pantorrilla', 'pantorrilla', [], 2, H, 'Sobre un escalón. Baja todo el talón.'),

  hip: e('Hip thrust con barra', 'hip', 'gluteo', ['femoral'], 5, T, 'Barbilla abajo. Termina con el torso horizontal.'),
  hipMaq: e('Hip thrust en máquina', 'hip', 'gluteo', ['femoral'], 5, T, 'Aprieta el glúteo arriba sin arquear la espalda.'),
  hipSmith: e('Hip thrust en multipower', 'hip', 'gluteo', ['femoral'], 5, T, 'Protege la cadera con una almohadilla.'),

  absPolea: e('Abdomen en polea', 'abdomen', 'abdomen', [], 2.5, T, 'Enrolla la espalda, no solo la cadera.'),
  absMaq: e('Abdomen en máquina', 'abdomen', 'abdomen', [], 2.5, T, 'Acerca las costillas a la cadera.'),
  absColgado: e('Elevación de piernas colgado', 'abdomen', 'abdomen', [], 1, T, 'Sube la cadera al final. 0 kg es solo tu cuerpo.', true),
};

const PROGRAM = [
  ['Torso', [['pressIncMan', 3, 6, 10], ['remoPecho', 3, 8, 12], ['pressMaq', 2, 8, 12], ['jalon', 3, 8, 12], ['latPolea', 3, 12, 20]]],
  ['Pierna', [['hack', 3, 6, 10], ['rumano', 3, 8, 12], ['extension', 3, 10, 15], ['femSentado', 3, 10, 15], ['pantPie', 3, 10, 15]]],
  ['Empuje', [['banca', 3, 6, 10], ['hombroMan', 3, 8, 12], ['apertPolea', 3, 10, 15], ['latPolea', 3, 12, 20], ['tricCabeza', 3, 10, 15]]],
  ['Jalón', [['dominada', 3, 6, 10], ['remoPolea', 3, 8, 12], ['postMaq', 3, 12, 20], ['curlInc', 3, 8, 12], ['martillo', 2, 10, 15]]],
  ['Glúteo y pierna', [['hip', 3, 8, 12], ['bulgara', 3, 8, 12], ['femAcostado', 3, 10, 15], ['pantPrensa', 3, 10, 15], ['absPolea', 3, 10, 15]]],
];

const ids = Object.keys(EX);

// Sustitutos del mismo patrón: primero los que no están ya en la rutina.
export function alternatives(id, program = [], missing = []) {
  const used = new Set(program.flatMap(d => d.slots.map(s => s.ex)));
  const same = ids.filter(x => x !== id && EX[x].g === EX[id].g && !missing.includes(x));
  return [...same.filter(x => !used.has(x)), ...same.filter(x => used.has(x))];
}

export function defaultProgram(missing = []) {
  const program = PROGRAM.map(([name, slots], d) => ({
    name, slots: slots.map(([ex, sets, min, max], i) => ({ id: `d${d}s${i}`, ex, sets, min, max })),
  }));
  return applyMissing(program, missing);
}

export function applyMissing(program, missing) {
  const next = JSON.parse(JSON.stringify(program));
  for (const day of next) for (const slot of day.slots) {
    if (!missing.includes(slot.ex)) continue;
    const today = day.slots.map(s => s.ex);
    const alt = alternatives(slot.ex, next, missing).find(x => !today.includes(x));
    if (alt) slot.ex = alt;
  }
  return next;
}
