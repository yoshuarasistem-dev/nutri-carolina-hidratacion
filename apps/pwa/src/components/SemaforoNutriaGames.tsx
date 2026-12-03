import { ChevronRight, RotateCcw, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  NUTRIA_BREAKFASTS,
  NUTRIA_MOMENTS,
  SEMAFORO_FOODS,
  type SemaforoColor,
  type SemaforoDifficulty,
  type SemaforoFoodItem,
} from '../lib/gamesData.ts';
import type { GamesProgressState } from '../lib/storage.ts';
import { FoodArtSvg } from './FoodArtSvg.tsx';
import { NutriaSvg } from './NutriaSvg.tsx';

interface SemaforoProps {
  gamesProgress: GamesProgressState;
  onUpdateGames: (patch: Partial<GamesProgressState>) => void;
}

const DIFFICULTY_META: Record<SemaforoDifficulty, { label: string; count: number }> = {
  facil: { label: 'Suave', count: 12 },
  medio: { label: 'Medio', count: 14 },
  dificil: { label: 'Reto (con tramposos)', count: 15 },
};

function buildDeck(diff: SemaforoDifficulty): SemaforoFoodItem[] {
  const pool =
    diff === 'facil'
      ? SEMAFORO_FOODS.filter((f) => f.level === 'facil')
      : diff === 'medio'
        ? SEMAFORO_FOODS.filter((f) => f.level === 'facil' || f.level === 'medio')
        : SEMAFORO_FOODS;
  return [...pool].sort(() => Math.random() - 0.5).slice(0, DIFFICULTY_META[diff].count);
}

export function SemaforoGame({ gamesProgress, onUpdateGames }: SemaforoProps) {
  const [difficulty, setDifficulty] = useState<SemaforoDifficulty>('facil');
  const [deck, setDeck] = useState<SemaforoFoodItem[]>(() => buildDeck('facil'));
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lastFeedback, setLastFeedback] = useState<{
    correct: boolean;
    chosen: SemaforoColor;
    item: SemaforoFoodItem;
  } | null>(null);
  const [showGuide, setShowGuide] = useState(false);

  const current = deck[idx];
  const finished = idx >= deck.length;

  const startRound = (diff: SemaforoDifficulty) => {
    setDifficulty(diff);
    setDeck(buildDeck(diff));
    setIdx(0);
    setScore(0);
    setStreak(0);
    setLastFeedback(null);
  };

  const handleAnswer = (chosen: SemaforoColor) => {
    if (!current || lastFeedback) return;
    const correct = chosen === current.color;
    const nextScore = score + (correct ? 1 : 0);
    setScore(nextScore);
    setStreak(correct ? streak + 1 : 0);
    setLastFeedback({ correct, chosen, item: current });
  };

  const handleNext = () => {
    const nextIdx = idx + 1;
    setLastFeedback(null);
    setIdx(nextIdx);
    if (nextIdx >= deck.length) {
      const pct = score / Math.max(1, deck.length);
      const stars = pct >= 0.9 ? 5 : pct >= 0.7 ? 4 : 3;
      const entry = {
        score,
        stars,
        levelLabel: DIFFICULTY_META[difficulty].label,
        dateIso: new Date().toISOString().slice(0, 10),
      };
      const updated = [entry, ...gamesProgress.semaforoBestScores].slice(0, 8);
      onUpdateGames({
        points: gamesProgress.points + score * 5,
        semaforoBestScores: updated,
      });
    }
  };

  const trickyList = useMemo(() => SEMAFORO_FOODS.filter((f) => f.tricky), []);

  return (
    <div className="space-y-6">
      <section className="muse-surface rounded-[28px] p-5 sm:p-7 text-center space-y-4">
        <span className="inline-block bg-[#FCEEF1] text-[#C24968] border border-[#F2C9D2] font-bold text-xs uppercase tracking-wider px-4 py-1.5 rounded-full">
          Frecuencia amable · Sin culpa ni alimentos prohibidos
        </span>
        <h2 className="text-3xl font-bold text-[#2C3524]">
          El semáforo de los alimentos 🚦
        </h2>
        <p className="text-sm text-[#59684E] max-w-xl mx-auto">
          Tú decides cada cuándo va mejor cada alimento en tu semana: <strong>seguido</strong>, <strong>a veces</strong> o <strong>de vez en cuando</strong>. Ningún color significa prohibido.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-left max-w-3xl mx-auto">
          <div className="rounded-2xl bg-[#E8F5E9] border border-[#A5D6A7] p-3 text-xs">
            <strong className="text-[#2E7D32]">🟢 Verde · Seguido</strong>
            <p className="text-[#2C3524] mt-0.5">Alimentos cotidianos de base: casi diario con confianza.</p>
          </div>
          <div className="rounded-2xl bg-[#FFF8D6] border border-[#F0D38E] p-3 text-xs">
            <strong className="text-[#8A5A00]">🟡 Amarillo · A veces</strong>
            <p className="text-[#2C3524] mt-0.5">Cuidando la porción y equilibrio con el resto del plato.</p>
          </div>
          <div className="rounded-2xl bg-[#FCEEF1] border border-[#F2C9D2] p-3 text-xs">
            <strong className="text-[#A23652]">🔴 Rojo · De vez en cuando</strong>
            <p className="text-[#2C3524] mt-0.5">Antojos o ultraprocesados para disfrutar sin regaños.</p>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-2 pt-1">
          {(Object.keys(DIFFICULTY_META) as SemaforoDifficulty[]).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => startRound(d)}
              className={`px-4 py-2 rounded-full text-xs font-bold border cursor-pointer transition ${
                difficulty === d
                  ? 'bg-[#C24968] text-white border-[#C24968]'
                  : 'bg-[#FFFEFA] text-[#2C3524] border-[#E6DCC8]'
              }`}
            >
              {DIFFICULTY_META[d].label} ({DIFFICULTY_META[d].count})
            </button>
          ))}
        </div>
      </section>

      {!finished && current ? (
        <section className="muse-surface rounded-[28px] p-5 sm:p-7 max-w-2xl mx-auto space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <span>
              Alimento {idx + 1} de {deck.length}
            </span>
            <div className="flex gap-2">
              <span className="px-3 py-1 rounded-full bg-[#EEF3E1] text-[#56703A]">⭐ {score} aciertos</span>
              <span className="px-3 py-1 rounded-full bg-[#FFF6E0] text-[#8A5A00]">🔥 {streak}</span>
            </div>
          </div>

          <div className="h-2.5 rounded-full bg-[#EFE7D6] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#8AA86B] to-[#C24968] transition-all duration-300"
              style={{ width: `${Math.round(((idx + (lastFeedback ? 1 : 0)) / deck.length) * 100)}%` }}
            />
          </div>

          <div className="text-center space-y-3 py-2">
            <FoodArtSvg imgKey={current.imgKey} alt={current.name} variant="hero" className="animate-pop" />
            <div>
              {current.tricky && (
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FCEEF1] text-[#C24968] mb-1">
                  ¡Ojo! Alimento tramposo
                </span>
              )}
              <h3 className="text-2xl font-bold text-[#2C3524]">{current.name}</h3>
              <p className="text-xs text-[#59684E]">¿Cada cuándo va mejor en tu semana?</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {(
              [
                { c: 'verde', title: '🟢 Verde', sub: 'Seguido · casi diario', bg: 'hover:bg-[#E8F5E9] border-[#A5D6A7]' },
                { c: 'amarillo', title: '🟡 Amarillo', sub: 'A veces · en porción', bg: 'hover:bg-[#FFF8D6] border-[#F0D38E]' },
                { c: 'rojo', title: '🔴 Rojo', sub: 'De vez en cuando', bg: 'hover:bg-[#FCEEF1] border-[#F2C9D2]' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.c}
                type="button"
                disabled={Boolean(lastFeedback)}
                onClick={() => handleAnswer(btn.c)}
                className={`p-3.5 rounded-2xl border-2 bg-[#FFFEFA] text-center cursor-pointer transition disabled:opacity-60 ${btn.bg}`}
              >
                <span className="block font-display font-bold text-base text-[#2C3524]">{btn.title}</span>
                <span className="block text-[11px] text-[#59684E]">{btn.sub}</span>
              </button>
            ))}
          </div>

          {lastFeedback && (
            <div
              className={`rounded-2xl p-4 space-y-3 border animate-pop ${
                lastFeedback.correct
                  ? 'bg-[#EEF3E1] border-[#B9CBA0]'
                  : 'bg-[#FFF6E0] border-[#EFD9A7]'
              }`}
            >
              <p className="font-bold text-sm text-[#2C3524]">
                {lastFeedback.correct ? '¡Muy bien! ' : 'Buen intento — va en '}
                <strong>{lastFeedback.item.color.toUpperCase()}</strong>
              </p>
              <p className="text-xs text-[#2C3524] leading-relaxed">{lastFeedback.item.tip}</p>
              {lastFeedback.item.fact && (
                <p className="text-[11px] font-semibold text-[#56703A]">📌 {lastFeedback.item.fact}</p>
              )}
              <button
                type="button"
                onClick={handleNext}
                className="w-full py-2.5 rounded-xl bg-[#2C3524] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {idx + 1 >= deck.length ? 'Ver resultado final' : 'Siguiente alimento'}
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      ) : (
        <section className="muse-surface rounded-[28px] p-6 max-w-xl mx-auto text-center space-y-4">
          <p className="text-3xl">🎉 🚦 ⭐</p>
          <h3 className="text-2xl font-bold text-[#2C3524]">
            ¡Terminaste la ronda ({score} de {deck.length})!
          </h3>
          <p className="text-sm text-[#59684E]">
            Recuerda: aprender la frecuencia de cada alimento te da libertad sin culpas.
          </p>
          <button
            type="button"
            onClick={() => startRound(difficulty)}
            className="px-5 py-2.5 rounded-2xl bg-[#C24968] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Jugar otra ronda
          </button>
        </section>
      )}

      {/* Tricky Top Guide */}
      <section className="muse-surface rounded-[24px] p-5 space-y-3">
        <button
          type="button"
          onClick={() => setShowGuide((g) => !g)}
          className="w-full flex items-center justify-between text-left cursor-pointer"
        >
          <span className="font-display font-bold text-base text-[#2C3524] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C24968]" />
            Los {trickyList.length} alimentos que más confunden («¡Tramposos!»)
          </span>
          <span className="text-xs font-bold text-[#C24968]">
            {showGuide ? 'Ocultar' : 'Ver guía'}
          </span>
        </button>
        {showGuide && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            {trickyList.map((t) => (
              <div key={t.id} className="muse-surface-soft rounded-2xl p-3 flex items-start gap-2.5 text-xs">
                <FoodArtSvg imgKey={t.imgKey} alt={t.name} size={52} variant="thumb" />
                <div>
                  <p className="font-bold text-[#2C3524]">
                    {t.name}{' '}
                    <span className="text-[10px] uppercase text-[#C24968]">({t.color})</span>
                  </p>
                  <p className="text-[#59684E] mt-0.5 leading-snug">{t.tip}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

interface NutriaProps {
  gamesProgress: GamesProgressState;
  onUpdateGames: (patch: Partial<GamesProgressState>) => void;
}

export function NutriaDayGame({ gamesProgress, onUpdateGames }: NutriaProps) {
  const [walkSteps, setWalkSteps] = useState(0);
  const currentIdx = gamesProgress.nutriaMomentIndex;
  const doneList = gamesProgress.nutriaDoneMoments;
  const tomorrowList = gamesProgress.nutriaTomorrowMoments;

  const isDayComplete = currentIdx >= NUTRIA_MOMENT_TOTAL();
  const moment = NUTRIA_MOMENTS[Math.min(currentIdx, NUTRIA_MOMENTS.length - 1)];

  function NUTRIA_MOMENT_TOTAL() {
    return NUTRIA_MOMENTS.length;
  }

  const advanceMoment = (markDone: boolean) => {
    const nextDone = markDone ? Array.from(new Set([...doneList, moment.index])) : doneList;
    const nextTomorrow = !markDone ? Array.from(new Set([...tomorrowList, moment.index])) : tomorrowList;
    const nextIdx = currentIdx + 1;
    const finishedNow = nextIdx >= NUTRIA_MOMENTS.length;
    onUpdateGames({
      nutriaMomentIndex: nextIdx,
      nutriaDoneMoments: nextDone,
      nutriaTomorrowMoments: nextTomorrow,
      nutriaCompletedDays: gamesProgress.nutriaCompletedDays + (finishedNow ? 1 : 0),
      points: gamesProgress.points + (markDone ? 10 : 5),
    });
  };

  const restartDay = () => {
    setWalkSteps(0);
    onUpdateGames({
      nutriaMomentIndex: 0,
      nutriaDoneMoments: [],
      nutriaTomorrowMoments: [],
      nutriaSelectedBreakfast: null,
    });
  };

  return (
    <div className="space-y-6">
      <section className="muse-surface rounded-[28px] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="w-full md:w-1/2 space-y-3">
            <span className="inline-block bg-[#EEF3E1] text-[#56703A] border border-[#B9CBA0] font-bold text-xs uppercase tracking-wider px-3.5 py-1 rounded-full">
              11 hábitos cotidianos · Sin culpa
            </span>
            <h2 className="text-3xl font-bold text-[#2C3524]">El día de la nutria 🦦</h2>
            <p className="text-sm text-[#59684E]">
              Acompaña a la nutria de despertar a dormir. Si un hábito se te pasa, lo dejas para mañana sin regaños: la constancia suma, no la perfección.
            </p>
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="px-3 py-1 rounded-full bg-[#FFF6E0] text-[#8A5A00]">
                🕖 {moment.timeLabel}
              </span>
              <span className="px-3 py-1 rounded-full bg-[#EEF3E1] text-[#56703A]">
                ✅ {doneList.length} / {NUTRIA_MOMENTS.length} hábitos
              </span>
              <span className="px-3 py-1 rounded-full bg-[#FCEEF1] text-[#C24968]">
                Ánimo: {moment.mood}
              </span>
            </div>
          </div>
          <div className="w-full md:w-1/2">
            <NutriaSvg variant="scene" className="w-full rounded-[22px] shadow-md" />
          </div>
        </div>

        {/* 11-segment progress bar */}
        <div className="grid grid-cols-11 gap-1.5">
          {NUTRIA_MOMENTS.map((m) => {
            const done = doneList.includes(m.index);
            const skipped = tomorrowList.includes(m.index);
            const active = m.index === currentIdx;
            return (
              <div
                key={m.index}
                title={m.title}
                className={`h-3 rounded-full transition ${
                  done
                    ? 'bg-[#56703A]'
                    : skipped
                      ? 'bg-[#C08A2D]'
                      : active
                        ? 'bg-[#C24968] animate-pulse'
                        : 'bg-[#EFE7D6]'
                }`}
              />
            );
          })}
        </div>
      </section>

      {!isDayComplete ? (
        <section className="muse-surface rounded-[26px] p-5 sm:p-6 max-w-2xl mx-auto space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-12 h-12 rounded-2xl bg-[#FFF6E0] border border-[#EFD9A7] grid place-items-center text-2xl">
              {moment.icon}
            </span>
            <div>
              <p className="text-xs font-bold uppercase text-[#C24968]">
                Momento {moment.index + 1} de {NUTRIA_MOMENTS.length} · {moment.timeLabel}
              </p>
              <h3 className="text-xl font-bold text-[#2C3524]">{moment.title}</h3>
            </div>
          </div>

          <p className="text-sm text-[#2C3524] leading-relaxed">{moment.story}</p>

          {moment.hasBreakfastChoice && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {NUTRIA_BREAKFASTS.map((b) => {
                const picked = gamesProgress.nutriaSelectedBreakfast === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => onUpdateGames({ nutriaSelectedBreakfast: b.id })}
                    className={`p-3 rounded-2xl border text-left flex items-center gap-2.5 cursor-pointer transition ${
                      picked
                        ? 'bg-[#EEF3E1] border-[#56703A]'
                        : 'bg-[#FBF6EC] border-[#E6DCC8]'
                    }`}
                  >
                    <FoodArtSvg imgKey={b.imgKey} alt={b.name} size={54} variant="thumb" />
                    <div>
                      <p className="font-bold text-xs text-[#2C3524]">{b.name}</p>
                      <p className="text-[11px] text-[#59684E] leading-snug">{b.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {moment.hasStepMiniGoal && (
            <div className="muse-cream rounded-2xl p-3.5 space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span>Caminata junto al río: {walkSteps} / 100 pasitos</span>
                <span>{Math.min(100, walkSteps)}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-[#EFE7D6] overflow-hidden">
                <div
                  className="h-full bg-[#56703A] transition-all"
                  style={{ width: `${Math.min(100, walkSteps)}%` }}
                />
              </div>
              <button
                type="button"
                onClick={() => setWalkSteps((w) => Math.min(100, w + 25))}
                className="px-4 py-1.5 rounded-xl bg-[#56703A] text-white text-xs font-bold cursor-pointer"
              >
                +25 pasitos con la nutria
              </button>
            </div>
          )}

          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => advanceMoment(true)}
              className="flex-1 py-3 px-4 rounded-2xl bg-[#56703A] text-white text-xs font-bold hover:opacity-90 cursor-pointer"
            >
              ✓ {moment.actionLabel} (+10 pts)
            </button>
            <button
              type="button"
              onClick={() => advanceMoment(false)}
              className="py-3 px-4 rounded-2xl bg-[#FFFEFA] border border-[#E6DCC8] text-xs font-semibold text-[#59684E] hover:border-[#C08A2D] cursor-pointer"
            >
              Para mañana (sin culpa)
            </button>
          </div>
        </section>
      ) : (
        <section className="muse-surface rounded-[26px] p-6 max-w-xl mx-auto text-center space-y-4">
          <NutriaSvg waving className="w-24 h-24 mx-auto" />
          <h3 className="text-2xl font-bold text-[#2C3524]">
            ¡Cerraste el día con la nutria! 🌙
          </h3>
          <p className="text-sm text-[#59684E]">
            Completaste <strong>{doneList.length}</strong> de {NUTRIA_MOMENTS.length} momentos y dejaste {tomorrowList.length} para intentar mañana. ¡Eso es constancia amable!
          </p>
          <button
            type="button"
            onClick={restartDay}
            className="px-5 py-2.5 rounded-2xl bg-[#C24968] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Empezar un nuevo día
          </button>
        </section>
      )}
    </div>
  );
}
