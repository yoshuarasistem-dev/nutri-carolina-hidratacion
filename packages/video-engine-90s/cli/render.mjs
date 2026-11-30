import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getCapsuleById } from '../src/capsules.ts';
import { PALETTES } from '../src/palettes.ts';
import {
  drawHoneycombBoardBase,
  getTotalCapsuleDuration,
  renderCapsuleFrame,
} from '../src/renderer.ts';
import { generateAssSubtitles } from './gen_ass.mjs';
import { synthesizeCapsuleWav } from './synth_audio.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..', '..');

function registerLocalFonts() {
  const candidates = [
    ['C:\\Windows\\Fonts\\georgia.ttf', 'Georgia'],
    ['C:\\Windows\\Fonts\\georgiab.ttf', 'Georgia'],
    ['C:\\Windows\\Fonts\\segoeui.ttf', 'Segoe UI'],
    ['C:\\Windows\\Fonts\\segoeuib.ttf', 'Segoe UI'],
    ['C:\\Windows\\Fonts\\arial.ttf', 'Arial'],
    ['C:\\Windows\\Fonts\\arialbd.ttf', 'Arial'],
  ];
  for (const [fontPath, family] of candidates) {
    if (fs.existsSync(fontPath)) {
      try {
        GlobalFonts.registerFromPath(fontPath, family);
      } catch {
        // Ignore duplicate registrations
      }
    }
  }
}

async function runFfmpegEncode({
  script,
  themeOverride,
  outputPath,
  voicePath,
  width,
  height,
  fps,
  useNvenc,
  tempDir,
}) {
  const totalSec = getTotalCapsuleDuration(script);
  const totalFrames = Math.round(totalSec * fps);

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  const bgCanvas = createCanvas(width, height);
  const bgCtx = bgCanvas.getContext('2d');
  const palette = PALETTES[themeOverride ?? script.theme];
  drawHoneycombBoardBase(bgCtx, palette, width, height);

  const args = [
    '-y',
    '-f', 'rawvideo',
    '-pix_fmt', 'rgba',
    '-s', `${width}x${height}`,
    '-r', String(fps),
    '-i', 'pipe:0',
    '-i', 'audio_raw.wav',
  ];

  if (voicePath) {
    args.push('-i', path.resolve(voicePath));
    args.push(
      '-filter_complex',
      '[1:a]volume=0.35[bg];[2:a]volume=1.0[vo];[bg][vo]amix=inputs=2:duration=longest:normalize=0,alimiter=level=disabled:limit=0.84:attack=5:release=50[aout]',
    );
  } else {
    args.push(
      '-filter_complex',
      '[1:a]alimiter=level=disabled:limit=0.84:attack=5:release=50[aout]',
    );
  }

  args.push(
    '-map', '0:v:0',
    '-map', '[aout]',
    '-vf', 'ass=subtitles.ass,format=yuv420p',
    '-r', String(fps),
    ...(useNvenc
      ? ['-c:v', 'h264_nvenc', '-preset', 'p5', '-cq', '20']
      : ['-c:v', 'libx264', '-preset', 'medium', '-crf', '19']),
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac',
    '-b:a', '192k',
    '-ar', '48000',
    '-ac', '2',
    '-shortest',
    '-movflags', '+faststart',
    path.resolve(outputPath),
  );

  const proc = spawn('ffmpeg', args, {
    cwd: tempDir,
    stdio: ['pipe', 'ignore', 'pipe'],
  });

  let stderr = '';
  proc.stderr.on('data', (chunk) => {
    stderr += chunk.toString();
  });

  for (let frame = 0; frame < totalFrames; frame++) {
    const tSec = frame / fps;
    renderCapsuleFrame(ctx, script, tSec, {
      width,
      height,
      themeOverride,
      showCanvasSubtitles: false,
      cachedBoardBg: bgCanvas,
    });
    const rawRgba = canvas.data();
    const ok = proc.stdin.write(Buffer.from(rawRgba.buffer, rawRgba.byteOffset, rawRgba.byteLength));
    if (!ok) {
      await once(proc.stdin, 'drain');
    }
  }
  proc.stdin.end();

  const [code] = await once(proc, 'close');
  if (code !== 0) {
    throw new Error(`ffmpeg exited with code ${code}:\n${stderr.slice(-1200)}`);
  }
}

export async function renderCapsuleToMp4({
  id,
  scriptPath,
  out,
  voice,
  theme,
  width = 1080,
  height = 1920,
  fps = 30,
}) {
  registerLocalFonts();
  let script;
  if (scriptPath) {
    const raw = fs.readFileSync(path.resolve(scriptPath), 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.scenes) || parsed.scenes.length === 0) {
      throw new Error(`El archivo JSON no contiene escenas válidas: ${scriptPath}`);
    }
    script = parsed;
  } else {
    script = getCapsuleById(id);
  }
  const absOut = path.resolve(out);
  fs.mkdirSync(path.dirname(absOut), { recursive: true });

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'carolina-90s-'));
  try {
    const assText = generateAssSubtitles(script, theme);
    fs.writeFileSync(path.join(tempDir, 'subtitles.ass'), assText, 'utf8');
    synthesizeCapsuleWav(script, path.join(tempDir, 'audio_raw.wav'));

    try {
      await runFfmpegEncode({
        script,
        themeOverride: theme,
        outputPath: absOut,
        voicePath: voice,
        width,
        height,
        fps,
        useNvenc: true,
        tempDir,
      });
    } catch (err) {
      console.warn(`NVENC unavailable or failed, falling back to libx264: ${err.message}`);
      await runFfmpegEncode({
        script,
        themeOverride: theme,
        outputPath: absOut,
        voicePath: voice,
        width,
        height,
        fps,
        useNvenc: false,
        tempDir,
      });
    }
    return absOut;
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

function parseCliArgs(argv) {
  const opts = { demos: false, id: '', scriptPath: '', out: '', voice: '', theme: undefined };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--demos') opts.demos = true;
    else if (a === '--id') opts.id = argv[++i] ?? '';
    else if (a === '--script') opts.scriptPath = argv[++i] ?? '';
    else if (a === '--out') opts.out = argv[++i] ?? '';
    else if (a === '--voice') opts.voice = argv[++i] ?? '';
    else if (a === '--theme') opts.theme = argv[++i];
  }
  return opts;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.demos) {
    const out1 = path.join(REPO_ROOT, 'output_videos', '01_agua_y_el_20_que_comes_editorial.mp4');
    const out2 = path.join(REPO_ROOT, 'output_videos', '02_mito_cafe_bhi_lcd_neon.mp4');
    console.log('Rendering demo 1 (Editorial Carolina)...');
    await renderCapsuleToMp4({ id: 'agua_y_el_20_que_comes', out: out1 });
    console.log('Saved:', out1);
    console.log('Rendering demo 2 (LCD Neon)...');
    await renderCapsuleToMp4({ id: 'mito_cafe_bhi', out: out2 });
    console.log('Saved:', out2);
  } else if ((args.id || args.scriptPath) && args.out) {
    const res = await renderCapsuleToMp4(args);
    console.log('Saved:', res);
  } else {
    console.error('Usage: node cli/render.mjs --demos  OR  (--id <capsuleId> | --script <file.json>) --out <file.mp4> [--voice <audio>]');
    process.exit(1);
  }
}
