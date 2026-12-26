// Ejercicios. how = agarre, accesorio y posición; tip = técnica; g = patrón (para sustitutos), m = músculo principal, s = secundarios (cuentan media serie),
// inc = salto de peso en kg, per = cómo se anota el peso, bw = 0 kg significa solo peso corporal.
export const MUSCLES = {
  pecho: 'Pecho', espalda: 'Espalda', lateral: 'Hombro', posterior: 'Hombro posterior',
  cuadriceps: 'Cuádriceps', femoral: 'Femoral', gluteo: 'Glúteo', pantorrilla: 'Pantorrilla',
  biceps: 'Bíceps', triceps: 'Tríceps', abdomen: 'Abdomen',
};

const T = 'total', H = 'por mancuerna';
const e = (name, how, g, m, s, inc, per, tip, bw = false) => ({ name, how, g, m, s, inc, per, tip, bw });

export const EX = {
  pressIncMan: e('Press inclinado con mancuernas, agarre prono', 'Banco a 30°. Palmas hacia los pies.', 'pressInc', 'pecho', ['triceps', 'lateral'], 2, H, 'Codos a unos 45° del torso. Baja hasta sentir estirado el pecho.'),
  pressIncSmith: e('Press inclinado en máquina Smith, agarre prono medio', 'Banco a 30°. Palmas hacia los pies, manos un poco más abiertas que los hombros. La Smith también se llama multipower.', 'pressInc', 'pecho', ['triceps', 'lateral'], 2.5, T, 'La barra baja a la parte alta del pecho.'),
  pressIncMaq: e('Press inclinado sentado en máquina, agarre prono', 'Manijas horizontales a la altura de la parte alta del pecho, palmas al frente.', 'pressInc', 'pecho', ['triceps', 'lateral'], 2.5, T, 'Hombros atrás y abajo durante toda la serie.'),

  pressMaq: e('Press de pecho sentado en máquina, agarre prono', 'Manijas horizontales a media altura del pecho, palmas al frente.', 'press', 'pecho', ['triceps', 'lateral'], 2.5, T, 'Espalda pegada al respaldo. Controla el regreso.'),
  banca: e('Press de banca plano con barra, agarre prono medio', 'Banco plano. Palmas hacia los pies, manos un poco más abiertas que los hombros.', 'press', 'pecho', ['triceps', 'lateral'], 2.5, T, 'La barra baja a la mitad del pecho. Usa topes de seguridad o pide ayuda.'),
  pressMan: e('Press plano con mancuernas, agarre prono', 'Banco plano. Palmas hacia los pies.', 'press', 'pecho', ['triceps', 'lateral'], 2, H, 'Baja las mancuernas a los lados del pecho.'),
  pressSmith: e('Press plano en máquina Smith, agarre prono medio', 'Banco plano. Palmas hacia los pies, manos un poco más abiertas que los hombros. La Smith también se llama multipower.', 'press', 'pecho', ['triceps', 'lateral'], 2.5, T, 'La barra baja a la mitad del pecho.'),
  fondos: e('Fondos en paralelas para pecho, agarre neutro', 'Barras paralelas, palmas hacia tu cuerpo y torso inclinado al frente.', 'press', 'pecho', ['triceps'], 2.5, T, 'Baja hasta sentir estirado el pecho. 0 es solo tu cuerpo.', true),

  apertPolea: e('Aperturas de pie en poleas, a la altura del pecho', 'Una manija individual en cada mano, palmas frente a frente y un pie adelante.', 'apertura', 'pecho', [], 2.5, T, 'Codos un poco doblados y fijos. Abre hasta estirar.'),
  peck: e('Aperturas sentado en máquina pec deck', 'También se llama contractora o mariposa. Manijas a la altura del pecho, palmas hacia adentro.', 'apertura', 'pecho', [], 2.5, T, 'Abre hasta estirar sin dolor en el hombro.'),
  apertMan: e('Aperturas con mancuernas en banco plano, agarre neutro', 'Boca arriba, palmas frente a frente.', 'apertura', 'pecho', [], 2, H, 'Baja lento, con codos un poco doblados.'),

  remoPecho: e('Remo en máquina con pecho apoyado, agarre neutro', 'Pecho contra el cojín. Manijas verticales, palmas frente a frente.', 'remo', 'espalda', ['biceps', 'posterior'], 2.5, T, 'Lleva los codos atrás, cerca del torso, sin despegar el pecho.'),
  remoPolea: e('Remo sentado en polea baja, agarre neutro cerrado', 'Accesorio en V (triángulo), palmas frente a frente.', 'remo', 'espalda', ['biceps', 'posterior'], 2.5, T, 'Deja que la espalda se estire al frente y jala hacia el abdomen, sin balancearte.'),
  remoMan: e('Remo a una mano con mancuerna, agarre neutro', 'Apoya en el banco la mano y la rodilla del lado que descansa. Palma hacia tu cuerpo.', 'remo', 'espalda', ['biceps', 'posterior'], 2, H, 'Lleva el codo hacia la cadera. Repite con el otro brazo.'),
  remoBarra: e('Remo inclinado con barra, agarre prono medio', 'De pie, torso inclinado. Palmas hacia tus piernas, manos un poco más abiertas que los hombros.', 'remo', 'espalda', ['biceps', 'posterior'], 2.5, T, 'Espalda recta todo el tiempo. Jala hacia el abdomen.'),

  jalon: e('Jalón al pecho en polea alta, agarre prono abierto', 'Barra larga, palmas al frente, manos un poco más abiertas que los hombros.', 'jalon', 'espalda', ['biceps'], 2.5, T, 'Estira arriba y baja la barra a la parte alta del pecho.'),
  dominada: e('Dominadas, agarre prono abierto', 'Palmas al frente, manos un poco más abiertas que los hombros.', 'jalon', 'espalda', ['biceps'], 2.5, T, 'Sube hasta pasar la barbilla. Anota solo el peso extra: 0 es solo tu cuerpo.', true),
  jalonNeutro: e('Jalón al pecho en polea alta, agarre neutro cerrado', 'Accesorio en V (triángulo), palmas frente a frente.', 'jalon', 'espalda', ['biceps'], 2.5, T, 'Lleva los codos hacia las costillas.'),
  jalonUni: e('Jalón a una mano en polea alta, agarre neutro', 'Una manija individual, palma hacia adentro.', 'jalon', 'espalda', ['biceps'], 2.5, T, 'Lleva el codo hacia la cadera. Mismo peso y repeticiones con cada brazo.'),

  latPolea: e('Elevación lateral a una mano en polea baja', 'Una manija individual. Tómala con la mano más lejana a la polea; el cable pasa frente a tu cuerpo.', 'lateral', 'lateral', [], 1.25, T, 'Sube hasta la altura del hombro. Mismo peso con cada brazo.'),
  latMan: e('Elevación lateral de pie con mancuernas, agarre neutro', 'Una en cada mano, palmas hacia tus muslos al empezar.', 'lateral', 'lateral', [], 1, H, 'Sube hacia los lados hasta la altura del hombro, sin impulso.'),
  latMaq: e('Elevación lateral sentado en máquina', 'Los cojines van en la parte externa de los brazos, cerca del codo.', 'lateral', 'lateral', [], 2.5, T, 'Empuja con los codos, no con las manos.'),

  hombroMan: e('Press de hombro sentado con mancuernas, agarre prono', 'Respaldo casi vertical. Palmas al frente.', 'hombro', 'lateral', ['triceps'], 2, H, 'Baja hasta la altura de las orejas.'),
  hombroMaq: e('Press de hombro sentado en máquina, agarre prono', 'Manijas horizontales a la altura de los hombros, palmas al frente.', 'hombro', 'lateral', ['triceps'], 2.5, T, 'Espalda pegada al respaldo.'),
  militar: e('Press militar de pie con barra, agarre prono medio', 'Barra al frente, sobre las clavículas. Palmas al frente, manos apenas por fuera de los hombros.', 'hombro', 'lateral', ['triceps'], 2.5, T, 'Aprieta abdomen y glúteos para no arquearte.'),

  postMaq: e('Aperturas inversas en máquina pec deck, hombro posterior', 'Siéntate de cara al respaldo. Manijas a la altura de los hombros, palmas frente a frente.', 'posterior', 'posterior', [], 2.5, T, 'Abre los brazos sin juntar de golpe los omóplatos.'),
  postPolea: e('Aperturas inversas en poleas cruzadas, hombro posterior', 'Poleas a la altura de los hombros, sin manijas. Toma cada cable con la mano contraria.', 'posterior', 'posterior', [], 1.25, T, 'Abre los brazos hasta quedar en línea con los hombros.'),
  postMan: e('Pájaros con mancuernas en banco inclinado, agarre neutro', 'Boca abajo en el banco a 30°, palmas frente a frente.', 'posterior', 'posterior', [], 1, H, 'Abre hacia los lados con codos un poco doblados.'),

  tricCabeza: e('Extensión de tríceps sobre la cabeza en polea, con cuerda', 'De espaldas a la polea, colocada a la altura de la cintura. Agarre neutro: palmas frente a frente.', 'triceps', 'triceps', [], 2.5, T, 'Codos quietos. Estira bien detrás de la cabeza.'),
  tricMan: e('Extensión de tríceps sobre la cabeza con una mancuerna, a dos manos', 'Sentado con respaldo. Sostén el extremo de la mancuerna con ambas palmas hacia arriba.', 'triceps', 'triceps', [], 2, H, 'Baja detrás de la cabeza con control.'),
  frances: e('Press francés acostado con barra Z, agarre prono cerrado', 'Banco plano. Manos en las curvas internas de la barra, palmas hacia los pies.', 'triceps', 'triceps', [], 2.5, T, 'Baja la barra un poco detrás de la cabeza.'),
  tricJalon: e('Extensión de tríceps en polea alta, con cuerda', 'De pie frente a la polea. Agarre neutro: palmas frente a frente.', 'triceps', 'triceps', [], 2.5, T, 'Codos pegados al cuerpo. Estira por completo abajo.'),

  curlInc: e('Curl de bíceps en banco inclinado con mancuernas, agarre supino', 'Banco a 60°. Palmas al frente todo el movimiento.', 'curl', 'biceps', [], 1, H, 'Brazos colgando detrás del cuerpo, sin mover los codos.'),
  curlPolea: e('Curl de bíceps a una mano en polea baja, agarre supino', 'De espaldas a la polea, con una manija individual y la palma al frente.', 'curl', 'biceps', [], 2.5, T, 'Da un paso al frente y deja el brazo atrás. Mismo peso con cada brazo.'),
  curlZ: e('Curl de bíceps de pie con barra Z, agarre supino', 'Manos en las curvas externas de la barra, palmas hacia arriba.', 'curl', 'biceps', [], 2.5, T, 'Sin balancear el torso.'),
  predicador: e('Curl predicador en máquina, agarre supino', 'Brazos apoyados en el cojín, axilas en el borde y palmas hacia arriba.', 'curl', 'biceps', [], 2.5, T, 'Baja casi hasta estirar el codo.'),

  martillo: e('Curl martillo de pie con mancuernas, agarre neutro', 'Una en cada mano, palmas frente a frente todo el movimiento.', 'martillo', 'biceps', [], 1, H, 'Codos quietos, sin balancearte.'),
  martilloCuerda: e('Curl martillo en polea baja con cuerda, agarre neutro', 'De pie frente a la polea, palmas frente a frente.', 'martillo', 'biceps', [], 2.5, T, 'Codos quietos, pegados al cuerpo.'),
  curlInverso: e('Curl inverso de pie con barra Z, agarre prono', 'Palmas hacia abajo, manos al ancho de los hombros.', 'martillo', 'biceps', [], 2.5, T, 'Muñecas rectas y codos quietos.'),

  hack: e('Sentadilla en máquina hack', 'Espalda y hombros contra los cojines. Pies al ancho de los hombros, a media plataforma.', 'sentadilla', 'cuadriceps', ['gluteo'], 5, T, 'Baja tan profundo como puedas sin despegar la cadera.'),
  prensa: e('Prensa de pierna inclinada a 45°', 'Pies al ancho de los hombros, a media plataforma.', 'sentadilla', 'cuadriceps', ['gluteo'], 5, T, 'Baja sin que la cadera se despegue del asiento. No bloquees las rodillas.'),
  sentadilla: e('Sentadilla trasera con barra libre', 'Barra sobre los trapecios, no sobre el cuello. Pies al ancho de los hombros.', 'sentadilla', 'cuadriceps', ['gluteo'], 2.5, T, 'Espalda firme. Usa topes de seguridad.'),
  sentSmith: e('Sentadilla trasera en máquina Smith', 'Barra sobre los trapecios. Pies al ancho de los hombros, un poco adelante de la barra. La Smith también se llama multipower.', 'sentadilla', 'cuadriceps', ['gluteo'], 2.5, T, 'Baja con control y deja listos los topes.'),

  bulgara: e('Sentadilla búlgara con dos mancuernas', 'Una en cada mano, palmas hacia tu cuerpo. Empeine del pie de atrás sobre un banco.', 'unilateral', 'cuadriceps', ['gluteo'], 2, H, 'Mismas repeticiones con cada pierna.'),
  zancada: e('Zancadas hacia atrás con dos mancuernas', 'Una en cada mano, palmas hacia tu cuerpo. Pies al ancho de la cadera.', 'unilateral', 'cuadriceps', ['gluteo'], 2, H, 'Da el paso atrás y empuja con la pierna de adelante. Mismas repeticiones con cada una.'),
  escalon: e('Subida al cajón con dos mancuernas', 'Una en cada mano, palmas hacia tu cuerpo. Cajón a la altura de la rodilla o un poco menos.', 'unilateral', 'cuadriceps', ['gluteo'], 2, H, 'Empuja con la pierna de arriba. Mismas repeticiones con cada una.'),

  rumano: e('Peso muerto rumano con barra, agarre prono', 'Palmas hacia tus muslos, manos apenas por fuera de las piernas. Pies al ancho de la cadera.', 'bisagra', 'femoral', ['gluteo'], 2.5, T, 'Cadera atrás, espalda recta y barra cerca de las piernas.'),
  rumanoMan: e('Peso muerto rumano con dos mancuernas, agarre prono', 'Mancuernas frente a los muslos, palmas hacia ti. Pies al ancho de la cadera.', 'bisagra', 'femoral', ['gluteo'], 2, H, 'Cadera atrás hasta sentir estirado el femoral.'),
  hiperext: e('Hiperextensión en banco a 45°', 'Cojín justo debajo de la cadera. Brazos cruzados o un disco contra el pecho.', 'bisagra', 'femoral', ['gluteo'], 2.5, T, 'Dobla desde la cadera, con espalda recta. 0 es solo tu cuerpo.', true),

  extension: e('Extensión de pierna sentado en máquina, con ambas piernas', 'Rodillas alineadas con el eje de la máquina y rodillo sobre los tobillos.', 'extension', 'cuadriceps', [], 2.5, T, 'Pausa breve arriba y baja lento.'),
  extensionUni: e('Extensión de pierna sentado en máquina, a una pierna', 'Rodilla alineada con el eje de la máquina y rodillo sobre el tobillo.', 'extension', 'cuadriceps', [], 2.5, T, 'Mismo peso y repeticiones con cada pierna.'),
  sissy: e('Sentadilla sissy con apoyo', 'Talones levantados y una mano en un soporte. Si usas disco, sostenlo contra el pecho.', 'extension', 'cuadriceps', [], 2.5, T, 'Rodillas al frente y cuerpo recto. Evítala si te molesta la rodilla. 0 es solo tu cuerpo.', true),

  femSentado: e('Curl femoral sentado en máquina', 'Rodillas alineadas con el eje, rodillo detrás de los tobillos y cojín firme sobre los muslos.', 'femoral', 'femoral', [], 2.5, T, 'Dobla por completo y regresa lento.'),
  femAcostado: e('Curl femoral acostado boca abajo en máquina', 'Rodillas apenas fuera del banco y rodillo justo arriba de los talones.', 'femoral', 'femoral', [], 2.5, T, 'Cadera pegada al banco.'),
  femPie: e('Curl femoral de pie en máquina, a una pierna', 'Rodilla alineada con el eje y rodillo justo arriba del talón.', 'femoral', 'femoral', [], 2.5, T, 'Mismo peso y repeticiones con cada pierna.'),
  femDesliz: e('Curl femoral deslizante en el suelo', 'Boca arriba, talones sobre discos deslizantes o una toalla.', 'femoral', 'femoral', ['gluteo'], 2.5, T, 'Mantén la cadera arriba. 0 es solo tu cuerpo.', true),

  pantPie: e('Elevación de pantorrilla de pie en máquina', 'Hombros bajo los cojines. Punta de los pies en el escalón, al ancho de la cadera.', 'pantorrilla', 'pantorrilla', [], 5, T, 'Rodilla estirada. Pausa abajo, en el estiramiento.'),
  pantPrensa: e('Elevación de pantorrilla en prensa a 45°', 'Solo la punta de los pies en el borde inferior de la plataforma. Deja puestos los seguros.', 'pantorrilla', 'pantorrilla', [], 5, T, 'Rodillas casi rectas. Baja todo el talón.'),
  pantSmith: e('Elevación de pantorrilla de pie en máquina Smith', 'Barra sobre los trapecios. Punta de los pies sobre un disco o escalón. La Smith también se llama multipower.', 'pantorrilla', 'pantorrilla', [], 5, T, 'Rodilla estirada. Pausa abajo.'),
  pantMan: e('Elevación de pantorrilla a una pierna con mancuerna', 'De pie en un escalón. Mancuerna del lado que trabaja y la otra mano en un apoyo.', 'pantorrilla', 'pantorrilla', [], 2, H, 'Baja todo el talón. Mismas repeticiones con cada pierna.'),

  hip: e('Hip thrust con barra y espalda en banco', 'Borde del banco bajo los omóplatos. Barra con almohadilla sobre la cadera, pies al ancho de la cadera.', 'hip', 'gluteo', ['femoral'], 5, T, 'Barbilla abajo. Termina con el torso horizontal.'),
  hipMaq: e('Hip thrust en máquina', 'Espalda en el respaldo, cojín o cinturón sobre la cadera y pies al ancho de la cadera.', 'hip', 'gluteo', ['femoral'], 5, T, 'Aprieta el glúteo arriba sin arquear la espalda.'),
  hipSmith: e('Hip thrust en máquina Smith y espalda en banco', 'Borde del banco bajo los omóplatos. Barra con almohadilla sobre la cadera. La Smith también se llama multipower.', 'hip', 'gluteo', ['femoral'], 5, T, 'Barbilla abajo. Termina con el torso horizontal.'),

  absPolea: e('Abdomen de rodillas en polea alta, con cuerda', 'De cara a la polea. Cuerda a los lados de la cabeza, palmas frente a frente.', 'abdomen', 'abdomen', [], 2.5, T, 'Enrolla la espalda, no solo la cadera.'),
  absMaq: e('Abdomen sentado en máquina', 'Espalda en el respaldo y manos en las manijas, o cojín contra el pecho según la máquina.', 'abdomen', 'abdomen', [], 2.5, T, 'Acerca las costillas a la cadera.'),
  absColgado: e('Elevación de piernas colgado, agarre prono', 'Colgado de una barra, palmas al frente, manos al ancho de los hombros.', 'abdomen', 'abdomen', [], 1, T, 'Sube la cadera al final. 0 es solo tu cuerpo.', true),
};

const PROGRAM = [
  ['Torso', [['pressIncMan', 3, 6, 10], ['remoPecho', 3, 8, 12], ['pressMaq', 2, 8, 12], ['jalon', 3, 8, 12], ['latPolea', 3, 12, 20]]],
  ['Pierna', [['hack', 3, 6, 10], ['hipMaq', 3, 8, 12], ['extension', 3, 10, 15], ['femSentado', 3, 10, 15], ['pantPie', 3, 10, 15]]],
  ['Empuje', [['pressMaq', 3, 8, 12], ['hombroMan', 3, 8, 12], ['apertPolea', 3, 10, 15], ['latPolea', 3, 12, 20], ['tricCabeza', 3, 10, 15]]],
  ['Jalón', [['dominada', 3, 6, 10], ['remoPolea', 3, 8, 12], ['postMaq', 3, 12, 20], ['curlInc', 3, 8, 12], ['martillo', 2, 10, 15]]],
  ['Glúteo y pierna', [['hipMaq', 3, 8, 12], ['bulgara', 3, 8, 12], ['femAcostado', 3, 10, 15], ['pantPrensa', 3, 10, 15], ['absPolea', 3, 10, 15]]],
];

const ids = Object.keys(EX);

// Sustitutos del mismo patrón: primero los que no están ya en la rutina.
// Descanso recomendado en segundos según cuánto cansa el patrón; el resto usa 90.
const REST = { sentadilla: 150, bisagra: 150, unilateral: 150, press: 120, pressInc: 120, hombro: 120, remo: 120, jalon: 120, hip: 120 };
export const restFor = ex => REST[EX[ex].g] ?? 90;

export function alternatives(id, program = [], missing = []) {
  const used = new Set(program.flatMap(d => d.slots.map(s => s.ex)));
  const fits = (g, x) => EX[x].g === g || (g === 'bisagra' && EX[x].g === 'hip'); // el hip thrust trabaja la cadera sin cargar la espalda
  const same = ids.filter(x => x !== id && fits(EX[id].g, x) && !missing.includes(x));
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
