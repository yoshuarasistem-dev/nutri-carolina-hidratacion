export type SemaforoColor = 'verde' | 'amarillo' | 'rojo';
export type SemaforoDifficulty = 'facil' | 'medio' | 'dificil';

export interface SemaforoFoodItem {
  id: string;
  name: string;
  color: SemaforoColor;
  level: SemaforoDifficulty;
  tricky: boolean;
  tip: string;
  fact?: string;
  imgKey: string;
}

export const SEMAFORO_FOODS: SemaforoFoodItem[] = [
  {
    id: 'sem-brocoli',
    name: 'Brócoli',
    color: 'verde',
    level: 'facil',
    tricky: false,
    tip: 'El brócoli es de seguido: tiene fibra y vitaminas, muy versátil al vapor o asado.',
    fact: '1 equivalente de verdura = 25 kcal.',
    imgKey: 'brocoli',
  },
  {
    id: 'sem-manzana',
    name: 'Manzana entera',
    color: 'verde',
    level: 'facil',
    tricky: false,
    tip: 'La manzana entera con cáscara es de seguido: fibra natural y dulzor fresco.',
    imgKey: 'manzana',
  },
  {
    id: 'sem-zanahoria',
    name: 'Zanahoria',
    color: 'verde',
    level: 'facil',
    tricky: false,
    tip: 'Cruda o cocida es de seguido: rica en vitamina A y textura agradable.',
    imgKey: 'zanahoria',
  },
  {
    id: 'sem-agua',
    name: 'Agua natural',
    color: 'verde',
    level: 'facil',
    tricky: false,
    tip: 'El agua es tu base cotidiana: de seguido, sin azúcares añadidos.',
    imgKey: 'agua',
  },
  {
    id: 'sem-arroz',
    name: 'Arroz blanco',
    color: 'amarillo',
    level: 'facil',
    tricky: false,
    tip: 'Es de a veces / en porción: da energía, y ¼ de taza cocido equivale a 1 cereal.',
    imgKey: 'arroz-blanco',
  },
  {
    id: 'sem-pan-caja',
    name: 'Pan de caja',
    color: 'amarillo',
    level: 'facil',
    tricky: false,
    tip: 'Es de a veces / en porción: 1 rebanada es 1 equivalente; integral aporta más fibra.',
    imgKey: 'pan-integral',
  },
  {
    id: 'sem-tortilla',
    name: 'Tortilla de maíz',
    color: 'amarillo',
    level: 'facil',
    tricky: false,
    tip: 'Base cotidiana con medida: 1 pieza de 30 g es 1 equivalente de cereal.',
    imgKey: 'tortilla-maiz',
  },
  {
    id: 'sem-panela',
    name: 'Queso panela',
    color: 'amarillo',
    level: 'facil',
    tricky: false,
    tip: 'En porción: 3 cubos (30 g) equivalen a 1 proteína AOA baja en grasa.',
    imgKey: 'panela',
  },
  {
    id: 'sem-refresco',
    name: 'Refresco',
    color: 'rojo',
    level: 'facil',
    tricky: false,
    tip: 'De vez en cuando: aporta mucha azúcar simple añadida; aunque hidrate como líquido en volumen (1:1), conviene alternarlo con agua natural.',
    imgKey: 'refresco',
  },
  {
    id: 'sem-papas-fritas',
    name: 'Papas fritas',
    color: 'rojo',
    level: 'facil',
    tricky: false,
    tip: 'De vez en cuando: alta densidad de grasa y sodio; se disfrutan sin culpa en momentos puntuales.',
    imgKey: 'papa',
  },
  {
    id: 'sem-dulces',
    name: 'Dulces',
    color: 'rojo',
    level: 'facil',
    tricky: false,
    tip: 'De vez en cuando: azúcar concentrada; mejor un poquito y disfrutarlo.',
    imgKey: 'dulce',
  },
  {
    id: 'sem-helado',
    name: 'Helado',
    color: 'rojo',
    level: 'facil',
    tricky: false,
    tip: 'De vez en cuando: ½ taza se disfruta con calma; nada está prohibido.',
    imgKey: 'helado',
  },
  {
    id: 'sem-espinaca',
    name: 'Espinaca',
    color: 'verde',
    level: 'medio',
    tricky: false,
    tip: 'De seguido: ½ taza cocida o 2 tazas crudas aportan hierro, vitamina K y fibra.',
    imgKey: 'espinacas',
  },
  {
    id: 'sem-fresas',
    name: 'Fresas',
    color: 'verde',
    level: 'medio',
    tricky: false,
    tip: 'De seguido: 1 taza equivale a 1 fruta con vitamina C y antioxidantes.',
    imgKey: 'fresas',
  },
  {
    id: 'sem-naranja',
    name: 'Naranja en gajos',
    color: 'verde',
    level: 'medio',
    tricky: false,
    tip: 'De seguido: 1 pieza entera conserva la fibra; muy distinto al jugo colado.',
    imgKey: 'naranja',
  },
  {
    id: 'sem-lentejas',
    name: 'Lentejas',
    color: 'verde',
    level: 'medio',
    tricky: false,
    tip: 'De seguido: ½ taza cocida aporta proteína vegetal, hierro y fibra saciante.',
    imgKey: 'lentejas',
  },
  {
    id: 'sem-pollo',
    name: 'Pechuga de pollo',
    color: 'verde',
    level: 'medio',
    tricky: false,
    tip: 'De seguido: proteína magra, 30 g cocida equivalen a 1 AOA muy bajo en grasa.',
    imgKey: 'pollo',
  },
  {
    id: 'sem-yogur-nat',
    name: 'Yogur natural sin azúcar',
    color: 'verde',
    level: 'medio',
    tricky: false,
    tip: 'De seguido: ¾ de taza aporta proteína y calcio sin azúcares añadidos.',
    imgKey: 'yogur',
  },
  {
    id: 'sem-avena',
    name: 'Avena natural',
    color: 'verde',
    level: 'medio',
    tricky: false,
    tip: 'De seguido: ¼ de taza en hojuelas con fibra soluble amable con tu glucosa.',
    imgKey: 'avena',
  },
  {
    id: 'sem-pasta',
    name: 'Pasta',
    color: 'amarillo',
    level: 'medio',
    tricky: false,
    tip: 'En porción (⅓ taza cocida = 1 equivalente); mejor acompañada de verduras y proteína.',
    imgKey: 'pasta',
  },
  {
    id: 'sem-papa',
    name: 'Papa cocida',
    color: 'amarillo',
    level: 'medio',
    tricky: false,
    tip: 'En porción: ½ pieza mediana equivale a 1 cereal/tubérculo.',
    imgKey: 'papa',
  },
  {
    id: 'sem-huevo',
    name: 'Huevo entero',
    color: 'amarillo',
    level: 'medio',
    tricky: false,
    tip: 'Muy versátil y nutritivo: 1 pieza equivale a 1 proteína AOA.',
    imgKey: 'huevos',
  },
  {
    id: 'sem-jamaica',
    name: 'Agua de jamaica con azúcar',
    color: 'amarillo',
    level: 'medio',
    tricky: false,
    tip: 'Con azúcar añadida va a veces en moderación; sin azúcar añadida pasa a verde.',
    imgKey: 'jamaica',
  },
  {
    id: 'sem-aguacate',
    name: 'Aguacate',
    color: 'amarillo',
    level: 'medio',
    tricky: false,
    tip: 'Grasa vegetal saludable, cuidando porción cotidiana: ¼ de pieza = 1 equivalente.',
    imgKey: 'aguacate',
  },
  {
    id: 'sem-pan-dulce',
    name: 'Pan dulce',
    color: 'rojo',
    level: 'medio',
    tricky: false,
    tip: 'De vez en cuando: ⅓ de pieza se disfruta acompañado de café o proteína sin culpa.',
    imgKey: 'pan-dulce',
  },
  {
    id: 'sem-donas',
    name: 'Donas',
    color: 'rojo',
    level: 'medio',
    tricky: false,
    tip: 'De vez en cuando: harina refinada, azúcar y fritura; momentos puntuales.',
    imgKey: 'dulce',
  },
  {
    id: 'sem-jugo-naranja',
    name: 'Jugo de naranja',
    color: 'rojo',
    level: 'dificil',
    tricky: true,
    tip: '¡Tramposo! Al exprimirla se pierde la fibra y el azúcar queda concentrada. Mejor entera en gajos.',
    fact: '½ taza de jugo = 1 eq. de fruta sin fibra.',
    imgKey: 'jugo',
  },
  {
    id: 'sem-barrita',
    name: 'Barrita de granola comercial',
    color: 'amarillo',
    level: 'dificil',
    tricky: true,
    tip: '¡Tramposa! Muchas traen tanta azúcar añadida como un dulce. Revisa etiquetas y tómala a veces.',
    imgKey: 'avena',
  },
  {
    id: 'sem-yogur-fruta',
    name: 'Yogur saborizado con fruta',
    color: 'amarillo',
    level: 'dificil',
    tricky: true,
    tip: '¡Tramposo! Suena ligero pero suele llevar azúcar añadida; el natural sin azúcar va más seguido.',
    imgKey: 'yogur',
  },
  {
    id: 'sem-palomitas',
    name: 'Palomitas de cine con mantequilla',
    color: 'rojo',
    level: 'dificil',
    tricky: true,
    tip: '¡Tramposas! Las naturales caseras son de a veces, pero las de cine llevan mucha mantequilla y sal.',
    imgKey: 'elote',
  },
  {
    id: 'sem-jugo-caja',
    name: 'Jugo o néctar en caja',
    color: 'rojo',
    level: 'dificil',
    tricky: true,
    tip: '¡Tramposo! Casi siempre es agua con azúcares añadidos; guárdalo para de vez en cuando.',
    imgKey: 'jugo',
  },
  {
    id: 'sem-cereal',
    name: 'Cereal azucarado de caja',
    color: 'rojo',
    level: 'dificil',
    tricky: true,
    tip: '¡Tramposo! Azúcar rápida y poca fibra; la avena en hojuelas da mejor saciedad.',
    imgKey: 'avena',
  },
  {
    id: 'sem-galletas',
    name: 'Galletas maría',
    color: 'amarillo',
    level: 'dificil',
    tricky: true,
    tip: '¡Tramposas! Parecen muy ligeras, pero 5 piezas ya suman 1 equivalente de cereal/harina.',
    imgKey: 'salmas',
  },
  {
    id: 'sem-refresco-light',
    name: 'Refresco sin calorías',
    color: 'amarillo',
    level: 'dificil',
    tricky: true,
    tip: '¡Tramposo! No suma azúcares ni calorías y cuenta en volumen, pero el agua natural sigue siendo la base más amable.',
    imgKey: 'refresco',
  },
  {
    id: 'sem-salmon',
    name: 'Salmón',
    color: 'verde',
    level: 'dificil',
    tricky: false,
    tip: 'De seguido: 30 g cocidos aportan proteína y ácidos grasos Omega-3.',
    imgKey: 'salmon',
  },
  {
    id: 'sem-nueces',
    name: 'Nueces',
    color: 'verde',
    level: 'dificil',
    tricky: false,
    tip: 'De seguido en porción: 5 mitades aportan grasas saludables para el corazón.',
    imgKey: 'nueces',
  },
  {
    id: 'sem-garbanzos',
    name: 'Garbanzos',
    color: 'verde',
    level: 'dificil',
    tricky: false,
    tip: 'De seguido: ½ taza aporta fibra soluble y proteína vegetal.',
    imgKey: 'garbanzos',
  },
  {
    id: 'sem-crema-cacahuate',
    name: 'Crema de cacahuate natural',
    color: 'amarillo',
    level: 'dificil',
    tricky: false,
    tip: 'A veces / en porción: 2 cucharaditas equivalen a 1 aceite con proteína.',
    imgKey: 'crema-cacahuate',
  },
  {
    id: 'sem-salchicha',
    name: 'Salchicha / embutido',
    color: 'rojo',
    level: 'dificil',
    tricky: false,
    tip: 'De vez en cuando: carne ultraprocesada con mayor sodio y conservadores.',
    imgKey: 'carne',
  },
];

export interface NutriaMoment {
  index: number;
  timeLabel: string;
  icon: string;
  title: string;
  mood: string;
  story: string;
  actionLabel: string;
  hasBreakfastChoice?: boolean;
  hasStepMiniGoal?: boolean;
}

export const NUTRIA_BREAKFASTS = [
  { id: 0, name: 'Avena con fruta', desc: 'Avena cocida con fresas y plátano. Fibra suave y sin prisa.', imgKey: 'avena' },
  { id: 1, name: 'Huevito con frijoles', desc: 'Huevo con frijoles y tortilla de maíz. Proteína y saciedad.', imgKey: 'huevos' },
  { id: 2, name: 'Yogur con granola natural', desc: 'Yogur natural con fruta picada. Fresco y equilibrado.', imgKey: 'yogur' },
  { id: 3, name: 'Molletes con aguacate', desc: 'Pan integral con frijoles y aguacate cremoso.', imgKey: 'aguacate' },
];

export const NUTRIA_MOMENTS: NutriaMoment[] = [
  { index: 0, timeLabel: '7:00 a. m.', icon: '☀️', title: 'Despertar', mood: 'Despertando', story: 'La nutria se despereza y abre la ventana. Respira hondo, estírate un poco y saluda al día.', actionLabel: 'Me desperecé' },
  { index: 1, timeLabel: '7:15 a. m.', icon: '💧', title: 'Tomar agua', mood: 'Despierta', story: 'Un vaso de agua natural al despertar para acompañar al cuerpo sin prisas.', actionLabel: 'Tomé mi vaso' },
  { index: 2, timeLabel: '7:30 a. m.', icon: '🥣', title: 'Desayunar', mood: 'Con energía', story: 'La nutria desayuna rico. Elige uno de los 4 desayunos que más se te antoje hoy.', actionLabel: 'Elegir mi desayuno', hasBreakfastChoice: true },
  { index: 3, timeLabel: '10:30 a. m.', icon: '🤸', title: 'Moverse', mood: 'Activa', story: 'Estiramientos suaves o una vuelta por la casa. Poquito, pero disfrutar el movimiento.', actionLabel: 'Me moví un poco' },
  { index: 4, timeLabel: '11:30 a. m.', icon: '🍎', title: 'Media mañana', mood: 'Con energía', story: 'Una fruta entera o colación sencilla para llegar a gusto a la comida.', actionLabel: 'Comí mi colación' },
  { index: 5, timeLabel: '1:00 p. m.', icon: '🍽️', title: 'Comer', mood: 'A gusto', story: 'Tu plato completo con verduras, proteína, cereal y grasa buena, sin culpa.', actionLabel: 'Comí a gusto' },
  { index: 6, timeLabel: '5:00 p. m.', icon: '👣', title: 'Caminar 100 pasos', mood: 'En movimiento', story: 'Cada pasito suma: dale al botón para sumar pasitos con la nutria junto al río.', actionLabel: '+25 pasos', hasStepMiniGoal: true },
  { index: 7, timeLabel: '6:00 p. m.', icon: '💧', title: 'Tomar agua en la tarde', mood: 'Tranquila', story: 'Otro sorbo o vaso de agua o té sin azúcar según tu sed de la tarde.', actionLabel: 'Tomé líquido' },
  { index: 8, timeLabel: '7:30 p. m.', icon: '🌙', title: 'Cenar', mood: 'Relajada', story: 'Una cena tranquila para cerrar el día a gusto y con buen descanso digestivo.', actionLabel: 'Cené tranquilo/a' },
  { index: 9, timeLabel: '9:00 p. m.', icon: '🕯️', title: 'Ritual nocturno', mood: 'Con sueño', story: 'Deja lista tu botella y ropa cómoda; desconecta pantallas un momento.', actionLabel: 'Hice mi ritual' },
  { index: 10, timeLabel: '9:30 p. m.', icon: '😴', title: 'Dormir', mood: 'Descansada', story: 'Dormir a buena hora también es salud hormonal, metabólica e hidratación.', actionLabel: 'Cerré mi día' },
];

export interface MetamorfosisTip {
  icon: string;
  title: string;
  text: string;
}

export const METAMORFOSIS_TIPS: MetamorfosisTip[] = [
  { icon: '👟', title: 'Deja tus tenis a la vista', text: 'Ten lista tu ropa, silla y botella desde la noche anterior: empezar cuesta menos cuando todo está puesto.' },
  { icon: '🎵', title: 'Pon tu música favorita', text: 'Arma una lista de 20 a 30 minutos: tu cuerpo entra en ritmo solo y se pasa volando.' },
  { icon: '⏱️', title: '¿Sin tiempo? Muévete 10 minutos', text: 'Un día corto también cuenta como moverte. Tu racha es amable: lo importante es no soltar el hábito.' },
  { icon: '💧', title: 'Un vaso al despertar', text: 'Empieza el día con agua natural o té sin azúcar antes del primer café; acompaña tu sed.' },
  { icon: '🌙', title: 'El fin de semana también suma', text: 'Sábado y domingo pueden ser de descanso activo o caminata tranquila al aire libre.' },
  { icon: '🌿', title: 'Cero exigencias extremas', text: 'No necesitas rutinas exhaustivas ni báscula: moverte más que ayer ya es progreso real.' },
];

export interface MetamorfosisRoutineDay {
  id: string;
  dayShort: string;
  title: string;
  focus: string;
  durationMin: number;
}

export const METAMORFOSIS_WEEK_ROUTINES: MetamorfosisRoutineDay[] = [
  { id: 'lun', dayShort: 'Lun', title: 'Despertar articular y movilidad', focus: 'Hombros, cadera y postura sin impacto', durationMin: 15 },
  { id: 'mar', dayShort: 'Mar', title: 'Fuerza funcional en casa', focus: 'Piernas, brazos y core con peso propio o ligas', durationMin: 20 },
  { id: 'mie', dayShort: 'Mié', title: 'Caminata rítmica o baile', focus: 'Energía cardiovascular moderada y alegre', durationMin: 25 },
  { id: 'jue', dayShort: 'Jue', title: 'Espalda fuerte y abdomen estable', focus: 'Control respiratorio y tono postural', durationMin: 20 },
  { id: 'vie', dayShort: 'Vie', title: 'Estiramiento y cierre de semana', focus: 'Soltar tensión acumulada y celebrar tu racha', durationMin: 15 },
];
