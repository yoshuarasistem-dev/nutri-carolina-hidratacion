import {
  drawHoneycombBoardBase,
  getTotalCapsuleDuration,
  PALETTES,
  renderCapsuleFrame,
  type CapsuleScript,
  type ThemeMode,
} from '@nutri-carolina/video-engine-90s';

export interface RecordedVideoResult {
  blob: Blob;
  extension: 'mp4' | 'webm';
  mimeType: string;
}

function pickSupportedRecorderMime(): { mimeType: string; extension: 'mp4' | 'webm' } {
  const candidates: Array<{ mime: string; ext: 'mp4' | 'webm' }> = [
    { mime: 'video/mp4;codecs=avc1,mp4a', ext: 'mp4' },
    { mime: 'video/mp4', ext: 'mp4' },
    { mime: 'video/webm;codecs=vp9,opus', ext: 'webm' },
    { mime: 'video/webm;codecs=vp8,opus', ext: 'webm' },
    { mime: 'video/webm', ext: 'webm' },
  ];
  for (const c of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(c.mime)) {
      return { mimeType: c.mime, extension: c.ext };
    }
  }
  return { mimeType: 'video/webm', extension: 'webm' };
}

export async function recordCapsuleToVideoBlob(
  script: CapsuleScript,
  themeOverride?: ThemeMode,
  onProgress?: (pct: number) => void,
): Promise<RecordedVideoResult> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Tu navegador/WebView actual no soporta grabación directa; usa "Descargar guion .json" para render 1080p en PC.');
  }

  const width = 720;
  const height = 1280;
  const fps = 30;
  const theme = themeOverride ?? script.theme;
  const totalSec = getTotalCapsuleDuration(script);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No se pudo inicializar Canvas 2D para grabar.');

  const bgCanvas = document.createElement('canvas');
  bgCanvas.width = width;
  bgCanvas.height = height;
  const bgCtx = bgCanvas.getContext('2d');
  if (bgCtx) {
    drawHoneycombBoardBase(bgCtx as never, PALETTES[theme], width, height);
  }

  const videoStream = canvas.captureStream(fps);

  // Add subtle harmonic Web Audio pad so Instagram/TikTok accept the audio track cleanly
  let audioCtx: AudioContext | null = null;
  const combinedStream = new MediaStream(videoStream.getVideoTracks());
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
      const dest = audioCtx.createMediaStreamDestination();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 261.63;
      gain.gain.value = 0.015;
      osc.connect(gain);
      gain.connect(dest);
      osc.start();
      for (const track of dest.stream.getAudioTracks()) {
        combinedStream.addTrack(track);
      }
    }
  } catch {
    // Video-only fallback if AudioContext is restricted
  }

  const { mimeType, extension } = pickSupportedRecorderMime();
  const chunks: Blob[] = [];
  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: 3_500_000,
  });

  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const stopped = new Promise<RecordedVideoResult>((resolve) => {
    recorder.onstop = () => {
      if (audioCtx) audioCtx.close().catch(() => {});
      const blob = new Blob(chunks, { type: mimeType });
      resolve({ blob, extension, mimeType });
    };
  });

  recorder.start(250);

  const startMs = performance.now();
  await new Promise<void>((resolve) => {
    const step = () => {
      const elapsedSec = (performance.now() - startMs) / 1000;
      const clamped = Math.min(totalSec, elapsedSec);
      renderCapsuleFrame(ctx, script, clamped, {
        width,
        height,
        themeOverride: theme,
        showCanvasSubtitles: true,
        cachedBoardBg: bgCanvas,
      });
      onProgress?.(Math.min(100, Math.round((clamped / totalSec) * 100)));

      if (elapsedSec >= totalSec) {
        resolve();
        return;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  recorder.stop();
  return stopped;
}
