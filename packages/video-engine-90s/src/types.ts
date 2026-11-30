export type ThemeMode = 'editorial_carolina' | 'lcd_neon';

export type TransitionMode =
  | 'magnetic_wipe_lr'
  | 'magnetic_wipe_rl'
  | 'lcd_pulse'
  | 'none';

export type ArtworkId =
  | 'water_food_20'
  | 'coffee_bhi_balance'
  | 'glucose_hydration_nodes'
  | 'urine_toilet_confounders'
  | 'electrolytes_foods'
  | 'thirst_heat_wave';

export interface Point2D {
  x: number;
  y: number;
}

export interface VectorStroke {
  points: Point2D[];
  colorKey: 'ink' | 'berry' | 'teal' | 'sage' | 'mustard' | 'mauve' | 'coral' | 'alert';
  width: number;
  dotSpacing?: number;
  dashed?: boolean;
  appearStart: number; // 0..1 within draw phase
  appearEnd: number;   // 0..1 within draw phase
  pulseAmp?: number;
}

export interface PerforatedNode {
  x: number;
  y: number;
  radius: number;
  holeRatio?: number;
  colorKey: 'ink' | 'berry' | 'teal' | 'sage' | 'mustard' | 'mauve' | 'coral' | 'alert';
  appearAt: number; // 0..1 within draw phase
  label?: string;
  pulse?: boolean;
}

export interface BoardBadge {
  x: number;
  y: number;
  text: string;
  tone: 'neutral' | 'teal' | 'berry' | 'sage' | 'mustard' | 'alert';
  appearAt: number;
}

export interface ArtworkComposition {
  strokes: VectorStroke[];
  nodes: PerforatedNode[];
  badges: BoardBadge[];
  animatedDrops?: Array<{
    x: number;
    yStart: number;
    yEnd: number;
    phaseOffset: number;
    colorKey: 'teal' | 'mustard' | 'berry';
  }>;
}

export interface CapsuleScene {
  id: string;
  durationSec: number;
  drawDurationSec: number;
  transitionOut: TransitionMode;
  transitionDurationSec: number;
  artwork: ArtworkId;
  variant: number;
  kicker: string;
  headline: string;
  subtitle: string;
}

export interface CapsuleScript {
  id: string;
  title: string;
  category: string;
  theme: ThemeMode;
  durationHintSec: number;
  clinicalTag: string;
  linkedModule: 'hoy' | 'bebidas' | 'orina' | 'guias';
  scenes: CapsuleScene[];
}

export interface RenderOptions {
  width: number;
  height: number;
  themeOverride?: ThemeMode;
  showCanvasSubtitles?: boolean;
  cachedBoardBg?: unknown;
  createOffscreenCanvas?: (w: number, h: number) => {
    width: number;
    height: number;
    getContext(type: '2d'): unknown;
  };
}

export interface PaletteSpec {
  id: ThemeMode;
  outerBg: string;
  bezelFill: string;
  bezelStroke: string;
  bezelAccent: string;
  boardBg: string;
  hexDotColor: string;
  hexCellStroke: string;
  textPrimary: string;
  textMuted: string;
  headerPillBg: string;
  headerPillText: string;
  subtitleBoxBg: string;
  subtitleBoxStroke: string;
  subtitleText: string;
  sliderTrackBg: string;
  sliderKnobFill: string;
  sliderKnobAccent: string;
  colors: Record<VectorStroke['colorKey'], string>;
  useLcdGradient: boolean;
  glowBlur: number;
}
