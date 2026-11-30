import { wrapLinesBalanced } from '../src/renderer.ts';

function formatAssTime(sec) {
  const clamped = Math.max(0, sec);
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = Math.floor(clamped % 60);
  const cs = Math.round((clamped - Math.floor(clamped)) * 100);
  const safeS = cs >= 100 ? s + 1 : s;
  const safeCs = cs >= 100 ? 0 : cs;
  return `${h}:${String(m).padStart(2, '0')}:${String(safeS).padStart(2, '0')}.${String(safeCs).padStart(2, '0')}`;
}

export function wrapAssLines(text, maxChars = 30) {
  return wrapLinesBalanced(text, maxChars).join('\\N');
}

export function generateAssSubtitles(script, themeOverride) {
  const theme = themeOverride ?? script.theme;
  const isLight = theme === 'editorial_carolina';

  // ASS colors are &HAABBGGRR
  const primary = isLight ? '&H00242024' : '&H00FFFFFF';
  const outline = isLight ? '&H00F6F2EC' : '&H000D1117';
  const back = isLight ? '&H20E3D5CA' : '&H40000000';

  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes
Title: ${script.title}

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: CarolinaSafe,Segoe UI,48,${primary},&H000000FF,${outline},${back},1,0,0,0,100,100,0,0,1,4.5,1.5,2,84,84,190,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  const events = [];
  let cursor = 0;
  for (const scene of script.scenes) {
    const start = cursor + 0.12;
    const endOffset = scene.transitionOut === 'none' ? 0.1 : scene.transitionDurationSec;
    const end = Math.max(start + 0.5, cursor + scene.durationSec - endOffset);
    const wrapped = wrapAssLines(scene.subtitle, 30);
    events.push(
      `Dialogue: 0,${formatAssTime(start)},${formatAssTime(end)},CarolinaSafe,,0,0,0,,${wrapped}`,
    );
    cursor += scene.durationSec;
  }

  return `${header}${events.join('\n')}\n`;
}
