import type { CapsuleScript } from '@nutri-carolina/video-engine-90s';
import { BEVERAGE_CATALOG } from './physiology.ts';

export type CalloutKind = 'recordar' | 'practica' | 'atencion' | 'profundizar';

export type DiagramId = 'water_20_svg' | 'bhi_bars_svg' | 'urine_confounders_svg';

export interface CourseCallout {
  kind: CalloutKind;
  title: string;
  text: string;
}

export interface CourseLesson {
  id: string;
  number: number;
  title: string;
  readTimeMin: number;
  summary: string;
  paragraphs: string[];
  analogy?: string;
  diagramId?: DiagramId;
  callouts: CourseCallout[];
  deepDiveTitle?: string;
  deepDiveText?: string;
  sources?: string[];
}

export interface EvalOption {
  label: string;
  nextNodeId: string;
  recordInTrail: string;
}

export interface EvalNode {
  id: string;
  stepLabel: string;
  prompt: string;
  isFeedback?: boolean;
  retryNodeId?: string;
  isFinal?: boolean;
  synthesisBullets?: string[];
  options: EvalOption[];
}

export interface CourseProgress {
  visitedLessons: string[];
  evaluationCompleted: boolean;
  lastLessonId: string | null;
}

export interface SearchHit {
  kind: 'leccion' | 'evaluacion' | 'bebida' | 'capsula';
  id: string;
  title: string;
  snippet: string;
  score: number;
}

export function createInitialCourseProgress(): CourseProgress {
  return {
    visitedLessons: [],
    evaluationCompleted: false,
    lastLessonId: null,
  };
}

export const COURSE_LESSONS: CourseLesson[] = [
  {
    id: '01-presentacion',
    number: 1,
    title: 'Presentación: misterios de tu hidratación diaria',
    readTimeMin: 2,
    summary:
      'Antes de contar vasos, entiende cómo funciona tu cuerpo sin culpas ni fórmulas rígidas.',
    paragraphs: [
      'Seguramente escuchaste reglas repetidas en redes sociales: "si tomas café te deshidratas", "tienes que beber 3 litros aunque no tengas sed", o "si no tomas sueros con potasio no absorbes el agua".',
      'En este recorrido corto vamos a desarmar esos mitos paso a paso con explicaciones visuales claras. Cada lección toma dos minutos y primero explica el concepto antes de mirar números en una pantalla.',
    ],
    analogy:
      'Hidratarte bien es como regar una planta viva según el clima y su tierra: no se trata de vaciarle una cubeta a la fuerza a las 10 de la mañana, sino de acompañarla con constancia.',
    callouts: [
      {
        kind: 'recordar',
        title: 'Para recordar',
        text: 'Tu sed, tu clima y tu alimentación cotidiana trabajan juntos; no necesitas báscula ni metas punitivas para hidratarte bien.',
      },
      {
        kind: 'profundizar',
        title: 'Enfoque de @nutriologacarolinaa',
        text: 'Todo el curso sigue el enfoque No Peso-Centrista y educa pensando también en personas que viven con Diabetes o Resistencia a la Insulina.',
      },
    ],
  },
  {
    id: '02-veinte-porciento',
    number: 2,
    title: 'El 20% escondido en tu plato cotidiano',
    readTimeMin: 2,
    summary:
      'Las guías internacionales incluyen el agua de frutas, verduras y caldos: por eso tu meta en bebidas se descuenta.',
    paragraphs: [
      'Cuando lees que una referencia diaria total ronda 2.7 L en mujeres o 3.7 L en hombres (NASEM), mucha gente intenta tomar todo eso en pura botella de agua.',
      'En realidad, cerca del 20% de ese total llega en tu comida habitual: nopales, jitomate, pepino, naranja, sandía, frijoles de la olla y sopas caseras. Al descontar ese ~20%, la guía en bebidas baja a ~2,200–3,000 mL orientativos.',
    ],
    analogy:
      'Es igual que medir un viaje por carretera: no sumas solo la autopista principal, también cuentan los kilómetros que ya recorriste por calles de la ciudad.',
    diagramId: 'water_20_svg',
    callouts: [
      {
        kind: 'recordar',
        title: 'Para recordar',
        text: 'Las guías de esta app ya descuentan el ~20% proveniente de alimentos para no presionarte a beber de más.',
      },
      {
        kind: 'atencion',
        title: 'Atención al ritmo rápido',
        text: 'En reposo, los riñones procesan cómodo alrededor de 0.7–1.0 L por hora. Por eso la app muestra un aviso amable si registras más de 850 mL en 60 minutos.',
      },
    ],
    deepDiveTitle: 'Para profundizar: ¿por qué forzar agua en exceso puede ser riesgoso?',
    deepDiveText:
      'En esfuerzos largos de resistencia, beber líquidos hipotónicos muy por encima de la sed (cuando se combina con retención hormonal de AVP) diluye el sodio en sangre y puede provocar hiponatremia asociada al ejercicio (EAH).',
    sources: [
      'NASEM / IOM Dietary Reference Intakes for Water (descuento ~20% alimentos).',
      'Hew-Butler et al., Frontiers in Medicine (2017) — Consenso sobre EAH.',
    ],
  },
  {
    id: '03-cafe-bhi',
    number: 3,
    title: '¿El café deshidrata? Lo que midió la ciencia (BHI 1:1)',
    readTimeMin: 2,
    summary:
      'En consumo habitual, el café negro y el té suman líquido 1:1 igual que el agua natural.',
    paragraphs: [
      'En 2016, Ronald Maughan y colaboradores midieron el Índice de Hidratación de Bebidas (BHI) comparando cuánta orina retenía el cuerpo en reposo frente al agua natural.',
      '¿El resultado? Nueve bebidas cotidianas —agua con gas, café negro habitual, té caliente, té helado, bebida isotónica y hasta refresco— tuvieron un comportamiento estadísticamente indistinguible del agua (1:1). Solo la leche y el suero de rehidratación oral (SRO) mostraron mayor retención aguda en reposo.',
    ],
    diagramId: 'bhi_bars_svg',
    callouts: [
      {
        kind: 'recordar',
        title: 'Para recordar',
        text: 'Tu café de la mañana sí cuenta 1:1 como líquido; únicamente modera la cafeína cerca de la hora de dormir.',
      },
      {
        kind: 'practica',
        title: 'Practica hoy',
        text: 'Registra tu café o té habitual en la pestaña Hoy y observa cómo suma con normalidad sin restarte puntos.',
      },
    ],
    sources: [
      'Maughan RJ et al., Am J Clin Nutr (2016) — Beverage Hydration Index.',
      'Killer SC et al., PLoS ONE (2014) — Café habitual vs. agua en consumo diario.',
    ],
  },
  {
    id: '04-glucosa-sin-culpa',
    number: 4,
    title: 'Hidratación vs. Glucosa: informar sin culpa',
    readTimeMin: 2,
    summary:
      'Un refresco hidrata en volumen, pero aporta azúcares rápidos: separar ambos ejes ayuda en Diabetes y RI.',
    paragraphs: [
      'Algunas apps castigan un refresco poniéndole "0%" o incluso restando hidratación. Eso es científicamente incorrecto y además genera culpa innecesaria.',
      'En consulta clínica separamos dos preguntas distintas: ¿aporta agua? Sí (1:1). ¿Qué impacto tiene en tu glucosa o energía? Ahí es donde en Diabetes o Resistencia a la Insulina conviene mirar si tiene azúcar añadida y sumar alternativas disfrutables como jamaica sin azúcar o agua mineral.',
    ],
    callouts: [
      {
        kind: 'recordar',
        title: 'Para recordar',
        text: 'El reto de una bebida azucarada es su carga glucémica, no un efecto "deshidratante".',
      },
      {
        kind: 'practica',
        title: 'Practica hoy',
        text: 'Cuando elijas bebidas en la pestaña Hoy, revisa la nota metabólica azul debajo de cada tarjeta: informa sin juzgar.',
      },
    ],
  },
  {
    id: '05-color-orina',
    number: 5,
    title: 'El engaño del color de orina en el baño',
    readTimeMin: 3,
    summary:
      'El agua del inodoro, la luz del baño, las vitaminas y el betabel cambian el tono real — y hay una alerta médica clave.',
    paragraphs: [
      'Mirar el color en la taza del baño no es un examen de laboratorio exacto: el agua del inodoro diluye la muestra y las luces cálidas o pantallas de teléfono alteran los tonos amarillos.',
      'Además, la vitamina B2 (riboflavina del complejo B o prenatales) tiñe la orina de amarillo neón, y el betabel, las moras o fármacos como fenazopiridina cambian el color aunque estés perfectamente hidratado.',
    ],
    diagramId: 'urine_confounders_svg',
    callouts: [
      {
        kind: 'atencion',
        title: 'Bandera roja médica obligatoria',
        text: 'Si notas orina marrón oscuro, color cola o rojiza (sin haber comido betabel ni tomado fármacos pigmentantes, especialmente tras esfuerzo intenso), NO intentes corregirlo tomando más agua de golpe: acude a valoración médica hoy mismo.',
      },
      {
        kind: 'recordar',
        title: 'Para recordar',
        text: 'Amarillo paja suave es orientativo; usa el checklist de confusores en Guías antes de sacar conclusiones.',
      },
    ],
    sources: [
      'Wardenaar FC et al. — Validación de escala en taza de baño.',
      'Guía HPRC / NATA (2017) sobre color urinario y confusores farmacológicos.',
    ],
  },
  {
    id: '06-electrolitos-plato',
    number: 6,
    title: 'Electrolitos reales desde tu comida mexicana',
    readTimeMin: 2,
    summary:
      'El sudor pierde sobre todo agua y sodio; potasio y magnesio se reponen mejor con comida real sin pastillas.',
    paragraphs: [
      'En sudoración normal, las pérdidas de magnesio (0.5–9.7 mg/L) y potasio (78–313 mg/L) son pequeñas frente a lo que aporta una comida cotidiana con frijoles, aguacate, verduras, plátano y semillas.',
      'Por seguridad clínica, esta plataforma jamás dosifica suplementos de potasio ni de magnesio: el exceso de magnesio suplementario (>350 mg/día UL) causa diarrea osmótica, y el potasio en pastillas o sustitutos de sal puede provocar hiperkalemia grave si existe enfermedad renal o se toman medicamentos para la presión (IECA / ahorradores de potasio).',
    ],
    callouts: [
      {
        kind: 'atencion',
        title: 'Precaución renal y cardiovascular',
        text: 'Si vives con enfermedad renal, hipertensión o tomas captopril, enalapril o espironolactona, consulta siempre a tu médica/o antes de usar electrolitos comerciales o suplementos.',
      },
      {
        kind: 'recordar',
        title: 'Para recordar',
        text: 'Para la vida cotidiana y ejercicio ligero basta agua natural y comida real de tu mesa.',
      },
    ],
    sources: [
      'Baker LB / PMC7125257 — Composición real del sudor ecrino.',
      'NIH ODS (UL Magnesio 350 mg suplementario) & National Kidney Foundation.',
    ],
  },
  {
    id: '07-resumen-fuentes',
    number: 7,
    title: 'Resumen en 6 ideas (y dónde seguir si quieres)',
    readTimeMin: 2,
    summary:
      'Si llegaste hasta aquí ya tienes lo esencial para cuidarte con calma. Si quieres practicar, pasa a la Evaluación.',
    paragraphs: [
      '1. Tu comida aporta ~20% de tu agua diaria: las referencias en bebidas ya lo descuentan.',
      '2. Bebe conforme a tu sed y sin atracones (evita pasar de ~850 mL en una sola hora en reposo).',
      '3. Café, té y agua mineral cuentan 1:1; leche y suero oral retienen algo más en reposo.',
      '4. En diabetes o RI mira azúcares añadidos como información útil, nunca como castigo.',
      '5. El color de orina se diluye en la taza y cambia con vitamina B2 o betabel; ante tono marrón/cola acude a valoración médica.',
      '6. Potasio y magnesio vienen seguros desde tu plato mexicano, sin pastillas al azar.',
    ],
    callouts: [
      {
        kind: 'practica',
        title: 'Siguiente paso sugerido',
        text: 'Pon a prueba estas 6 ideas en la Evaluación práctica por escenarios ("Tu camino"). No resta puntos si te equivocas: cada respuesta explica el porqué.',
      },
      {
        kind: 'profundizar',
        title: 'Para profundizar (privacidad y marco México)',
        text: 'Tus datos se cifran localmente con AES-GCM bajo la LFPDPPP de marzo 2025 ante la Secretaría Anticorrupción y Buen Gobierno (SABG), en bienestar general (No SaMD).',
      },
    ],
    sources: [
      'NASEM / EFSA Ingestas Adecuadas de Agua.',
      'Maughan RJ et al. (2016) BHI — American Journal of Clinical Nutrition.',
      'LFPDPPP (DOF 20 marzo 2025) — Autoridad SABG & Derechos ARCO.',
    ],
  },
];

export const EVAL_GRAPH: Record<string, EvalNode> = {
  d1: {
    id: 'd1',
    stepLabel: 'Decisión 1 de 6',
    prompt:
      'Una paciente lee que una mujer adulta requiere ~2.7 L totales de agua al día, pero en la app ve una referencia cercana a ~2,200 mL en bebidas. ¿Por qué ocurre esa diferencia?',
    options: [
      {
        label: 'Porque la app descuenta ~20% del agua que ya viene en frutas, verduras y caldos',
        nextNodeId: 'd2',
        recordInTrail: 'Entendí que ~20% del agua llega en los alimentos (~2,200 mL en bebidas).',
      },
      {
        label: 'Porque la app asume que debe pesarse en báscula cada mañana primero',
        nextNodeId: 'd1_err_scale',
        recordInTrail: 'Pensé que dependía de pesarse en báscula.',
      },
      {
        label: 'Porque en México la gente necesita tomar medio litro menos por regla fija',
        nextNodeId: 'd1_err_fixed',
        recordInTrail: 'Pensé que era un recorte arbitrario fijo.',
      },
    ],
  },
  d1_err_scale: {
    id: 'd1_err_scale',
    stepLabel: 'Decisión 1 · Pista amable',
    isFeedback: true,
    retryNodeId: 'd1',
    prompt:
      'En el enfoque No Peso-Centrista nunca pedimos báscula ni peso corporal en tu día a día. La diferencia entre ~2.7 L totales (NASEM) y ~2,200 mL en bebidas se debe al ~20% de agua que ya aportan tus comidas cotidianas.',
    options: [],
  },
  d1_err_fixed: {
    id: 'd1_err_fixed',
    stepLabel: 'Decisión 1 · Pista amable',
    isFeedback: true,
    retryNodeId: 'd1',
    prompt:
      'No es un recorte arbitrario: las guías NASEM y EFSA calculan agua total sumando bebidas más ~20% de agua contenida en alimentos sólidos y sopas. Descontarlo evita obligar a tomar de más.',
    options: [],
  },

  d2: {
    id: 'd2',
    stepLabel: 'Decisión 2 de 6',
    prompt:
      'En la oficina tomaste una taza de café negro americano (200 mL) por la mañana. ¿Cómo suma en tu hidratación del día?',
    options: [
      {
        label: 'Resta -100 mL porque la cafeína siempre deshidrata',
        nextNodeId: 'd2_err_sub',
        recordInTrail: 'Creí que el café restaba hidratación.',
      },
      {
        label: 'Suma 1:1 (+200 mL) en consumo habitual, cuidando horarios cerca de dormir',
        nextNodeId: 'd3',
        recordInTrail: 'El café habitual suma 1:1 (+200 mL) según el estudio BHI.',
      },
    ],
  },
  d2_err_sub: {
    id: 'd2_err_sub',
    stepLabel: 'Decisión 2 · Ciencia BHI',
    isFeedback: true,
    retryNodeId: 'd2',
    prompt:
      'Según Maughan et al. (2016) y ensayos en consumidores habituales (Killer 2014), el café negro habitual no deshidrata frente al agua: cuenta 1:1 en tu balance de líquidos.',
    options: [],
  },

  d3: {
    id: 'd3',
    stepLabel: 'Decisión 3 de 6',
    prompt:
      'Un paciente que monitorea Resistencia a la Insulina tomó 355 mL de refresco regular en una comida familiar y siente culpa pensando "no me hidrató nada". ¿Cuál es la explicación más honesta?',
    options: [
      {
        label: 'Aporta líquido 1:1, pero conviene considerar sus azúcares añadidos en glucosa sin sentir culpa',
        nextNodeId: 'd4',
        recordInTrail: 'Separé hidratación (1:1) de azúcares añadidos sin culpa.',
      },
      {
        label: 'Vale 0 mL porque el azúcar anula por completo el agua que contiene',
        nextNodeId: 'd3_err_zero',
        recordInTrail: 'Pensé que el refresco valía 0 mL en hidratación.',
      },
    ],
  },
  d3_err_zero: {
    id: 'd3_err_zero',
    stepLabel: 'Decisión 3 · Aclaración metabólica',
    isFeedback: true,
    retryNodeId: 'd3',
    prompt:
      'En el estudio BHI de Maughan (2016), el refresco no tuvo menor retención hídrica que el agua. Lo relevante en Diabetes o RI es su carga de azúcares simples sobre la glucosa, no un mito de "0 mL".',
    options: [],
  },

  d4: {
    id: 'd4',
    stepLabel: 'Decisión 4 de 6',
    prompt:
      'Al ir al baño notas la orina amarillo neón brillante dos horas después de desayunar, pero hoy empezaste un complejo B con vitamina B2. ¿Qué concluyes?',
    options: [
      {
        label: 'Es un confusor típico por riboflavina (B2); no significa automáticamente falta de agua',
        nextNodeId: 'd5',
        recordInTrail: 'Identifiqué la vitamina B2 como confusor del color urinario.',
      },
      {
        label: 'Debo tomar un litro entero de golpe en los próximos 30 minutos para aclararla',
        nextNodeId: 'd4_err_chug',
        recordInTrail: 'Pensé en tomar un litro de golpe para aclarar el color.',
      },
    ],
  },
  d4_err_chug: {
    id: 'd4_err_chug',
    stepLabel: 'Decisión 4 · Pista de seguridad',
    isFeedback: true,
    retryNodeId: 'd4',
    prompt:
      '¡Cuidado doble! Primero, la vitamina B2 tiñe la orina de amarillo intenso aunque estés bien hidratado; segundo, beber más de ~850 mL en menos de una hora supera la comodidad renal en reposo.',
    options: [],
  },

  d5: {
    id: 'd5',
    stepLabel: 'Decisión 5 de 6',
    prompt:
      'Después de un entrenamiento extenuante bajo el sol, una persona observa orina color marrón oscuro ("como refresco de cola") sin haber comido betabel ni tomado fármacos. ¿Qué debe hacer?',
    options: [
      {
        label: 'Tomar 2 litros de agua rápido para "limpiar" el riñón en casa',
        nextNodeId: 'd5_err_water',
        recordInTrail: 'Creí que se resolvía tomando mucha agua en casa.',
      },
      {
        label: 'Es bandera roja médica: no forzar líquidos y acudir a valoración médica hoy mismo',
        nextNodeId: 'd6',
        recordInTrail: 'Activé bandera roja médica ante orina marrón oscuro / color cola.',
      },
    ],
  },
  d5_err_water: {
    id: 'd5_err_water',
    stepLabel: 'Decisión 5 · Alerta clínica clave',
    isFeedback: true,
    retryNodeId: 'd5',
    prompt:
      'Nunca intentes resolver orina marrón oscuro / color cola tras esfuerzo intenso forzando agua: puede ser señal de rabdomiólisis por esfuerzo o alteración renal y requiere valoración médica urgente.',
    options: [],
  },

  d6: {
    id: 'd6',
    stepLabel: 'Decisión 6 de 6',
    prompt:
      'Una persona con hipertensión que toma enalapril (un IECA) pregunta si la app puede calcularle dosis diarias de potasio (K⁺) en pastillas para hidratarse mejor. ¿Qué responde nuestra guía?',
    options: [
      {
        label: 'Nunca se dosifican suplementos de K⁺ ni Mg²⁺; además con IECA existe riesgo de hiperkalemia',
        nextNodeId: 'final',
        recordInTrail: 'Protegí seguridad renal/cardiovascular evitando suplementar K⁺ y Mg²⁺.',
      },
      {
        label: 'Sí, calcularle 1,000 mg diarios de potasio en polvo ayuda a todo el mundo',
        nextNodeId: 'd6_err_k',
        recordInTrail: 'Pensé que cualquiera podía suplementar potasio en polvo.',
      },
    ],
  },
  d6_err_k: {
    id: 'd6_err_k',
    stepLabel: 'Decisión 6 · Seguridad clínica',
    isFeedback: true,
    retryNodeId: 'd6',
    prompt:
      'Riesgo crítico: en personas con enfermedad renal (a veces no diagnosticada) o que toman IECA (enalapril/captopril) o ahorradores de potasio, el potasio oral suplementario puede desencadenar hiperkalemia peligrosa. El potasio cotidiano viene seguro desde la comida.',
    options: [],
  },

  final: {
    id: 'final',
    stepLabel: 'Final del recorrido',
    isFinal: true,
    prompt:
      '¡Completaste las 6 decisiones prácticas! Así se ve la hidratación consciente con @nutriologacarolinaa:',
    synthesisBullets: [
      'Tus referencias en bebidas ya descuentan el ~20% de agua de tus comidas, sin pedir báscula.',
      'El café y té habituales cuentan 1:1; leche y suero oral destacan solo en retención aguda en reposo.',
      'En Diabetes o RI se informa el azúcar añadido con claridad y sin culpa.',
      'Evitas forzar más de ~850 mL/h y escuchas tu sed.',
      'Reconoces confusores de orina (B2, betabel, taza) y la bandera roja médica ante tono marrón/cola.',
      'Cero pastillas de potasio o magnesio al azar: comida mexicana real y cuidado en IECA/riñón.',
    ],
    options: [],
  },
};

export function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function searchAppContent(
  query: string,
  capsules: CapsuleScript[],
): SearchHit[] {
  const clean = normalizeSearchText(query).trim();
  if (clean.length < 2) return [];

  const hits: SearchHit[] = [];

  for (const lesson of COURSE_LESSONS) {
    const titleNorm = normalizeSearchText(lesson.title);
    const bodyText = `${lesson.summary} ${lesson.paragraphs.join(' ')} ${lesson.callouts.map((c) => c.text).join(' ')}`;
    const bodyNorm = normalizeSearchText(bodyText);

    let score = 0;
    if (titleNorm.includes(clean)) score += 10;
    if (bodyNorm.includes(clean)) score += 2;
    if (score > 0) {
      hits.push({
        kind: 'leccion',
        id: lesson.id,
        title: `${lesson.number}. ${lesson.title}`,
        snippet: lesson.summary,
        score,
      });
    }
  }

  for (const bev of BEVERAGE_CATALOG) {
    const titleNorm = normalizeSearchText(bev.label);
    const bodyNorm = normalizeSearchText(
      `${bev.diabetesContextNote} ${bev.caffeineContextNote ?? ''} ${bev.retentionBadge ?? ''}`,
    );
    let score = 0;
    if (titleNorm.includes(clean)) score += 10;
    if (bodyNorm.includes(clean)) score += 2;
    if (score > 0) {
      hits.push({
        kind: 'bebida',
        id: bev.id,
        title: `${bev.label} (Hidratación 1:1)`,
        snippet: bev.diabetesContextNote,
        score,
      });
    }
  }

  for (const cap of capsules) {
    const titleNorm = normalizeSearchText(cap.title);
    const bodyNorm = normalizeSearchText(
      `${cap.category} ${cap.clinicalTag} ${cap.scenes.map((s) => `${s.headline} ${s.subtitle}`).join(' ')}`,
    );
    let score = 0;
    if (titleNorm.includes(clean)) score += 10;
    if (bodyNorm.includes(clean)) score += 2;
    if (score > 0) {
      hits.push({
        kind: 'capsula',
        id: cap.id,
        title: cap.title,
        snippet: `${cap.category} · ${cap.clinicalTag}`,
        score,
      });
    }
  }

  const evalTitle = 'Evaluación práctica por escenarios (Tu camino)';
  const evalBody = Object.values(EVAL_GRAPH)
    .map((n) => n.prompt)
    .join(' ');
  if (
    normalizeSearchText(evalTitle).includes(clean) ||
    normalizeSearchText(evalBody).includes(clean)
  ) {
    hits.push({
      kind: 'evaluacion',
      id: 'evaluacion',
      title: evalTitle,
      snippet: '6 decisiones prácticas con explicación amable sin restar puntos.',
      score: normalizeSearchText(evalTitle).includes(clean) ? 10 : 1,
    });
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, 12);
}
