export type GoalMode = 'na_neutra' | 'na_fem' | 'na_masc' | 'consulta';

export interface BeverageDefinition {
  id: string;
  label: string;
  defaultMl: number;
  hydrationFactor: 1;
  category: 'base' | 'retencion_aguda' | 'cafeina' | 'azucar_contexto';
  retentionBadge?: string;
  diabetesContextNote: string;
  caffeineContextNote?: string;
  accentColor: string;
}

export interface HydrationEvent {
  id: string;
  opId: string;
  timestampUtc: string;
  beverageId: string;
  label: string;
  volumeMl: number;
  hydrationFactor: 1;
  deletedAt: string | null;
  synced: boolean;
}

export interface UrineBand {
  id: 'muy_claro' | 'paja_palido' | 'ambar' | 'marron_cola';
  title: string;
  swatchHex: string;
  urgentMedicalAction: boolean;
  message: string;
}

export interface SweatCalibrationInput {
  preWeightKg: number;
  postWeightKg: number;
  fluidIntakeMl: number;
  urineMl: number;
  durationMin: number;
}

export interface SweatCalibrationResult {
  netLossMl: number;
  rateLPerHour: number;
  guidance: string;
}

export const GOAL_MODE_META: Record<
  GoalMode,
  { label: string; foodDeductionNote: string; baseReferenceMl: number }
> = {
  na_neutra: {
    label: 'Referencia orientativa general (~2,400 mL)',
    foodDeductionNote:
      'Estimación amable descontando ~20% de agua proveniente de frutas, verduras y caldos.',
    baseReferenceMl: 2400,
  },
  na_fem: {
    label: 'Referencia NASEM mujeres (-20% alimentos ≈ 2,200 mL)',
    foodDeductionNote:
      'Parte de 2.7 L totales NASEM y descuenta ~20% de agua contenida en alimentos.',
    baseReferenceMl: 2200,
  },
  na_masc: {
    label: 'Referencia NASEM hombres (-20% alimentos ≈ 3,000 mL)',
    foodDeductionNote:
      'Parte de 3.7 L totales NASEM y descuenta ~20% de agua contenida en alimentos.',
    baseReferenceMl: 3000,
  },
  consulta: {
    label: 'Meta personalizada en consulta con Carolina',
    foodDeductionNote:
      'Referencia ajustada por tu nutrióloga según tu contexto clínico y estilo de vida.',
    baseReferenceMl: 2200,
  },
};

export function calculateReferenceGoalMl(mode: GoalMode, customMl?: number): number {
  if (mode === 'consulta') {
    const val = Number.isFinite(customMl) ? Number(customMl) : 2200;
    return Math.min(4000, Math.max(1200, Math.round(val / 50) * 50));
  }
  return GOAL_MODE_META[mode].baseReferenceMl;
}

/**
 * Catálogo basado en Maughan et al. (AJCN 2016 — BHI):
 * - Factor 1:1 en hidratación para todas las bebidas sin diferencia estadística frente al agua.
 * - Solo Leche y Suero Oral (SRO) muestran etiqueta de mayor retención aguda en estudios en reposo.
 * - Notas informativas neutrales (sin culpa) para acompañamiento en Diabetes y Resistencia a la Insulina.
 */
export const BEVERAGE_CATALOG: BeverageDefinition[] = [
  {
    id: 'agua_natural',
    label: 'Agua natural',
    defaultMl: 250,
    hydrationFactor: 1,
    category: 'base',
    diabetesContextNote: 'Sin azúcares añadidos ni impacto glucémico.',
    accentColor: '#3DA3B5',
  },
  {
    id: 'agua_mineral',
    label: 'Agua mineral',
    defaultMl: 300,
    hydrationFactor: 1,
    category: 'base',
    diabetesContextNote: 'Hidratación 1:1 y cero azúcares; buena alternativa cotidiana.',
    accentColor: '#4BAEC0',
  },
  {
    id: 'te_jamaica',
    label: 'Té / Jamaica natural',
    defaultMl: 250,
    hydrationFactor: 1,
    category: 'base',
    diabetesContextNote: 'Sin azúcar añadida acompaña muy bien en diabetes y RI.',
    caffeineContextNote: 'Si es té negro o verde, aporta cafeína moderada.',
    accentColor: '#9B3653',
  },
  {
    id: 'cafe_negro',
    label: 'Café negro',
    defaultMl: 200,
    hydrationFactor: 1,
    category: 'cafeina',
    diabetesContextNote: 'Hidrata ~1:1 en consumo habitual; sin endulzar no eleva glucosa.',
    caffeineContextNote: 'Considera horarios cercanos al sueño si eres sensible a la cafeína.',
    accentColor: '#6D4C41',
  },
  {
    id: 'leche',
    label: 'Leche',
    defaultMl: 240,
    hydrationFactor: 1,
    category: 'retencion_aguda',
    retentionBadge: 'Mayor retención aguda (reposo)',
    diabetesContextNote: 'Aporta proteína y lactosa (~12 g/taza); útil considerarlo en tu conteo.',
    accentColor: '#C498B8',
  },
  {
    id: 'sro_suero',
    label: 'Suero oral (SRO)',
    defaultMl: 250,
    hydrationFactor: 1,
    category: 'retencion_aguda',
    retentionBadge: 'Mayor retención aguda (reposo)',
    diabetesContextNote: 'Contiene glucosa y sodio en proporción fisiológica; revisa etiqueta en diabetes.',
    accentColor: '#7B9652',
  },
  {
    id: 'isotonica',
    label: 'Bebida deportiva',
    defaultMl: 350,
    hydrationFactor: 1,
    category: 'azucar_contexto',
    diabetesContextNote: 'Hidrata 1:1; suele aportar azúcares simples pensados para esfuerzo largo.',
    accentColor: '#E9A825',
  },
  {
    id: 'jugo_natural',
    label: 'Jugo / Agua de fruta',
    defaultMl: 250,
    hydrationFactor: 1,
    category: 'azucar_contexto',
    diabetesContextNote: 'Aporta líquido 1:1 y azúcares de absorción rápida (ojo en glucosa/RI).',
    accentColor: '#E07A47',
  },
  {
    id: 'refresco_regular',
    label: 'Refresco regular',
    defaultMl: 355,
    hydrationFactor: 1,
    category: 'azucar_contexto',
    diabetesContextNote: 'Hidrata 1:1 en volumen, pero suma azúcares añadidos altos; sin culpa, obsérvalo.',
    caffeineContextNote: 'Variedades cola contienen cafeína.',
    accentColor: '#D4845A',
  },
  {
    id: 'refresco_sin_azucar',
    label: 'Refresco sin azúcar',
    defaultMl: 355,
    hydrationFactor: 1,
    category: 'cafeina',
    diabetesContextNote: 'Hidrata 1:1 sin aporte de glucosa; útil como transición ocasional.',
    caffeineContextNote: 'Algunas presentaciones contienen cafeína.',
    accentColor: '#8B7BA8',
  },
];

export const RENAL_HOURLY_GUARDRAIL_ML = 850;

export function summarizeHydrationDay(
  events: HydrationEvent[],
  nowMs = Date.now(),
): {
  totalFluidMl: number;
  plainWaterMl: number;
  last60MinMl: number;
  hourlyRateWarning: boolean;
  activeEvents: HydrationEvent[];
} {
  const activeEvents = events
    .filter((ev) => ev.deletedAt === null)
    .sort((a, b) => a.timestampUtc.localeCompare(b.timestampUtc));

  let totalFluidMl = 0;
  let plainWaterMl = 0;
  let last60MinMl = 0;
  const windowStart = nowMs - 60 * 60 * 1000;

  for (const ev of activeEvents) {
    const effective = Math.round(ev.volumeMl * ev.hydrationFactor);
    totalFluidMl += effective;
    if (ev.beverageId === 'agua_natural' || ev.beverageId === 'agua_mineral') {
      plainWaterMl += effective;
    }
    const ts = Date.parse(ev.timestampUtc);
    if (Number.isFinite(ts) && ts >= windowStart && ts <= nowMs + 60_000) {
      last60MinMl += effective;
    }
  }

  return {
    totalFluidMl,
    plainWaterMl,
    last60MinMl,
    hourlyRateWarning: last60MinMl > RENAL_HOURLY_GUARDRAIL_ML,
    activeEvents,
  };
}

export const URINE_BANDS: UrineBand[] = [
  {
    id: 'muy_claro',
    title: 'Muy claro / casi transparente',
    swatchHex: '#F3F4DE',
    urgentMedicalAction: false,
    message:
      'Refleja aporte abundante o ingesta reciente rápida. No necesitas forzar más vasos; sigue tu sed.',
  },
  {
    id: 'paja_palido',
    title: 'Amarillo pálido (paja suave)',
    swatchHex: '#EDE08A',
    urgentMedicalAction: false,
    message:
      'Rango orientativo cómodo para la vida cotidiana. Recuerda que el agua del inodoro aclara el tono.',
  },
  {
    id: 'ambar',
    title: 'Ámbar / amarillo concentrado',
    swatchHex: '#D19A2E',
    urgentMedicalAction: false,
    message:
      'Podría sugerir sumar sorbos tranquilos durante las siguientes horas, si no tomaste vitaminas o betabel.',
  },
  {
    id: 'marron_cola',
    title: 'Marrón oscuro / color cola o rojizo',
    swatchHex: '#6E3522',
    urgentMedicalAction: true,
    message:
      'BANDERA ROJA MÉDICA: No intentes resolverlo tomando más agua de golpe. Si no comiste betabel ni tomas fármacos pigmentantes (especialmente tras ejercicio intenso), acude a valoración médica hoy mismo.',
  },
];

export const URINE_CONFOUNDERS: string[] = [
  'Complejo B y vitamina B2 / riboflavina (amarillo neón brillante)',
  'Suplementos prenatales y multivitamínicos',
  'Betabel, moras, ruibarbo o exceso de zanahoria / carotenos',
  'Medicamentos como fenazopiridina, rifampicina o nitrofurantoína',
  'Dilución en el agua de la taza del baño y luz artificial o brillo de pantalla',
];

export const ELECTROLYTE_EDUCATION = {
  allowSupplementalKOrMg: false as const,
  headline: 'Electrolitos desde tu comida real (sin pastillas al azar)',
  summary:
    'En actividad diaria normal, el potasio (K⁺) y el magnesio (Mg²⁺) perdidos en sudor son mínimos y se cubren con alimentación cotidiana. Esta app nunca calcula ni dosifica suplementos de potasio o magnesio.',
  foodSources: [
    'Aguacate y verduras de hoja verde (espinaca, quelites, nopales)',
    'Frijoles de la olla, lentejas y garbanzos',
    'Plátano, naranja, papaya y jitomate',
    'Pepitas, cacahuate natural o almendras',
    'Agua natural con limón y alimentos salados normales si hubo calor intenso',
  ],
  renalMedicationWarning:
    'Precaución clínica importante: si vives con enfermedad renal crónica, hipertensión o tomas inhibidores de la ECA / IECA (captopril, enalapril) o diuréticos ahorradores de potasio (espironolactona, triamtereno, amilorida), evita por completo suplementos de potasio o sustitutos de sal sin indicación médica presencial.',
};

export function calculateOptionalSweatRate(
  input: SweatCalibrationInput,
): SweatCalibrationResult {
  const { preWeightKg, postWeightKg, fluidIntakeMl, urineMl, durationMin } = input;
  if (
    !Number.isFinite(preWeightKg) ||
    !Number.isFinite(postWeightKg) ||
    preWeightKg < 25 ||
    postWeightKg < 25 ||
    !Number.isFinite(durationMin) ||
    durationMin <= 0
  ) {
    throw new RangeError('Ingresa mediciones válidas y duración mayor a cero.');
  }
  const safeIntake = Math.max(0, Number(fluidIntakeMl) || 0);
  const safeUrine = Math.max(0, Number(urineMl) || 0);
  const deltaG = (preWeightKg - postWeightKg) * 1000;
  const netLossMl = Math.round(deltaG + safeIntake - safeUrine);
  const hours = durationMin / 60;
  const rateLPerHour = Number((netLossMl / 1000 / hours).toFixed(2));

  let guidance =
    'Referencia personal orientativa (1 g ≈ 1 mL). Repite en 2–3 sesiones similares para ver tu rango habitual y bebe siempre conforme a tu sed.';
  if (netLossMl < 0) {
    guidance =
      'Terminaste con más líquido que al inicio. En próximas sesiones modera la ingesta durante el esfuerzo y prioriza beber conforme a tu sed para evitar sobrehidratación.';
  } else if (rateLPerHour > 1.8) {
    guidance =
      'Tasa de sudoración alta en esta sesión: evita intentar reponer 100% de golpe; distribuye sorbos después de entrenar y revísalo en consulta deportiva si entrenas largo en calor.';
  }

  return { netLossMl, rateLPerHour, guidance };
}
