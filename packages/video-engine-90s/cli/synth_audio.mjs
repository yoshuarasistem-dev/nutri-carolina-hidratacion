import fs from 'node:fs';

const SAMPLE_RATE = 48000;
const CHANNELS = 2;

function clamp16(val) {
  const s = Math.max(-1, Math.min(1, val));
  return s < 0 ? Math.round(s * 32768) : Math.round(s * 32767);
}

// Deterministic pseudo-random generator for clean reproducible foley noise
function createRng(seed = 1342535) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s / 0xffffffff) * 2 - 1;
  };
}

export function synthesizeCapsuleWav(script, outputPath) {
  const totalSec = script.scenes.reduce((acc, s) => acc + s.durationSec, 0);
  const totalSamples = Math.ceil(totalSec * SAMPLE_RATE);
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);
  const rng = createRng();

  // Soft warm ambient chord pad (C major 9 / F major 9 gentle alternation per scene)
  const chordRoots = [261.63, 293.66, 220.0, 174.61];
  let sceneStartSec = 0;

  script.scenes.forEach((scene, sIdx) => {
    const startIdx = Math.floor(sceneStartSec * SAMPLE_RATE);
    const endIdx = Math.min(
      totalSamples,
      Math.floor((sceneStartSec + scene.durationSec) * SAMPLE_RATE),
    );
    const root = chordRoots[sIdx % chordRoots.length];
    const freqs = [root, root * 1.25, root * 1.5, root * 1.875];

    // 1. Subtle harmonic bed + tactile stylus micro-grain during drawing phase
    const drawEndIdx = Math.min(
      endIdx,
      startIdx + Math.floor(scene.drawDurationSec * SAMPLE_RATE),
    );

    let lpNoise = 0;
    let prevNoise = 0;
    for (let i = startIdx; i < endIdx; i++) {
      const tGlobal = i / SAMPLE_RATE;
      const tLocal = (i - startIdx) / SAMPLE_RATE;
      const envFadeIn = Math.min(1, tLocal / 0.25);
      const envFadeOut = Math.min(1, (endIdx - i) / (SAMPLE_RATE * 0.25));
      const env = envFadeIn * envFadeOut;

      let pad = 0;
      for (let f = 0; f < freqs.length; f++) {
        pad += Math.sin(2 * Math.PI * freqs[f] * tGlobal + f * 0.35);
      }
      pad = (pad / freqs.length) * 0.042 * env;

      // Subtle tactile stylus brush grain while drawing
      let stylus = 0;
      if (i < drawEndIdx) {
        const raw = rng();
        lpNoise = lpNoise * 0.85 + raw * 0.15;
        const bp = lpNoise - prevNoise * 0.6;
        prevNoise = lpNoise;
        const tickMod = 0.5 + 0.5 * Math.sin(2 * Math.PI * 14 * tLocal);
        stylus = bp * 0.045 * tickMod;
      }

      left[i] += pad + stylus * 0.9;
      right[i] += pad + stylus * 1.1;
    }

    // 2. Scene transition foley (90s magnetic bar wipe OR LCD crystal pulse)
    if (scene.transitionOut !== 'none' && scene.transitionDurationSec > 0) {
      const transDur = scene.transitionDurationSec;
      const transStartIdx = Math.max(
        startIdx,
        endIdx - Math.floor(transDur * SAMPLE_RATE),
      );
      const transLen = endIdx - transStartIdx;

      if (
        scene.transitionOut === 'magnetic_wipe_lr' ||
        scene.transitionOut === 'magnetic_wipe_rl'
      ) {
        let z1 = 0;
        let z2 = 0;
        for (let k = 0; k < transLen; k++) {
          const p = k / Math.max(1, transLen);
          const idx = transStartIdx + k;
          const window = Math.sin(Math.PI * p);
          const n = rng();
          // Filtered mechanical glide ("shhhhk")
          z1 = z1 * 0.72 + n * 0.28;
          z2 = z2 * 0.9 + z1 * 0.1;
          const whoosh = (z1 - z2) * 0.24 * window;
          const mechanicalHum = Math.sin(2 * Math.PI * (180 + p * 90) * (k / SAMPLE_RATE)) * 0.03 * window;
          const panL = scene.transitionOut === 'magnetic_wipe_lr' ? 1 - p * 0.6 : 0.4 + p * 0.6;
          const panR = 1.4 - panL;
          left[idx] += (whoosh + mechanicalHum) * panL;
          right[idx] += (whoosh + mechanicalHum) * panR;
        }
      } else if (scene.transitionOut === 'lcd_pulse') {
        for (let k = 0; k < transLen; k++) {
          const p = k / Math.max(1, transLen);
          const idx = transStartIdx + k;
          const decay = Math.exp(-p * 9.5);
          const blip =
            Math.sin(2 * Math.PI * (920 - p * 340) * (k / SAMPLE_RATE)) *
            0.14 *
            decay;
          left[idx] += blip;
          right[idx] += blip;
        }
      }
    }

    sceneStartSec += scene.durationSec;
  });

  // Encode standard 48 kHz 16-bit PCM WAV header + samples
  const dataBytes = totalSamples * CHANNELS * 2;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20); // PCM format
  buf.writeUInt16LE(CHANNELS, 22);
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * CHANNELS * 2, 28);
  buf.writeUInt16LE(CHANNELS * 2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);

  let offset = 44;
  for (let i = 0; i < totalSamples; i++) {
    buf.writeInt16LE(clamp16(left[i]), offset);
    buf.writeInt16LE(clamp16(right[i]), offset + 2);
    offset += 4;
  }

  fs.writeFileSync(outputPath, buf);
  return { totalSec, totalSamples };
}
