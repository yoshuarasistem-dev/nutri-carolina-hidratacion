export type SmaeSubgroupId =
  | 'verdura'
  | 'fruta'
  | 'cereal'
  | 'leguminosa'
  | 'aoaMB'
  | 'aoaB'
  | 'aoaM'
  | 'lecheD'
  | 'aceiteSP'
  | 'aceiteCP';

export type SmaeCategoryId =
  | 'verdura'
  | 'aoa'
  | 'leguminosa'
  | 'cereal'
  | 'leche'
  | 'aceite'
  | 'fruta';

export type SmaeZoneId = 'verdura' | 'proteina' | 'carbo' | 'grasa' | 'leche' | 'fruta';

export type PlateModeId = 'libre' | 'glucosa' | 'corazon' | 'vegetariano' | 'economico';

export interface SmaeSubgroup {
  label: string;
  kcal: number;
  prot: number;
  fat: number;
  hc: number;
}

export const SMAE_SUBGROUPS: Record<SmaeSubgroupId, SmaeSubgroup> = {
  verdura: { label: 'Verduras', kcal: 25, prot: 2, fat: 0, hc: 4 },
  fruta: { label: 'Frutas', kcal: 60, prot: 0, fat: 0, hc: 15 },
  cereal: { label: 'Cereales sin grasa', kcal: 70, prot: 2, fat: 0, hc: 15 },
  leguminosa: { label: 'Leguminosas', kcal: 120, prot: 8, fat: 1, hc: 20 },
  aoaMB: { label: 'AOA muy bajo en grasa', kcal: 40, prot: 7, fat: 1, hc: 0 },
  aoaB: { label: 'AOA bajo en grasa', kcal: 55, prot: 7, fat: 3, hc: 0 },
  aoaM: { label: 'AOA moderado en grasa', kcal: 75, prot: 7, fat: 5, hc: 0 },
  lecheD: { label: 'Leche descremada', kcal: 95, prot: 9, fat: 2, hc: 12 },
  aceiteSP: { label: 'Aceites sin proteína', kcal: 45, prot: 0, fat: 5, hc: 0 },
  aceiteCP: { label: 'Aceites con proteína', kcal: 70, prot: 3, fat: 5, hc: 3 },
};

export interface SmaeCategoryMeta {
  id: SmaeCategoryId;
  name: string;
  desc: string;
  needLabel: string;
  accentHex: string;
  sampleKey: string;
}

export const SMAE_CATEGORIES: SmaeCategoryMeta[] = [
  {
    id: 'verdura',
    name: 'Verduras',
    sampleKey: 'brocoli',
    accentHex: '#3E8F4C',
    needLabel: 'Elige al menos 2',
    desc: 'La mitad de tu plato, en la parte de arriba. El SMAE recomienda al menos 3 porciones al día, de diferentes colores. Regla 5ª ed.: cocidas ½ taza y crudas 1 taza.',
  },
  {
    id: 'aoa',
    name: 'Alimentos de origen animal',
    sampleKey: 'pollo',
    accentHex: '#C24968',
    needLabel: 'Proteína: elige al menos 1',
    desc: 'La principal fuente de proteína: cada equivalente aporta en promedio 7 g. Ordenados por aporte de grasa (40, 55 y 75 kcal por equivalente).',
  },
  {
    id: 'leguminosa',
    name: 'Leguminosas',
    sampleKey: 'frijoles',
    accentHex: '#C24968',
    needLabel: 'También cuentan como proteína',
    desc: 'Ricas en proteína vegetal, fibra, vitaminas y minerales: promueven saciedad y energía estable. 1 equivalente = ½ taza cocida (8 g de proteína).',
  },
  {
    id: 'cereal',
    name: 'Cereales y tubérculos',
    sampleKey: 'quinoa',
    accentHex: '#C07F24',
    needLabel: 'Elige al menos 1',
    desc: 'Aportan carbohidratos de energía cotidiana (sin grasa: 70 kcal y 15 g de carbohidratos por equivalente). Preferir maíz, avena e integrales por su fibra.',
  },
  {
    id: 'leche',
    name: 'Leche y derivados',
    sampleKey: 'yogur',
    accentHex: '#4E82A8',
    needLabel: 'Opcional · vaso aparte',
    desc: 'Fuente de calcio y proteína; el SMAE sugiere hasta 2 porciones al día según preferencia (95 kcal por equivalente en versión descremada).',
  },
  {
    id: 'aceite',
    name: 'Aceites y grasas',
    sampleKey: 'aguacate',
    accentHex: '#7A9A3E',
    needLabel: 'Elige al menos 1',
    desc: 'Van al centro del plato o como aderezo (45 kcal sin proteína; 70 kcal nueces y semillas con proteína). Preferir grasas vegetales como oliva, aguacate y chía.',
  },
  {
    id: 'fruta',
    name: 'Frutas · el postre (opcional)',
    sampleKey: 'fresas',
    accentHex: '#D95F87',
    needLabel: 'Opcional · va de postre',
    desc: 'La fruta entera cierra muy bien la comida (60 kcal y 15 g de carbohidratos por equivalente) y, cuando tiene vitamina C, potencia la absorción de hierro.',
  },
];

export interface SmaeZoneMeta {
  id: SmaeZoneId;
  label: string;
  shortLabel: string;
  need: number;
  color: string;
}

export const SMAE_ZONES: SmaeZoneMeta[] = [
  { id: 'verdura', label: 'Verduras', shortLabel: 'las verduras', need: 2, color: '#3E8F4C' },
  { id: 'proteina', label: 'Proteína (AOA y leguminosas)', shortLabel: 'la proteína', need: 1, color: '#C24968' },
  { id: 'carbo', label: 'Cereales y tubérculos', shortLabel: 'los cereales', need: 1, color: '#C07F24' },
  { id: 'grasa', label: 'Aceites y grasas', shortLabel: 'la grasa saludable', need: 1, color: '#7A9A3E' },
  { id: 'leche', label: 'Leche y derivados', shortLabel: 'la leche y derivados', need: 0, color: '#4E82A8' },
  { id: 'fruta', label: 'Fruta (postre)', shortLabel: 'el postre de fruta', need: 0, color: '#D95F87' },
];

export type FoodTag =
  | 'omega3'
  | 'verde'
  | 'legumbre'
  | 'carne'
  | 'economico'
  | 'mexicano'
  | 'integral'
  | 'hierro'
  | 'vitc';

export interface SmaeFoodItem {
  id: number;
  name: string;
  imgKey: string;
  category: SmaeCategoryId;
  subgroup: SmaeSubgroupId;
  zone: SmaeZoneId;
  portion: string;
  tags: FoodTag[];
  badgeTag?: string;
  plusNote?: string;
  dishLabel: string;
  kcal: number;
  prot: number;
  fat: number;
  hc: number;
}

const PLUS_NOTES: Record<string, string> = {
  espinacas: 'Hoja verde · rica en vitamina A, K y hierro',
  lechuga: 'Hoja verde · ligera y muy hidratante',
  acelga: 'Hoja verde · rica en vitamina K y magnesio en el alimento',
  brocoli: 'Rico en vitamina C y fibra',
  zanahoria: 'Rica en vitamina A (betacaroteno)',
  betabel: 'Rico en folato y potasio dietético',
  esparragos: 'Ricos en folato y vitamina K',
  jicama: 'Rica en vitamina C y fibra, súper fresca',
  berenjena: 'Fibra y antioxidantes (nasunina)',
  cebolla: 'Aporta quercetina, un antioxidante',
  apio: 'Muy hidratante y ligero',
  pimiento: 'De los más ricos en vitamina C',
  nopales: 'Su fibra ayuda a cuidar la glucosa',
  ejotes: 'Ricos en vitamina K y fibra',
  jitomate: 'Licopeno para tu corazón',
  guayaba: '¡Más vitamina C que la naranja!',
  melon: 'Rico en vitaminas A y C, muy hidratante',
  toronja: 'Rica en vitamina C y licopeno',
  pina: 'Vitamina C y bromelina, que ayuda a digerir',
  mandarina: 'Vitamina C y fibra en cada gajo',
  kiwi: 'Riquísimo en vitamina C',
  naranja: 'Vitamina C y fibra en sus gajos',
  fresas: 'Vitamina C y antioxidantes',
  papaya: 'Vitaminas A y C, y ayuda a la digestión',
  uvas: 'Antioxidantes (resveratrol) en su cáscara',
  sandia: 'Licopeno y mucha agua para hidratarte',
  pistaches: 'Ricos en vitamina B6 y fibra',
  'aceite-aguacate': 'Omega-9, aguanta bien el calor al cocinar',
};

const DISH_LABELS: Record<string, string> = {
  pollo: 'Pechuga de pollo',
  salmon: 'Salmón a la plancha',
  sardinas: 'Sardinas en tomate',
  huevos: 'Huevo cocido',
  atun: 'Atún en agua',
  camarones: 'Camarones cocidos',
  carne: 'Bistec de res a la plancha',
  lentejas: 'Lentejas guisadas',
  frijoles: 'Frijoles de la olla',
  garbanzos: 'Garbanzos guisados',
  yogur: 'Yogur natural',
  panela: 'Queso panela asado',
  pescado: 'Pescado blanco a la plancha',
  pavo: 'Pechuga de pavo',
  requeson: 'Requesón fresco',
  quinoa: 'quinoa',
  'arroz-integral': 'arroz integral',
  'arroz-blanco': 'arroz blanco',
  avena: 'avena',
  'tortilla-maiz': 'tortillas de maíz',
  'pan-integral': 'pan integral',
  'pasta-integral': 'pasta integral',
  pasta: 'pasta',
  camote: 'camote al horno',
  papa: 'papa cocida',
  elote: 'elote cocido',
  tostadas: 'tostadas horneadas',
  salmas: 'Salmas',
  espinacas: 'espinacas',
  brocoli: 'brócoli',
  zanahoria: 'zanahoria',
  jitomate: 'jitomate',
  pepino: 'pepino',
  calabacita: 'calabacita',
  ejotes: 'ejotes',
  pimiento: 'pimiento',
  nopales: 'nopales',
  champinones: 'champiñones',
  coliflor: 'coliflor',
  lechuga: 'ensalada verde',
  acelga: 'acelgas',
  berenjena: 'berenjena asada',
  cebolla: 'cebolla',
  esparragos: 'espárragos',
  apio: 'apio',
  jicama: 'jícama',
  betabel: 'betabel',
  chayote: 'chayote',
  manzana: 'manzana',
  platano: 'plátano',
  fresas: 'fresas',
  arandanos: 'arándanos',
  papaya: 'papaya',
  naranja: 'naranja',
  mango: 'mango',
  pera: 'pera',
  kiwi: 'kiwi',
  sandia: 'sandía',
  guayaba: 'guayaba',
  melon: 'melón',
  uvas: 'uvas',
  toronja: 'toronja',
  pina: 'piña',
  mandarina: 'mandarina',
};

const ZONE_OF_CAT: Record<SmaeCategoryId, SmaeZoneId> = {
  verdura: 'verdura',
  aoa: 'proteina',
  leguminosa: 'proteina',
  cereal: 'carbo',
  leche: 'leche',
  aceite: 'grasa',
  fruta: 'fruta',
};

interface RawFoodDef {
  n: string;
  img: string;
  c: SmaeCategoryId;
  sub?: SmaeSubgroupId;
  por: string;
  tags: FoodTag[];
  tag?: string;
}

const RAW_FOODS: RawFoodDef[] = [
  // AOA muy bajo en grasa
  { n: 'Pechuga de pollo sin piel', img: 'pollo', c: 'aoa', sub: 'aoaMB', por: '30 g cocida · ¼ de taza', tags: ['carne', 'economico'] },
  { n: 'Atún en agua', img: 'atun', c: 'aoa', sub: 'aoaMB', por: '⅓ de lata · 30 g escurrido', tags: ['carne'] },
  { n: 'Camarones cocidos', img: 'camarones', c: 'aoa', sub: 'aoaMB', por: '30 g cocidos', tags: ['carne'] },
  { n: 'Pescado blanco', img: 'pescado', c: 'aoa', sub: 'aoaMB', por: '30 g cocido', tags: ['carne', 'economico'] },
  { n: 'Pechuga de pavo', img: 'pavo', c: 'aoa', sub: 'aoaMB', por: '2 rebanadas · 30 g', tags: ['carne'] },
  // AOA bajo en grasa
  { n: 'Salmón cocido', img: 'salmon', c: 'aoa', sub: 'aoaB', por: '30 g cocido · ¼ de taza', tags: ['omega3', 'carne'], tag: 'Omega-3' },
  { n: 'Bistec de res cocido', img: 'carne', c: 'aoa', sub: 'aoaB', por: '30 g cocido', tags: ['carne', 'hierro'] },
  { n: 'Queso panela', img: 'panela', c: 'aoa', sub: 'aoaB', por: '3 cubos · 30 g', tags: ['mexicano'] },
  { n: 'Requesón', img: 'requeson', c: 'aoa', sub: 'aoaB', por: '3 cucharadas', tags: ['mexicano', 'economico'] },
  // AOA moderado en grasa
  { n: 'Huevo entero', img: 'huevos', c: 'aoa', sub: 'aoaM', por: '1 pieza · 50 g', tags: ['economico'] },
  { n: 'Sardinas en tomate', img: 'sardinas', c: 'aoa', sub: 'aoaM', por: '1 pieza', tags: ['omega3', 'carne', 'economico', 'hierro'], tag: 'Omega-3' },
  // Leguminosas
  { n: 'Frijoles cocidos', img: 'frijoles', c: 'leguminosa', por: '½ taza cocidos · 86 g', tags: ['legumbre', 'economico', 'mexicano', 'hierro'] },
  { n: 'Lentejas cocidas', img: 'lentejas', c: 'leguminosa', por: '½ taza cocidas · 99 g', tags: ['legumbre', 'economico', 'hierro'] },
  { n: 'Garbanzos cocidos', img: 'garbanzos', c: 'leguminosa', por: '½ taza cocidos · 82 g', tags: ['legumbre', 'hierro'] },
  // Cereales
  { n: 'Tortilla de maíz', img: 'tortilla-maiz', c: 'cereal', por: '1 pieza · 30 g', tags: ['mexicano', 'economico'] },
  { n: 'Arroz integral cocido', img: 'arroz-integral', c: 'cereal', por: '⅓ de taza cocido', tags: ['integral'], tag: 'Integral' },
  { n: 'Arroz blanco cocido', img: 'arroz-blanco', c: 'cereal', por: '¼ de taza cocido', tags: ['mexicano', 'economico'] },
  { n: 'Avena en hojuelas', img: 'avena', c: 'cereal', por: '¼ de taza · 20 g', tags: ['integral', 'economico'], tag: 'Integral' },
  { n: 'Quinoa cocida', img: 'quinoa', c: 'cereal', por: '⅓ de taza cocida · 60 g', tags: ['integral'], tag: 'Integral' },
  { n: 'Pan integral de caja', img: 'pan-integral', c: 'cereal', por: '1 rebanada · 30 g', tags: ['integral'], tag: 'Integral' },
  { n: 'Pasta cocida', img: 'pasta', c: 'cereal', por: '⅓ de taza cocida · 50 g', tags: [] },
  { n: 'Pasta integral cocida', img: 'pasta-integral', c: 'cereal', por: '⅓ de taza cocida · 50 g', tags: ['integral'], tag: 'Integral' },
  { n: 'Camote cocido', img: 'camote', c: 'cereal', por: '½ pieza', tags: ['economico'] },
  { n: 'Papa cocida', img: 'papa', c: 'cereal', por: '½ pieza mediana · 85 g', tags: ['economico'] },
  { n: 'Elote cocido', img: 'elote', c: 'cereal', por: '1 pieza cocida', tags: ['mexicano', 'economico'] },
  { n: 'Tostadas horneadas', img: 'tostadas', c: 'cereal', por: '2 piezas · 24 g', tags: ['mexicano', 'economico'] },
  { n: 'Salmas', img: 'salmas', c: 'cereal', por: '3 galletas', tags: ['mexicano'] },
  // Leche
  { n: 'Yogur natural descremado', img: 'yogur', c: 'leche', sub: 'lecheD', por: '¾ de taza · 180 g', tags: [] },
  // Aceites y grasas
  { n: 'Aceite de oliva', img: 'aceite-oliva', c: 'aceite', sub: 'aceiteSP', por: '1 cucharadita · 5 ml', tags: [] },
  { n: 'Aceite de aguacate', img: 'aceite-aguacate', c: 'aceite', sub: 'aceiteSP', por: '1 cucharadita · 5 ml', tags: [] },
  { n: 'Aguacate', img: 'aguacate', c: 'aceite', sub: 'aceiteSP', por: '¼ de pieza', tags: ['mexicano'] },
  { n: 'Aceitunas', img: 'aceitunas', c: 'aceite', sub: 'aceiteSP', por: '10 piezas', tags: [] },
  { n: 'Nueces', img: 'nueces', c: 'aceite', sub: 'aceiteCP', por: '5 mitades · 10 g', tags: ['omega3'], tag: 'Omega-3' },
  { n: 'Almendras', img: 'almendras', c: 'aceite', sub: 'aceiteCP', por: '10 piezas · 12 g', tags: [] },
  { n: 'Pistaches', img: 'pistaches', c: 'aceite', sub: 'aceiteCP', por: '18 piezas · 12 g', tags: [] },
  { n: 'Semillas de chía', img: 'chia', c: 'aceite', sub: 'aceiteCP', por: '1 cucharada · 12 g', tags: ['omega3'], tag: 'Omega-3' },
  { n: 'Linaza', img: 'linaza', c: 'aceite', sub: 'aceiteCP', por: '1½ cucharadas', tags: ['omega3', 'economico'], tag: 'Omega-3' },
  { n: 'Crema de cacahuate natural', img: 'crema-cacahuate', c: 'aceite', sub: 'aceiteCP', por: '2 cucharaditas · 10 g', tags: [] },
  { n: 'Cacahuates naturales', img: 'cacahuates', c: 'aceite', sub: 'aceiteCP', por: '14 piezas · 10 g', tags: ['economico', 'mexicano'] },
  { n: 'Pepitas de calabaza', img: 'pepitas', c: 'aceite', sub: 'aceiteCP', por: '1 cucharada · 10 g', tags: ['economico', 'mexicano'] },
  { n: 'Ajonjolí', img: 'ajonjoli', c: 'aceite', sub: 'aceiteCP', por: '1 cucharada · 9 g', tags: ['mexicano'] },
  { n: 'Semillas de girasol', img: 'girasol', c: 'aceite', sub: 'aceiteCP', por: '1½ cucharadas', tags: ['economico', 'mexicano'] },
  { n: 'Tahini (crema de ajonjolí)', img: 'tahini', c: 'aceite', sub: 'aceiteCP', por: '2 cucharaditas', tags: [] },
  // Verduras
  { n: 'Espinacas crudas', img: 'espinacas', c: 'verdura', por: '2 tazas crudas · 60 g', tags: ['verde', 'hierro'], tag: 'Hoja verde' },
  { n: 'Brócoli cocido', img: 'brocoli', c: 'verdura', por: '½ taza cocido · 78 g', tags: ['verde', 'vitc'] },
  { n: 'Zanahoria', img: 'zanahoria', c: 'verdura', por: '½ taza · 64 g', tags: ['economico'], tag: 'Vit. A' },
  { n: 'Jitomate', img: 'jitomate', c: 'verdura', por: '1 pieza · 120 g', tags: ['mexicano', 'economico', 'vitc'] },
  { n: 'Pepino con cáscara', img: 'pepino', c: 'verdura', por: '1 taza · 104 g', tags: ['economico'] },
  { n: 'Calabacita cocida', img: 'calabacita', c: 'verdura', por: '1 taza cocida · 180 g', tags: ['mexicano', 'economico'] },
  { n: 'Ejotes cocidos', img: 'ejotes', c: 'verdura', por: '½ taza cocidos · 63 g', tags: ['verde', 'economico'] },
  { n: 'Pimiento morrón', img: 'pimiento', c: 'verdura', por: '½ taza · 75 g', tags: ['verde', 'vitc'], tag: 'Vit. C' },
  { n: 'Nopales cocidos', img: 'nopales', c: 'verdura', por: '1 taza cocidos · 150 g', tags: ['mexicano', 'economico'] },
  { n: 'Champiñones', img: 'champinones', c: 'verdura', por: '1 taza · 70 g', tags: [] },
  { n: 'Coliflor cocida', img: 'coliflor', c: 'verdura', por: '¾ taza cocida · 93 g', tags: [] },
  { n: 'Lechuga', img: 'lechuga', c: 'verdura', por: '3 tazas · 140 g', tags: ['verde'], tag: 'Hoja verde' },
  { n: 'Acelgas cocidas', img: 'acelga', c: 'verdura', por: '½ taza cocidas · 88 g', tags: ['verde', 'hierro'], tag: 'Hoja verde' },
  { n: 'Berenjena cocida', img: 'berenjena', c: 'verdura', por: '½ taza cocida · 50 g', tags: [] },
  { n: 'Cebolla', img: 'cebolla', c: 'verdura', por: '¼ taza · 40 g', tags: ['economico'] },
  { n: 'Espárragos cocidos', img: 'esparragos', c: 'verdura', por: '6 piezas cocidos · 90 g', tags: ['verde'] },
  { n: 'Apio', img: 'apio', c: 'verdura', por: '1 taza · 100 g', tags: ['economico'] },
  { n: 'Jícama', img: 'jicama', c: 'verdura', por: '½ taza · 60 g', tags: ['mexicano', 'economico', 'vitc'] },
  { n: 'Betabel cocido', img: 'betabel', c: 'verdura', por: '¼ taza cocido · 43 g', tags: ['economico'] },
  { n: 'Chayote cocido', img: 'chayote', c: 'verdura', por: '½ taza cocido · 80 g', tags: ['mexicano', 'economico'] },
  // Frutas (postre opcional)
  { n: 'Manzana chica', img: 'manzana', c: 'fruta', por: '1 pieza chica · 110 g', tags: ['economico'] },
  { n: 'Plátano', img: 'platano', c: 'fruta', por: '½ pieza · 60 g', tags: ['economico'] },
  { n: 'Fresas', img: 'fresas', c: 'fruta', por: '1 taza', tags: ['vitc'], tag: 'Vit. C' },
  { n: 'Arándanos', img: 'arandanos', c: 'fruta', por: '¾ de taza · 110 g', tags: [], tag: 'Antioxidante' },
  { n: 'Papaya picada', img: 'papaya', c: 'fruta', por: '1 taza · 145 g', tags: ['mexicano', 'economico', 'vitc'] },
  { n: 'Naranja', img: 'naranja', c: 'fruta', por: '1 pieza mediana · 130 g', tags: ['economico', 'vitc'], tag: 'Vit. C' },
  { n: 'Mango', img: 'mango', c: 'fruta', por: '½ pieza · 100 g', tags: ['mexicano', 'vitc'] },
  { n: 'Pera', img: 'pera', c: 'fruta', por: '½ pieza · 90 g', tags: [] },
  { n: 'Kiwi', img: 'kiwi', c: 'fruta', por: '1½ piezas · 100 g', tags: ['vitc'], tag: 'Vit. C' },
  { n: 'Sandía picada', img: 'sandia', c: 'fruta', por: '2 tazas', tags: ['mexicano'] },
  { n: 'Guayabas', img: 'guayaba', c: 'fruta', por: '3 piezas', tags: ['mexicano', 'economico', 'vitc'], tag: 'Vit. C' },
  { n: 'Melón picado', img: 'melon', c: 'fruta', por: '1 taza · 160 g', tags: ['economico', 'vitc'], tag: 'Vit. C' },
  { n: 'Uvas', img: 'uvas', c: 'fruta', por: '1 taza', tags: [] },
  { n: 'Toronja', img: 'toronja', c: 'fruta', por: '½ pieza · 140 g', tags: ['vitc'], tag: 'Vit. C' },
  { n: 'Piña picada', img: 'pina', c: 'fruta', por: '½ taza', tags: ['mexicano', 'vitc'], tag: 'Vit. C' },
  { n: 'Mandarina', img: 'mandarina', c: 'fruta', por: '2 piezas chicas · 115 g', tags: ['economico', 'vitc'], tag: 'Vit. C' },
];

export const SMAE_FOODS: SmaeFoodItem[] = RAW_FOODS.map((raw, idx) => {
  const subgroup: SmaeSubgroupId = raw.sub ?? (raw.c as SmaeSubgroupId);
  const s = SMAE_SUBGROUPS[subgroup];
  return {
    id: idx,
    name: raw.n,
    imgKey: raw.img,
    category: raw.c,
    subgroup,
    zone: ZONE_OF_CAT[raw.c],
    portion: raw.por,
    tags: raw.tags,
    badgeTag: raw.tag,
    plusNote: PLUS_NOTES[raw.img],
    dishLabel: DISH_LABELS[raw.img] ?? raw.n,
    kcal: s.kcal,
    prot: s.prot,
    fat: s.fat,
    hc: s.hc,
  };
});

export interface PlateTotals {
  kcal: number;
  prot: number;
  fat: number;
  hc: number;
}

export function computePlateTotals(items: SmaeFoodItem[]): PlateTotals {
  return items.reduce<PlateTotals>(
    (acc, f) => ({
      kcal: acc.kcal + f.kcal,
      prot: acc.prot + f.prot,
      fat: acc.fat + f.fat,
      hc: acc.hc + f.hc,
    }),
    { kcal: 0, prot: 0, fat: 0, hc: 0 },
  );
}

export function countPlateZone(items: SmaeFoodItem[], zone: SmaeZoneId): number {
  return items.filter((f) => f.zone === zone).length;
}

export interface PlateCheckItem {
  label: string;
  test: (items: SmaeFoodItem[]) => boolean;
}

export interface PlateChallengeDef {
  id: PlateModeId;
  buttonLabel: string;
  title: string;
  desc: string;
  checks: PlateCheckItem[];
}

export const PLATE_CHALLENGES: Record<PlateModeId, PlateChallengeDef> = {
  libre: {
    id: 'libre',
    buttonLabel: '🌿 Plato libre',
    title: 'Tu reto: arma el plato completo',
    desc: 'Toca los alimentos para agregarlos a tu plato: cada uno vale 1 equivalente del SMAE. Necesitas al menos 1 de cada grupo base — y 2 verduras para que quede de 10.',
    checks: [
      { label: '1 proteína (AOA o leguminosa)', test: (s) => countPlateZone(s, 'proteina') >= 1 },
      { label: '1 equivalente de cereal', test: (s) => countPlateZone(s, 'carbo') >= 1 },
      { label: '1 aceite o grasa', test: (s) => countPlateZone(s, 'grasa') >= 1 },
      { label: '2 verduras', test: (s) => countPlateZone(s, 'verdura') >= 2 },
      { label: 'Proteína total de 14 g o más', test: (s) => computePlateTotals(s).prot >= 14 },
    ],
  },
  glucosa: {
    id: 'glucosa',
    buttonLabel: '🩸 Amigable con la glucosa',
    title: 'Reto: plato amigable con la glucosa',
    desc: 'Pensado para acompañar prediabetes y diabetes tipo 2: cada equivalente de fruta o cereal suma 15 g de carbohidratos, el de leche 12 g y leguminosa 20 g.',
    checks: [
      { label: '1 proteína (AOA o leguminosa)', test: (s) => countPlateZone(s, 'proteina') >= 1 },
      { label: '1 equivalente de cereal (15 g HC)', test: (s) => countPlateZone(s, 'carbo') >= 1 },
      { label: '2 verduras (o más)', test: (s) => countPlateZone(s, 'verdura') >= 2 },
      { label: '1 grasa saludable (frena pico glucémico)', test: (s) => countPlateZone(s, 'grasa') >= 1 },
      { label: 'Carbohidratos totales ≤ 60 g (≈ 4 eq.)', test: (s) => s.length > 0 && computePlateTotals(s).hc <= 60 },
      { label: 'Postre: máximo 1 equivalente de fruta', test: (s) => countPlateZone(s, 'fruta') <= 1 },
    ],
  },
  corazon: {
    id: 'corazon',
    buttonLabel: '❤️ Corazón contento',
    title: 'Reto: corazón contento',
    desc: 'Omega-3, grasas vegetales y verduras de hoja verde: la combinación que acompaña tu salud cardiovascular.',
    checks: [
      { label: 'Pescado con Omega-3 (salmón o sardinas)', test: (s) => s.some((f) => f.tags.includes('omega3') && f.zone === 'proteina') },
      { label: 'Proteína magra o leguminosa', test: (s) => s.some((f) => f.subgroup === 'aoaMB' || f.subgroup === 'aoaB' || f.subgroup === 'leguminosa') },
      { label: '1 verdura de hoja verde', test: (s) => s.some((f) => f.tags.includes('verde')) },
      { label: '1 grasa saludable', test: (s) => countPlateZone(s, 'grasa') >= 1 },
      { label: 'Omega-3 en la grasa (nueces, chía o linaza)', test: (s) => s.some((f) => f.zone === 'grasa' && f.tags.includes('omega3')) },
      { label: 'Al menos 2 verduras', test: (s) => countPlateZone(s, 'verdura') >= 2 },
    ],
  },
  vegetariano: {
    id: 'vegetariano',
    buttonLabel: '🌱 Vegetariano completo',
    title: 'Reto: vegetariano completo',
    desc: 'Sin carne ni pescado: combina leguminosas con un cereal para proteína vegetal completa. Huevo, queso y yogur también suman.',
    checks: [
      { label: 'Proteína de leguminosa (frijol, lenteja, garbanzo)', test: (s) => s.some((f) => f.tags.includes('legumbre')) },
      { label: 'Sin carne ni pescado en el plato', test: (s) => s.length > 0 && !s.some((f) => f.tags.includes('carne')) },
      { label: '1 equivalente de cereal (pareja de leguminosa)', test: (s) => countPlateZone(s, 'carbo') >= 1 },
      { label: '1 grasa saludable', test: (s) => countPlateZone(s, 'grasa') >= 1 },
      { label: '2 verduras', test: (s) => countPlateZone(s, 'verdura') >= 2 },
      { label: 'Proteína total de 15 g o más', test: (s) => computePlateTotals(s).prot >= 15 },
    ],
  },
  economico: {
    id: 'economico',
    buttonLabel: '🇲🇽 Rico, mexicano y económico',
    title: 'Reto: rico, mexicano y económico',
    desc: 'Como en casa y con ingredientes cotidianos de México: al menos 4 alimentos económicos o típicos.',
    checks: [
      { label: '1 proteína (AOA o leguminosa)', test: (s) => countPlateZone(s, 'proteina') >= 1 },
      { label: '4 alimentos económicos o mexicanos', test: (s) => s.filter((f) => f.tags.includes('economico') || f.tags.includes('mexicano')).length >= 4 },
      { label: '2 verduras', test: (s) => countPlateZone(s, 'verdura') >= 2 },
      { label: '1 equivalente de cereal', test: (s) => countPlateZone(s, 'carbo') >= 1 },
      { label: 'Plato completo: los 4 grupos base', test: (s) => countPlateZone(s, 'verdura') >= 2 && countPlateZone(s, 'proteina') >= 1 && countPlateZone(s, 'carbo') >= 1 && countPlateZone(s, 'grasa') >= 1 },
    ],
  },
};

export interface PlateLevel {
  minPoints: number;
  icon: string;
  name: string;
}

export const PLATE_LEVELS: PlateLevel[] = [
  { minPoints: 0, icon: '🌱', name: 'Semilla' },
  { minPoints: 120, icon: '🌿', name: 'Brote' },
  { minPoints: 300, icon: '🍳', name: 'Cocina en marcha' },
  { minPoints: 550, icon: '👩‍🍳', name: 'Chef saludable' },
  { minPoints: 900, icon: '⭐', name: 'Estrella de la cocina' },
];

export const PLATE_BADGES = [
  { id: 'primero', icon: '🍽️', name: 'Primer plato', desc: 'Evalúa tu primer plato' },
  { id: 'cinco', icon: '⭐', name: 'Plato de 10', desc: 'Logra 5 estrellas en un plato' },
  { id: 'racha', icon: '🔥', name: 'En racha', desc: '3 platos seguidos de 4 o 5 estrellas' },
  { id: 'explorador', icon: '🧭', name: 'Explorador/a', desc: 'Prueba 10 alimentos distintos' },
  { id: 'reto', icon: '🏆', name: 'Reto cumplido', desc: 'Completa todas las metas del reto' },
  { id: 'combo', icon: '🔗', name: 'Combinación campeona', desc: 'Junta hierro + vitamina C' },
  { id: 'arcoiris', icon: '🌈', name: 'Plato arcoíris', desc: 'Pon 3 verduras o más' },
];

export function getPlateLevel(points: number): {
  levelIndex: number;
  current: PlateLevel;
  next: PlateLevel | null;
  progressPct: number;
  pointsToNext: number;
} {
  let idx = 0;
  for (let i = 0; i < PLATE_LEVELS.length; i += 1) {
    if (points >= PLATE_LEVELS[i].minPoints) idx = i;
  }
  const current = PLATE_LEVELS[idx];
  const next = PLATE_LEVELS[idx + 1] ?? null;
  const progressPct = next
    ? Math.min(100, Math.max(0, Math.round(((points - current.minPoints) / (next.minPoints - current.minPoints)) * 100)))
    : 100;
  return {
    levelIndex: idx + 1,
    current,
    next,
    progressPct,
    pointsToNext: next ? Math.max(0, next.minPoints - points) : 0,
  };
}

export interface PlateComboItem {
  ok: boolean;
  text: string;
}

export function findPlateCombos(items: SmaeFoodItem[]): PlateComboItem[] {
  const combos: PlateComboItem[] = [];
  const iron = items.filter((f) => f.tags.includes('hierro'));
  const vitc = items.filter((f) => f.tags.includes('vitc'));

  if (iron.length > 0 && vitc.length > 0) {
    combos.push({
      ok: true,
      text: `Hierro + vitamina C: la vitamina C de ${vitc[0].name.toLowerCase()} ayuda a absorber mejor el hierro de ${iron[0].name.toLowerCase()}.`,
    });
  } else if (iron.length > 0) {
    combos.push({
      ok: false,
      text: `Pareja sugerida para el hierro: tu ${iron[0].name.toLowerCase()} se aprovecha aún mejor si sumas vitamina C (naranja, fresas, kiwi, pimiento o jitomate).`,
    });
  }

  const hasLegume = items.some((f) => f.tags.includes('legumbre'));
  const hasCereal = countPlateZone(items, 'carbo') >= 1;
  if (hasLegume && hasCereal) {
    combos.push({
      ok: true,
      text: 'Leguminosa + cereal: se complementan entre sí para lograr una proteína vegetal muy completa.',
    });
  }

  const hasFat = countPlateZone(items, 'grasa') >= 1;
  const hasColorfulVeg = items.some((f) =>
    ['Zanahoria', 'Espinacas crudas', 'Jitomate', 'Betabel cocido'].includes(f.name),
  );
  if (hasFat && hasColorfulVeg) {
    combos.push({
      ok: true,
      text: 'Grasa buena + verduras de color: ayuda a absorber vitaminas liposolubles A, D, E y K.',
    });
  }

  if (countPlateZone(items, 'fruta') > 0) {
    combos.push({
      ok: true,
      text: 'Fruta entera de postre: aporta fibra natural y sabor fresco al cierre de la comida.',
    });
  }

  return combos;
}

function joinSpanishList(words: string[]): string {
  if (words.length === 0) return '';
  if (words.length === 1) return words[0];
  return `${words.slice(0, -1).join(', ')} y ${words[words.length - 1]}`;
}

export function suggestAutoDishName(items: SmaeFoodItem[]): string {
  const prot = items.filter((f) => f.zone === 'proteina').map((f) => f.dishLabel);
  const carbs = items.filter((f) => f.zone === 'carbo').map((f) => f.dishLabel);
  const vegs = items.filter((f) => f.zone === 'verdura').map((f) => f.dishLabel);
  const fruits = items.filter((f) => f.zone === 'fruta').map((f) => f.dishLabel);

  const mainProt = joinSpanishList(prot.slice(0, 2));
  const sides = [...carbs.slice(0, 2), ...vegs.slice(0, 2)];
  const base = mainProt || 'Mi plato saludable';
  const withSides = sides.length > 0 ? ` con ${joinSpanishList(sides)}` : '';
  const withDessert = fruits.length > 0 ? `. Postre: ${joinSpanishList(fruits.slice(0, 1))}` : '';
  return `${base}${withSides}${withDessert}`;
}

export interface PlateEvaluationResult {
  score: number;
  verdict: string;
  plateName: string;
  passedChecks: number;
  totalChecks: number;
  totals: PlateTotals;
  goodPoints: string[];
  improvePoints: string[];
  combos: PlateComboItem[];
  ironVitCSynergy: boolean;
  nutritionTip: string;
  earnedPoints: number;
  unlockedBadgeIds: string[];
}

const NUTRITION_TIPS = [
  'Orden sugerido que favorece tu glucosa: empieza por verduras, sigue con proteína, luego el cereal y deja la fruta al final.',
  'Mastica sin prisa: escuchar tus señales de saciedad con calma hace la comida mucho más disfrutable.',
  'Acompaña tu plato con agua natural, mineral o infusión sin azúcar; escucha tu sed.',
  'Cuidarte no es vivir a ensaladas: se trata de armar platos ricos, coloridos y reales que sí se te antojen.',
];

export function evaluatePlate(
  items: SmaeFoodItem[],
  mode: PlateModeId,
  customName: string,
  prevStreak: number,
  alreadyUnlockedBadges: string[],
  triedFoodsCount: number,
): PlateEvaluationResult {
  const ch = PLATE_CHALLENGES[mode];
  const passedChecks = ch.checks.filter((c) => c.test(items)).length;
  const totalChecks = ch.checks.length;
  const ratio = totalChecks > 0 ? passedChecks / totalChecks : 0;

  let score = 3;
  if (ratio >= 0.99) score = 5;
  else if (ratio >= 0.72) score = 4;

  const totals = computePlateTotals(items);
  const combos = findPlateCombos(items);
  const ironVitCSynergy = combos.some((c) => c.ok && c.text.startsWith('Hierro + vitamina C'));

  const goodPoints: string[] = [];
  const improvePoints: string[] = [];

  for (const check of ch.checks) {
    if (check.test(items)) {
      goodPoints.push(check.label);
    } else {
      improvePoints.push(check.label);
    }
  }
  if (items.some((f) => f.tags.includes('integral'))) {
    goodPoints.push('Elegiste cereal integral rico en fibra');
  }
  if (ironVitCSynergy) {
    goodPoints.push('Combinación campeona de hierro + vitamina C');
  }

  let verdict = '¡Buen plato! Vas armando un gran balance';
  if (score === 5) verdict = '¡Plato de 10! Completo, sabroso y súper equilibrado';
  else if (score === 4) verdict = '¡Muy buen plato! Solo un pequeño detalle para el 5/5';

  const plateName = customName.trim() || suggestAutoDishName(items);
  const nutritionTip = NUTRITION_TIPS[(items.length + passedChecks) % NUTRITION_TIPS.length];

  const earnedPoints = score * 20 + (passedChecks === totalChecks ? 30 : 0);
  const newStreak = score >= 4 ? prevStreak + 1 : 0;

  const unlocked: string[] = [];
  const checkUnlock = (id: string, cond: boolean) => {
    if (cond && !alreadyUnlockedBadges.includes(id)) unlocked.push(id);
  };
  checkUnlock('primero', true);
  checkUnlock('cinco', score === 5);
  checkUnlock('racha', newStreak >= 3);
  checkUnlock('explorador', triedFoodsCount >= 10);
  checkUnlock('reto', passedChecks === totalChecks);
  checkUnlock('combo', ironVitCSynergy);
  checkUnlock('arcoiris', countPlateZone(items, 'verdura') >= 3);

  return {
    score,
    verdict,
    plateName,
    passedChecks,
    totalChecks,
    totals,
    goodPoints,
    improvePoints,
    combos,
    ironVitCSynergy,
    nutritionTip,
    earnedPoints,
    unlockedBadgeIds: unlocked,
  };
}

export function pickSurprisePlateIds(): number[] {
  const chosen: number[] = [];
  const pickFromZone = (zone: SmaeZoneId, count: number) => {
    const pool = SMAE_FOODS.filter((f) => f.zone === zone);
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    for (let i = 0; i < Math.min(count, shuffled.length); i += 1) {
      chosen.push(shuffled[i].id);
    }
  };
  pickFromZone('verdura', 2);
  pickFromZone('proteina', 1);
  pickFromZone('carbo', 1);
  pickFromZone('grasa', 1);
  if (Math.random() < 0.6) pickFromZone('fruta', 1);
  return chosen;
}
