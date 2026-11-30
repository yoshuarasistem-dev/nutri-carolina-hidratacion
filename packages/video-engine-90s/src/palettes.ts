import type { PaletteSpec, ThemeMode } from './types.ts';

export const PALETTES: Record<ThemeMode, PaletteSpec> = {
  editorial_carolina: {
    id: 'editorial_carolina',
    outerBg: '#FAF6F0',
    bezelFill: '#FFFDF9',
    bezelStroke: '#E3D5CA',
    bezelAccent: '#9B3653',
    boardBg: '#F6F4EF',
    hexDotColor: '#E1D9CF',
    hexCellStroke: '#EAE3DA',
    textPrimary: '#242024',
    textMuted: '#6A5E63',
    headerPillBg: '#F4E2EA',
    headerPillText: '#9B3653',
    subtitleBoxBg: 'rgba(255, 253, 249, 0.94)',
    subtitleBoxStroke: '#E3D5CA',
    subtitleText: '#242024',
    sliderTrackBg: '#EAE0D7',
    sliderKnobFill: '#9B3653',
    sliderKnobAccent: '#E9A825',
    colors: {
      ink: '#242428',
      berry: '#9B3653',
      teal: '#3DA3B5',
      sage: '#7B9652',
      mustard: '#E9A825',
      mauve: '#C498B8',
      coral: '#E05A47',
      alert: '#C93B3B',
    },
    useLcdGradient: false,
    glowBlur: 0,
  },
  lcd_neon: {
    id: 'lcd_neon',
    outerBg: '#12151C',
    bezelFill: '#1B202A',
    bezelStroke: '#2E3646',
    bezelAccent: '#E8938B',
    boardBg: '#090B0E',
    hexDotColor: '#151B24',
    hexCellStroke: '#10151D',
    textPrimary: '#F7F8FA',
    textMuted: '#A7B1C2',
    headerPillBg: 'rgba(56, 232, 225, 0.14)',
    headerPillText: '#6BF0E8',
    subtitleBoxBg: 'rgba(13, 17, 23, 0.9)',
    subtitleBoxStroke: '#2C3748',
    subtitleText: '#FFFFFF',
    sliderTrackBg: '#232A36',
    sliderKnobFill: '#E8938B',
    sliderKnobAccent: '#38E8E1',
    colors: {
      ink: '#E7EEF7',
      berry: '#FF6B9D',
      teal: '#38E8E1',
      sage: '#5EF29A',
      mustard: '#FFD84D',
      mauve: '#C79BFF',
      coral: '#FF7D6B',
      alert: '#FF4F5E',
    },
    useLcdGradient: true,
    glowBlur: 8,
  },
};

export function resolveStrokeColor(
  palette: PaletteSpec,
  colorKey: keyof PaletteSpec['colors'],
  xNorm: number,
  yNorm: number,
): string {
  if (!palette.useLcdGradient || colorKey === 'alert') {
    return palette.colors[colorKey];
  }
  // Smooth spatial LCD rainbow spectrum inspired by real multi-color LCD tablets
  const t = Math.max(0, Math.min(1, xNorm * 0.55 + yNorm * 0.45));
  if (t < 0.25) return '#38E8E1';
  if (t < 0.5) return '#5EF29A';
  if (t < 0.75) return '#FFD84D';
  return '#FF6B8B';
}
