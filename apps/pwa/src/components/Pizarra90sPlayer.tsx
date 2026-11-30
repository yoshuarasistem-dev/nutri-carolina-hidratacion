import {
  drawHoneycombBoardBase,
  getTotalCapsuleDuration,
  locateSceneAtTime,
  PALETTES,
  renderCapsuleFrame,
  type CapsuleScript,
  type ThemeMode,
} from '@nutri-carolina/video-engine-90s';
import { Pause, Play, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

interface Props {
  script: CapsuleScript;
}

function playSubtleFoley(kind: 'wipe' | 'pulse') {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);

    if (kind === 'pulse') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(760, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.16);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.19);
    } else {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(340, now + 0.35);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.4);
    }
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 500);
  } catch {
    // Audio optional
  }
}

export function Pizarra90sPlayer({ script }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgCacheRef = useRef<{ theme: ThemeMode; canvas: HTMLCanvasElement } | null>(null);
  const lastSceneIdxRef = useRef<number>(0);

  const [theme, setTheme] = useState<ThemeMode>(script.theme);
  const [playing, setPlaying] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [timeSec, setTimeSec] = useState(0);

  const totalDuration = useMemo(() => getTotalCapsuleDuration(script), [script]);

  useEffect(() => {
    setTheme(script.theme);
    setTimeSec(0);
    setPlaying(true);
    lastSceneIdxRef.current = 0;
  }, [script]);

  // Pre-build cached honeycomb background whenever theme changes
  useEffect(() => {
    const off = document.createElement('canvas');
    off.width = 540;
    off.height = 960;
    const octx = off.getContext('2d');
    if (octx) {
      drawHoneycombBoardBase(octx as never, PALETTES[theme], 540, 960);
      bgCacheRef.current = { theme, canvas: off };
    }
  }, [theme]);

  useEffect(() => {
    let rafId = 0;
    let prevTs = performance.now();

    const paint = (nowTs: number) => {
      const dt = Math.min(0.1, (nowTs - prevTs) / 1000);
      prevTs = nowTs;

      if (playing) {
        setTimeSec((prev) => {
          const next = prev + dt;
          return next >= totalDuration ? 0 : next;
        });
      }
      rafId = requestAnimationFrame(paint);
    };

    if (playing) {
      rafId = requestAnimationFrame(paint);
    }
    return () => cancelAnimationFrame(rafId);
  }, [playing, totalDuration]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cached =
      bgCacheRef.current && bgCacheRef.current.theme === theme
        ? bgCacheRef.current.canvas
        : undefined;

    renderCapsuleFrame(ctx, script, timeSec, {
      width: 540,
      height: 960,
      themeOverride: theme,
      showCanvasSubtitles: true,
      cachedBoardBg: cached,
    });

    const { sceneIndex, scene } = locateSceneAtTime(script, timeSec);
    if (sceneIndex !== lastSceneIdxRef.current) {
      const prevScene = script.scenes[lastSceneIdxRef.current];
      lastSceneIdxRef.current = sceneIndex;
      if (soundOn && prevScene && prevScene.transitionOut !== 'none') {
        playSubtleFoley(prevScene.transitionOut === 'lcd_pulse' ? 'pulse' : 'wipe');
      }
    } else if (soundOn && scene.transitionOut === 'none' && timeSec < 0.05) {
      lastSceneIdxRef.current = 0;
    }
  }, [script, theme, timeSec, soundOn]);

  const jumpToScene = (idx: number) => {
    let acc = 0;
    for (let i = 0; i < idx; i++) {
      acc += script.scenes[i].durationSec;
    }
    lastSceneIdxRef.current = idx;
    setTimeSec(acc);
  };

  const { sceneIndex } = locateSceneAtTime(script, timeSec);

  return (
    <div className="bg-[#FFFDF9] border border-[#E3D5CA] rounded-3xl p-4 sm:p-5 space-y-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#9B3653]">
            {script.category}
          </span>
          <h3 className="text-lg font-bold text-[#242024]">{script.title}</h3>
        </div>

        <div className="inline-flex rounded-xl bg-[#FAF6F0] p-1 border border-[#E3D5CA]">
          <button
            type="button"
            onClick={() => setTheme('editorial_carolina')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
              theme === 'editorial_carolina'
                ? 'bg-[#9B3653] text-white'
                : 'text-[#6A5E63] hover:text-[#242024]'
            }`}
          >
            Pizarra 90s
          </button>
          <button
            type="button"
            onClick={() => setTheme('lcd_neon')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
              theme === 'lcd_neon'
                ? 'bg-[#1B202A] text-[#38E8E1]'
                : 'text-[#6A5E63] hover:text-[#242024]'
            }`}
          >
            LCD Neón
          </button>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-[320px] aspect-[9/16] rounded-2xl overflow-hidden border border-[#E3D5CA] shadow-md bg-[#FAF6F0]">
        <canvas
          ref={canvasRef}
          width={540}
          height={960}
          className="w-full h-full block"
          aria-label={`Animación educativa: ${script.title}`}
        />
      </div>

      <div className="space-y-3">
        <input
          type="range"
          min={0}
          max={totalDuration}
          step={0.05}
          value={timeSec}
          onChange={(e) => setTimeSec(Number(e.target.value))}
          aria-label="Línea de tiempo de la cápsula"
          className="w-full accent-[#9B3653]"
        />

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#9B3653] text-white text-xs font-semibold hover:bg-[#822B44] cursor-pointer"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? 'Pausar' : 'Reproducir'}
            </button>
            <button
              type="button"
              onClick={() => {
                setTimeSec(0);
                setPlaying(true);
              }}
              className="p-2 rounded-xl border border-[#E3D5CA] text-[#6A5E63] hover:text-[#242024] cursor-pointer"
              title="Reiniciar"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              className="p-2 rounded-xl border border-[#E3D5CA] text-[#6A5E63] hover:text-[#242024] cursor-pointer"
              title={soundOn ? 'Silenciar efecto borrador' : 'Activar efecto borrador'}
            >
              {soundOn ? <Volume2 className="w-3.5 h-3.5 text-[#9B3653]" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {script.scenes.map((sc, idx) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => jumpToScene(idx)}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                  idx === sceneIndex
                    ? 'bg-[#F4E2EA] text-[#9B3653]'
                    : 'bg-[#FAF6F0] text-[#6A5E63]'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>

        <p className="text-[11px] text-[#6A5E63] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#7B9652] shrink-0" />
          <span>{script.clinicalTag} · Formato ligero en vivo (&lt;30 KB)</span>
        </p>
      </div>
    </div>
  );
}
