import { getArtworkComposition } from './artwork.ts';
import { PALETTES, resolveStrokeColor } from './palettes.ts';
import type {
  BoardBadge,
  CapsuleScene,
  CapsuleScript,
  PaletteSpec,
  PerforatedNode,
  Point2D,
  RenderOptions,
  VectorStroke,
} from './types.ts';

interface Ctx2D {
  save(): void;
  restore(): void;
  clearRect(x: number, y: number, w: number, h: number): void;
  fillRect(x: number, y: number, w: number, h: number): void;
  strokeRect(x: number, y: number, w: number, h: number): void;
  rect(x: number, y: number, w: number, h: number): void;
  beginPath(): void;
  closePath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  arc(x: number, y: number, r: number, start: number, end: number, ccw?: boolean): void;
  quadraticCurveTo(cpx: number, cpy: number, x: number, y: number): void;
  clip(): void;
  fill(): void;
  stroke(): void;
  fillText(text: string, x: number, y: number): void;
  measureText(text: string): { width: number };
  drawImage(img: unknown, dx: number, dy: number, dw?: number, dh?: number): void;
  createLinearGradient?(x0: number, y0: number, x1: number, y1: number): {
    addColorStop(offset: number, color: string): void;
  };
  fillStyle: unknown;
  strokeStyle: unknown;
  lineWidth: number;
  lineCap: string;
  lineJoin: string;
  font: string;
  textAlign: string;
  textBaseline: string;
  globalAlpha: number;
  shadowBlur: number;
  shadowColor: string;
  setLineDash(segments: number[]): void;
}

export function wrapLinesBalanced(text: string, maxChars = 30): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = '';

  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);

  if (lines.length === 2) {
    const total = words.join(' ');
    if (total.length > maxChars && lines[0].length - lines[1].length > 10) {
      // Re-balance two lines closer to equal width
      const mid = Math.ceil(total.length / 2);
      let bestIdx = -1;
      let bestDiff = Infinity;
      let acc = 0;
      for (let i = 0; i < words.length - 1; i++) {
        acc += words[i].length + (i > 0 ? 1 : 0);
        const rightLen = total.length - acc - 1;
        if (acc <= maxChars && rightLen <= maxChars) {
          const diff = Math.abs(acc - mid);
          if (diff < bestDiff) {
            bestDiff = diff;
            bestIdx = i;
          }
        }
      }
      if (bestIdx >= 0) {
        return [
          words.slice(0, bestIdx + 1).join(' '),
          words.slice(bestIdx + 1).join(' '),
        ];
      }
    }
  }
  return lines;
}

export function getTotalCapsuleDuration(script: CapsuleScript): number {
  return script.scenes.reduce((sum, s) => sum + s.durationSec, 0);
}

export function locateSceneAtTime(
  script: CapsuleScript,
  timeSec: number,
): { sceneIndex: number; scene: CapsuleScene; localTime: number } {
  const total = getTotalCapsuleDuration(script);
  const clamped = Math.max(0, Math.min(total - 0.0001, timeSec));
  let acc = 0;
  for (let i = 0; i < script.scenes.length; i++) {
    const s = script.scenes[i];
    if (clamped < acc + s.durationSec || i === script.scenes.length - 1) {
      return { sceneIndex: i, scene: s, localTime: Math.max(0, clamped - acc) };
    }
    acc += s.durationSec;
  }
  const last = script.scenes[script.scenes.length - 1];
  return { sceneIndex: script.scenes.length - 1, scene: last, localTime: last.durationSec };
}

function roundedRectPath(
  ctx: Ctx2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function drawHoneycombBoardBase(
  ctx: Ctx2D,
  palette: PaletteSpec,
  width: number,
  height: number,
): void {
  const scale = width / 1080;
  ctx.fillStyle = palette.outerBg;
  ctx.fillRect(0, 0, width, height);

  // Outer bezel frame (Magna Doodle / LCD Tablet inspired)
  const bezelX = 48 * scale;
  const bezelY = 72 * scale;
  const bezelW = width - 96 * scale;
  const bezelH = height - 420 * scale;
  roundedRectPath(ctx, bezelX, bezelY, bezelW, bezelH, 46 * scale);
  ctx.fillStyle = palette.bezelFill;
  ctx.fill();
  ctx.lineWidth = Math.max(2, 4 * scale);
  ctx.strokeStyle = palette.bezelStroke;
  ctx.stroke();

  // Inner drawing board
  const boardX = 76 * scale;
  const boardY = 136 * scale;
  const boardW = width - 152 * scale;
  const boardH = bezelH - 156 * scale;
  roundedRectPath(ctx, boardX, boardY, boardW, boardH, 30 * scale);
  ctx.fillStyle = palette.boardBg;
  ctx.fill();

  // Subtle honeycomb dot-matrix grid inside the board
  ctx.save();
  roundedRectPath(ctx, boardX, boardY, boardW, boardH, 30 * scale);
  ctx.clip();

  const stepX = 20 * scale;
  const stepY = 17.5 * scale;
  const dotR = Math.max(1.2, 2.2 * scale);
  ctx.fillStyle = palette.hexDotColor;
  let row = 0;
  for (let y = boardY + 10 * scale; y < boardY + boardH; y += stepY) {
    const offset = row % 2 === 0 ? 0 : stepX * 0.5;
    for (let x = boardX + 8 * scale + offset; x < boardX + boardW; x += stepX) {
      ctx.beginPath();
      ctx.arc(x, y, dotR, 0, Math.PI * 2);
      ctx.fill();
    }
    row++;
  }
  ctx.restore();

  // Inner crisp bezel line
  roundedRectPath(ctx, boardX, boardY, boardW, boardH, 30 * scale);
  ctx.lineWidth = Math.max(1.5, 2.5 * scale);
  ctx.strokeStyle = palette.bezelStroke;
  ctx.stroke();
}

function drawPolylineProgress(
  ctx: Ctx2D,
  pts: Point2D[],
  progress: number,
  stageX: number,
  stageY: number,
  stageW: number,
  stageH: number,
  stroke: VectorStroke,
  palette: PaletteSpec,
  scale: number,
  pulsePhase: number,
): Point2D | null {
  if (pts.length < 2 || progress <= 0) return null;

  const mapped = pts.map((p) => ({
    x: stageX + p.x * stageW,
    y:
      stageY +
      (p.y + (stroke.pulseAmp ? Math.sin(pulsePhase * 3 + p.x * 10) * stroke.pulseAmp : 0)) *
        stageH,
  }));

  const segLens: number[] = [];
  let totalLen = 0;
  for (let i = 1; i < mapped.length; i++) {
    const d = Math.hypot(mapped[i].x - mapped[i - 1].x, mapped[i].y - mapped[i - 1].y);
    segLens.push(d);
    totalLen += d;
  }
  if (totalLen <= 0.001) return null;

  const targetLen = totalLen * Math.min(1, progress);
  const drawPts: Point2D[] = [mapped[0]];
  let acc = 0;
  let tip: Point2D = mapped[0];

  for (let i = 0; i < segLens.length; i++) {
    const segLen = segLens[i];
    if (acc + segLen <= targetLen) {
      drawPts.push(mapped[i + 1]);
      acc += segLen;
      tip = mapped[i + 1];
    } else {
      const ratio = (targetLen - acc) / Math.max(0.0001, segLen);
      const interp = {
        x: mapped[i].x + (mapped[i + 1].x - mapped[i].x) * ratio,
        y: mapped[i].y + (mapped[i + 1].y - mapped[i].y) * ratio,
      };
      drawPts.push(interp);
      tip = interp;
      break;
    }
  }

  const midNorm = pts[Math.floor(pts.length / 2)];
  const col = resolveStrokeColor(palette, stroke.colorKey, midNorm.x, midNorm.y);

  ctx.save();
  if (palette.glowBlur > 0) {
    ctx.shadowBlur = palette.glowBlur * scale;
    ctx.shadowColor = col;
  }
  ctx.strokeStyle = col;
  ctx.lineWidth = Math.max(2, stroke.width * scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (stroke.dashed) {
    ctx.setLineDash([12 * scale, 10 * scale]);
  }
  ctx.beginPath();
  ctx.moveTo(drawPts[0].x, drawPts[0].y);
  for (let i = 1; i < drawPts.length; i++) {
    ctx.lineTo(drawPts[i].x, drawPts[i].y);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Quantized dot-matrix beads along the stroke (Magna Doodle tactile effect)
  const spacing = (stroke.dotSpacing ?? 18) * scale;
  if (spacing > 0) {
    ctx.fillStyle = col;
    let distSinceDot = 0;
    for (let i = 1; i < drawPts.length; i++) {
      const dx = drawPts[i].x - drawPts[i - 1].x;
      const dy = drawPts[i].y - drawPts[i - 1].y;
      const seg = Math.hypot(dx, dy);
      let cur = spacing - distSinceDot;
      while (cur <= seg) {
        const r = cur / Math.max(0.001, seg);
        const bx = drawPts[i - 1].x + dx * r;
        const by = drawPts[i - 1].y + dy * r;
        ctx.beginPath();
        ctx.arc(bx, by, Math.max(1.5, stroke.width * 0.48 * scale), 0, Math.PI * 2);
        ctx.fill();
        cur += spacing;
      }
      distSinceDot = (distSinceDot + seg) % spacing;
    }
  }
  ctx.restore();

  return progress < 0.99 ? tip : null;
}

function drawPerforatedNode(
  ctx: Ctx2D,
  node: PerforatedNode,
  drawProgress: number,
  pulseTime: number,
  stageX: number,
  stageY: number,
  stageW: number,
  stageH: number,
  palette: PaletteSpec,
  scale: number,
): void {
  if (drawProgress < node.appearAt) return;
  const local = Math.min(1, (drawProgress - node.appearAt) / 0.14);
  const pop = easeOutBack(local);
  const breath = node.pulse ? 1 + Math.sin(pulseTime * 3.5 + node.x * 5) * 0.045 : 1;

  const cx = stageX + node.x * stageW;
  const cy = stageY + node.y * stageH;
  const r = node.radius * Math.min(stageW, stageH) * pop * breath;
  const col = resolveStrokeColor(palette, node.colorKey, node.x, node.y);

  ctx.save();
  if (palette.glowBlur > 0) {
    ctx.shadowBlur = palette.glowBlur * 1.2 * scale;
    ctx.shadowColor = col;
  }
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(2, r), 0, Math.PI * 2);
  ctx.fill();

  // Inner perforated center hole matching the reference node diagram
  const holeR = r * (node.holeRatio ?? 0.34);
  if (holeR > 1.2) {
    ctx.shadowBlur = 0;
    ctx.fillStyle = palette.boardBg;
    ctx.beginPath();
    ctx.arc(cx, cy, holeR, 0, Math.PI * 2);
    ctx.fill();
  }

  if (node.label && local > 0.45) {
    ctx.shadowBlur = 0;
    ctx.globalAlpha = Math.min(1, (local - 0.45) * 2);
    ctx.font = `600 ${Math.round(25 * scale)}px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const labelY = cy + r + 10 * scale;
    const textW = ctx.measureText(node.label).width;
    const padX = 14 * scale;
    roundedRectPath(
      ctx,
      cx - textW / 2 - padX,
      labelY - 4 * scale,
      textW + padX * 2,
      36 * scale,
      14 * scale,
    );
    ctx.fillStyle = palette.subtitleBoxBg;
    ctx.fill();
    ctx.lineWidth = Math.max(1, 1.5 * scale);
    ctx.strokeStyle = palette.bezelStroke;
    ctx.stroke();

    ctx.fillStyle = palette.textPrimary;
    ctx.fillText(node.label, cx, labelY + 2 * scale);
  }
  ctx.restore();
}

function drawBadge(
  ctx: Ctx2D,
  badge: BoardBadge,
  drawProgress: number,
  stageX: number,
  stageY: number,
  stageW: number,
  stageH: number,
  palette: PaletteSpec,
  scale: number,
): void {
  if (drawProgress < badge.appearAt) return;
  const alpha = Math.min(1, (drawProgress - badge.appearAt) / 0.14);
  const cx = stageX + badge.x * stageW;
  const cy = stageY + badge.y * stageH;
  const toneColor =
    badge.tone === 'neutral'
      ? palette.colors.ink
      : palette.colors[badge.tone];

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `700 ${Math.round(27 * scale)}px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif`;
  const w = ctx.measureText(badge.text).width + 44 * scale;
  const h = 54 * scale;
  roundedRectPath(ctx, cx - w / 2, cy - h / 2, w, h, 27 * scale);
  ctx.fillStyle = badge.tone === 'alert' ? '#C93B3B' : palette.subtitleBoxBg;
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, 2.5 * scale);
  ctx.strokeStyle = badge.tone === 'alert' ? '#C93B3B' : toneColor;
  ctx.stroke();

  ctx.fillStyle = badge.tone === 'alert' ? '#FFFFFF' : palette.textPrimary;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badge.text, cx, cy + 1 * scale);
  ctx.restore();
}

function drawTopBezelHeader(
  ctx: Ctx2D,
  script: CapsuleScript,
  sceneIndex: number,
  palette: PaletteSpec,
  width: number,
  scale: number,
): void {
  const boardX = 76 * scale;
  const boardW = width - 152 * scale;
  const bezelTop = 72 * scale;

  ctx.save();
  ctx.font = `700 ${Math.round(24 * scale)}px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif`;
  const brandText = '@nutriologacarolinaa';
  const pillW = ctx.measureText(brandText).width + 36 * scale;
  roundedRectPath(ctx, boardX + 12 * scale, bezelTop + 13 * scale, pillW, 38 * scale, 19 * scale);
  ctx.fillStyle = palette.headerPillBg;
  ctx.fill();
  ctx.fillStyle = palette.headerPillText;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(brandText, boardX + 30 * scale, bezelTop + 33 * scale);

  const totalScenes = script.scenes.length;
  for (let i = 0; i < totalScenes; i++) {
    const dx = boardX + boardW - (totalScenes - i) * 26 * scale;
    const dy = bezelTop + 32 * scale;
    ctx.beginPath();
    ctx.arc(dx, dy, i === sceneIndex ? 7 * scale : 5 * scale, 0, Math.PI * 2);
    ctx.fillStyle = i <= sceneIndex ? palette.bezelAccent : palette.bezelStroke;
    ctx.fill();
  }
  ctx.restore();
}

function drawSceneHeaderText(
  ctx: Ctx2D,
  scene: CapsuleScene,
  palette: PaletteSpec,
  width: number,
  scale: number,
): void {
  const innerTop = 172 * scale;
  ctx.save();
  ctx.font = `700 ${Math.round(23 * scale)}px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif`;
  ctx.fillStyle = palette.headerPillText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(scene.kicker.toUpperCase(), width / 2, innerTop);

  ctx.font = `700 ${Math.round(48 * scale)}px "Fraunces", "Georgia", serif`;
  ctx.fillStyle = palette.textPrimary;
  const headLines = wrapLinesBalanced(scene.headline, 24);
  headLines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, innerTop + 38 * scale + idx * 56 * scale);
  });
  ctx.restore();
}

function drawBottomControls(
  ctx: Ctx2D,
  palette: PaletteSpec,
  width: number,
  height: number,
  scale: number,
  wipeMode: 'magnetic_wipe_lr' | 'magnetic_wipe_rl' | 'lcd_pulse' | 'none',
  wipeProgress: number,
): void {
  const bezelY = 72 * scale;
  const bezelH = height - 420 * scale;
  const boardX = 76 * scale;
  const boardY = 136 * scale;
  const boardW = width - 152 * scale;
  const boardH = bezelH - 156 * scale;
  const trackY = bezelY + bezelH - 46 * scale;

  ctx.save();
  if (palette.id === 'editorial_carolina') {
    // 90s Magna Doodle horizontal eraser track + tactile slider knob
    const trackX = boardX + 60 * scale;
    const trackW = boardW - 120 * scale;
    roundedRectPath(ctx, trackX, trackY - 7 * scale, trackW, 14 * scale, 7 * scale);
    ctx.fillStyle = palette.sliderTrackBg;
    ctx.fill();

    let knobNorm = 0.08;
    if (wipeMode === 'magnetic_wipe_lr') {
      knobNorm = wipeProgress;
    } else if (wipeMode === 'magnetic_wipe_rl') {
      knobNorm = 1 - wipeProgress;
    }
    const knobX = trackX + knobNorm * trackW;

    // If wiping, render the vertical magnetic bar sweeping across the inner board!
    if (
      (wipeMode === 'magnetic_wipe_lr' || wipeMode === 'magnetic_wipe_rl') &&
      wipeProgress > 0 &&
      wipeProgress < 1
    ) {
      const barX = boardX + knobNorm * boardW;
      ctx.save();
      roundedRectPath(ctx, boardX, boardY, boardW, boardH, 30 * scale);
      ctx.clip();

      // Cleared trailing side (revealing clean honeycomb already drawn behind or wiping cleanly)
      ctx.fillStyle = palette.bezelAccent;
      roundedRectPath(ctx, barX - 10 * scale, boardY, 20 * scale, boardH, 8 * scale);
      ctx.fill();
      ctx.fillStyle = palette.sliderKnobAccent;
      ctx.fillRect(barX - 2 * scale, boardY + 14 * scale, 4 * scale, boardH - 28 * scale);
      ctx.restore();
    }

    // Physical slider knob
    ctx.beginPath();
    ctx.arc(knobX, trackY, 24 * scale, 0, Math.PI * 2);
    ctx.fillStyle = palette.sliderKnobFill;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(knobX, trackY, 10 * scale, 0, Math.PI * 2);
    ctx.fillStyle = palette.sliderKnobAccent;
    ctx.fill();
  } else {
    // LCD Tablet Erase Button at bottom center (matching 71I7MV1oNeL._AC_.jpg)
    const btnX = width / 2;
    const btnY = trackY;
    const pulseScale =
      wipeMode === 'lcd_pulse' && wipeProgress > 0
        ? 1 + Math.sin(wipeProgress * Math.PI) * 0.25
        : 1;

    if (wipeMode === 'lcd_pulse' && wipeProgress > 0) {
      ctx.globalAlpha = (1 - wipeProgress) * 0.7;
      ctx.beginPath();
      ctx.arc(btnX, btnY, (28 + wipeProgress * 36) * scale, 0, Math.PI * 2);
      ctx.strokeStyle = palette.sliderKnobAccent;
      ctx.lineWidth = 3 * scale;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.beginPath();
    ctx.arc(btnX, btnY, 24 * scale * pulseScale, 0, Math.PI * 2);
    ctx.fillStyle = palette.sliderTrackBg;
    ctx.fill();
    ctx.lineWidth = 2.5 * scale;
    ctx.strokeStyle = palette.bezelAccent;
    ctx.stroke();

    // Minimal trash/spark icon inside LCD button
    ctx.strokeStyle = palette.textPrimary;
    ctx.lineWidth = 2 * scale;
    ctx.strokeRect(btnX - 7 * scale, btnY - 6 * scale, 14 * scale, 14 * scale);
    ctx.beginPath();
    ctx.moveTo(btnX - 10 * scale, btnY - 8 * scale);
    ctx.lineTo(btnX + 10 * scale, btnY - 8 * scale);
    ctx.stroke();

    // If magnetic wipe used on LCD mode, sweep bright phosphor bar
    if (
      (wipeMode === 'magnetic_wipe_lr' || wipeMode === 'magnetic_wipe_rl') &&
      wipeProgress > 0 &&
      wipeProgress < 1
    ) {
      const dirX = wipeMode === 'magnetic_wipe_lr' ? wipeProgress : 1 - wipeProgress;
      const barX = boardX + dirX * boardW;
      ctx.save();
      roundedRectPath(ctx, boardX, boardY, boardW, boardH, 30 * scale);
      ctx.clip();
      ctx.shadowBlur = 18 * scale;
      ctx.shadowColor = '#38E8E1';
      ctx.fillStyle = '#38E8E1';
      ctx.fillRect(barX - 4 * scale, boardY, 8 * scale, boardH);
      ctx.restore();
    }
  }
  ctx.restore();
}

export function renderCapsuleFrame(
  rawCtx: unknown,
  script: CapsuleScript,
  timeSec: number,
  options: RenderOptions,
): void {
  const ctx = rawCtx as Ctx2D;
  const { width, height } = options;
  const scale = width / 1080;
  const theme = options.themeOverride ?? script.theme;
  const palette = PALETTES[theme];

  // 1. Background honeycomb board (cached when available)
  if (options.cachedBoardBg) {
    ctx.drawImage(options.cachedBoardBg, 0, 0, width, height);
  } else {
    drawHoneycombBoardBase(ctx, palette, width, height);
  }

  const { sceneIndex, scene, localTime } = locateSceneAtTime(script, timeSec);
  const comp = getArtworkComposition(scene.artwork, scene.variant);

  const transDur = scene.transitionOut === 'none' ? 0 : scene.transitionDurationSec;
  const transStart = Math.max(scene.drawDurationSec, scene.durationSec - transDur);
  const isTransitioning = transDur > 0 && localTime >= transStart;
  const transProgress = isTransitioning
    ? Math.min(1, (localTime - transStart) / transDur)
    : 0;
  const wipeEased = easeInOutCubic(transProgress);

  const drawProgress = Math.min(1, localTime / Math.max(0.2, scene.drawDurationSec));

  // Inner drawing board coordinates
  const bezelH = height - 420 * scale;
  const boardX = 76 * scale;
  const boardY = 136 * scale;
  const boardW = width - 152 * scale;
  const boardH = bezelH - 156 * scale;

  const stageX = boardX + 36 * scale;
  const stageY = boardY + 180 * scale;
  const stageW = boardW - 72 * scale;
  const stageH = boardH - 208 * scale;

  // Draw top bezel branding & scene indicators outside inner board clip
  drawTopBezelHeader(ctx, script, sceneIndex, palette, width, scale);

  // Clip scene artwork to board & apply wipe clipping if magnetic wipe active
  ctx.save();
  roundedRectPath(ctx, boardX, boardY, boardW, boardH, 30 * scale);
  ctx.clip();

  if (isTransitioning && scene.transitionOut === 'magnetic_wipe_lr') {
    const clearX = boardX + wipeEased * boardW;
    ctx.beginPath();
    ctx.rect(clearX, boardY, boardW - (clearX - boardX), boardH);
    ctx.clip();
  } else if (isTransitioning && scene.transitionOut === 'magnetic_wipe_rl') {
    const remainW = (1 - wipeEased) * boardW;
    ctx.beginPath();
    ctx.rect(boardX, boardY, remainW, boardH);
    ctx.clip();
  } else if (isTransitioning && scene.transitionOut === 'lcd_pulse') {
    // Brief liquid-crystal flicker + ghosting fade out
    const flashAlpha = Math.max(0, 1 - transProgress * 1.4);
    ctx.globalAlpha = flashAlpha;
  }

  // Draw scene kicker & headline inside board
  drawSceneHeaderText(ctx, scene, palette, width, scale);

  // Draw strokes progressively and track active stylus tip
  let activeTip: Point2D | null = null;
  for (const stroke of comp.strokes) {
    if (drawProgress < stroke.appearStart) continue;
    const span = Math.max(0.05, stroke.appearEnd - stroke.appearStart);
    const localP = Math.min(1, (drawProgress - stroke.appearStart) / span);
    const tip = drawPolylineProgress(
      ctx,
      stroke.points,
      localP,
      stageX,
      stageY,
      stageW,
      stageH,
      stroke,
      palette,
      scale,
      localTime,
    );
    if (tip) activeTip = tip;
  }

  // Animated falling water drops (if present)
  if (comp.animatedDrops && drawProgress > 0.35) {
    for (const drop of comp.animatedDrops) {
      const cycle = ((localTime * 0.9 + drop.phaseOffset) % 1);
      const dx = stageX + drop.x * stageW;
      const dy = stageY + (drop.yStart + (drop.yEnd - drop.yStart) * cycle) * stageH;
      ctx.save();
      ctx.fillStyle = palette.colors[drop.colorKey];
      ctx.beginPath();
      ctx.arc(dx, dy, 8 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Draw perforated nodes
  for (const node of comp.nodes) {
    drawPerforatedNode(
      ctx,
      node,
      drawProgress,
      localTime,
      stageX,
      stageY,
      stageW,
      stageH,
      palette,
      scale,
    );
  }

  // Draw board bottom badge
  for (const badge of comp.badges) {
    drawBadge(ctx, badge, drawProgress, stageX, stageY, stageW, stageH, palette, scale);
  }

  // Draw stylus tip while actively drawing
  if (activeTip && drawProgress < 0.98 && !isTransitioning) {
    ctx.save();
    ctx.fillStyle = palette.bezelAccent;
    ctx.beginPath();
    ctx.arc(activeTip.x, activeTip.y, 8 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = palette.boardBg;
    ctx.lineWidth = 2.5 * scale;
    ctx.stroke();
    ctx.restore();
  }

  // LCD screen flash overlay on lcd_pulse
  if (isTransitioning && scene.transitionOut === 'lcd_pulse' && transProgress < 0.35) {
    ctx.save();
    ctx.globalAlpha = (1 - transProgress / 0.35) * 0.18;
    ctx.fillStyle = '#38E8E1';
    ctx.fillRect(boardX, boardY, boardW, boardH);
    ctx.restore();
  }

  ctx.restore(); // end board clip

  // Draw physical 90s wiper bar or LCD pulse button
  drawBottomControls(
    ctx,
    palette,
    width,
    height,
    scale,
    isTransitioning ? scene.transitionOut : 'none',
    wipeEased,
  );

  // Optional in-canvas subtitles (used in PWA interactive player; CLI uses libass ASS file!)
  if (options.showCanvasSubtitles !== false) {
    const lines = wrapLinesBalanced(scene.subtitle, 30);
    if (lines.length > 0) {
      ctx.save();
      const subFontSize = Math.round(33 * scale);
      ctx.font = `600 ${subFontSize}px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif`;
      const maxLineW = Math.max(...lines.map((l) => ctx.measureText(l).width));
      const boxW = Math.min(width - 140 * scale, maxLineW + 64 * scale);
      const lineH = 44 * scale;
      const boxH = lines.length * lineH + 28 * scale;
      const boxY = height - 235 * scale - boxH / 2;

      roundedRectPath(ctx, (width - boxW) / 2, boxY, boxW, boxH, 22 * scale);
      ctx.fillStyle = palette.subtitleBoxBg;
      ctx.fill();
      ctx.lineWidth = Math.max(1.5, 2 * scale);
      ctx.strokeStyle = palette.subtitleBoxStroke;
      ctx.stroke();

      ctx.fillStyle = palette.subtitleText;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      lines.forEach((line, idx) => {
        const ly = boxY + 18 * scale + lineH * (idx + 0.5);
        ctx.fillText(line, width / 2, ly);
      });
      ctx.restore();
    }
  }
}

// Helper for callers needing polyfill-free type
export type { Ctx2D };
