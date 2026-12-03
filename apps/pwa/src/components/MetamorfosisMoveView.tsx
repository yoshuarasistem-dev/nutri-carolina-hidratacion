import { Download, Footprints, RotateCcw, Sparkles } from 'lucide-react';
import { useRef, useState } from 'react';
import {
  METAMORFOSIS_TIPS,
  METAMORFOSIS_WEEK_ROUTINES,
} from '../lib/gamesData.ts';
import { renderAchievementCardCanvas } from '../lib/gamification.ts';
import type { GamesProgressState, MovementProgressState } from '../lib/storage.ts';

interface Props {
  firstName: string;
  todayMl: number;
  goalMl: number;
  activeWeekHydrationDays: number;
  streakDays: number;
  movementProgress: MovementProgressState;
  gamesProgress: GamesProgressState;
  whatsappPhone: string;
  onUpdateMovement: (patch: Partial<MovementProgressState>) => void;
}

const WEEKDAY_NAMES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

function getTodayWeekdayIdx(): number {
  const jsDay = new Date().getDay();
  return jsDay === 0 ? 6 : jsDay - 1;
}

export function MetamorfosisMoveView({
  firstName,
  todayMl,
  goalMl,
  activeWeekHydrationDays,
  streakDays,
  movementProgress,
  gamesProgress,
  whatsappPhone,
  onUpdateMovement,
}: Props) {
  const [manualStepsInput, setManualStepsInput] = useState('');
  const [cardNotice, setCardNotice] = useState('');
  const cardCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const todayKey = new Date().toISOString().slice(0, 10);
  const weekdayIdx = getTodayWeekdayIdx();

  // Normalize steps date cleanly if day rolled over
  const effectiveStepsToday =
    movementProgress.stepsDateIso === todayKey ? movementProgress.stepsToday : 0;

  const weeklySteps = movementProgress.stepsByWeekday.map((v, i) =>
    i === weekdayIdx ? effectiveStepsToday : v,
  );
  const stepsPct = Math.min(
    100,
    Math.round((effectiveStepsToday / Math.max(1, movementProgress.dailyStepsGoal)) * 100),
  );
  const kmApprox = ((effectiveStepsToday * 0.75) / 1000).toFixed(2);

  const addSteps = (amount: number) => {
    if (!Number.isFinite(amount) || amount <= 0) return;
    const nextSteps = effectiveStepsToday + amount;
    const nextWeek = [...weeklySteps];
    nextWeek[weekdayIdx] = nextSteps;
    onUpdateMovement({
      stepsToday: nextSteps,
      stepsDateIso: todayKey,
      stepsByWeekday: nextWeek,
    });
  };

  const toggleRoutineDay = (dayId: string) => {
    const tag = `${todayKey.slice(0, 7)}-${dayId}`;
    const already = movementProgress.activeDaysIso.includes(tag);
    const nextDays = already
      ? movementProgress.activeDaysIso.filter((d) => d !== tag)
      : [...movementProgress.activeDaysIso, tag];
    onUpdateMovement({
      activeDaysIso: nextDays,
      totalRoutines: already
        ? Math.max(0, movementProgress.totalRoutines - 1)
        : movementProgress.totalRoutines + 1,
    });
  };

  const completedWeekCount = METAMORFOSIS_WEEK_ROUTINES.filter((r) =>
    movementProgress.activeDaysIso.includes(`${todayKey.slice(0, 7)}-${r.id}`),
  ).length;

  const handleDownloadCard = () => {
    const canvas = cardCanvasRef.current;
    if (!canvas) return;
    renderAchievementCardCanvas(canvas, {
      firstName,
      todayMl,
      goalMl,
      streakDays,
      activeWeekDays: activeWeekHydrationDays,
      movementDaysWeek: Math.min(5, completedWeekCount),
      stepsToday: effectiveStepsToday,
      platesEvaluated: gamesProgress.platesEvaluated,
    });
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `mi-logro-metamorfosis-${todayKey}.png`;
    a.click();
    setCardNotice('¡Tarjeta 1080×1080 descargada! Ya puedes compartirla en tu historia de Instagram o WhatsApp.');
    setTimeout(() => setCardNotice(''), 4500);
  };

  const shareText = `¡Avancé a mi ritmo en B.E.B.E.R. & Metamorfosis! Llevo ${effectiveStepsToday.toLocaleString('es-MX')} pasos hoy, ${todayMl} mL sumados a mi hidratación y ${completedWeekCount}/5 rutinas esta semana. Con @nutriologacarolinaa 💚`;

  return (
    <div className="space-y-6">
      {/* Deep Navy-Teal-Berry Metamorfosis Hero */}
      <section
        className="rounded-[28px] p-6 sm:p-8 text-white relative overflow-hidden border border-[#D8B454]/45 shadow-xl space-y-4"
        style={{
          background:
            'linear-gradient(128deg, #050F2E 0%, #0A2A5E 34%, #0B4F8A 62%, #0369A1 82%, #7C2D52 100%)',
        }}
      >
        <div
          className="absolute -right-14 -top-14 w-52 h-52 rounded-full bg-[#38BDF8]/20 pointer-events-none"
          aria-hidden="true"
        />
        <span className="inline-block px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold">
          🦋 Metamorfosis · Grupo de movimiento Lun a Vie
        </span>
        <h2 className="font-editorial text-3xl sm:text-4xl font-black text-white relative z-10">
          Muévete a tu ritmo, sin báscula
        </h2>
        <p className="text-sm text-[#D7ECE8] max-w-xl relative z-10">
          Meta amable: <strong>5 días por semana</strong>. Un día de descanso nunca borra tu racha; aquí celebramos la constancia real.
        </p>
        <div className="flex flex-wrap gap-2 relative z-10 text-xs font-bold">
          <span className="px-3 py-1 rounded-full bg-white/15 border border-white/20">
            🗓️ {completedWeekCount}/5 rutinas marcadas
          </span>
          <span className="px-3 py-1 rounded-full bg-white/15 border border-white/20">
            👟 {effectiveStepsToday.toLocaleString('es-MX')} pasos hoy
          </span>
          <span className="px-3 py-1 rounded-full bg-white/15 border border-white/20">
            ✨ {movementProgress.totalRoutines} sesiones totales
          </span>
        </div>
      </section>

      {/* Lun-Vie Friendly Routines */}
      <section className="muse-surface rounded-[26px] p-5 sm:p-6 space-y-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#0369A1]">
            Rutinas de la semana
          </span>
          <h3 className="text-xl font-bold text-[#2C3524]">Marca tu movimiento de hoy</h3>
          <p className="text-xs text-[#59684E]">
            Sábado y domingo son de descanso amable o caminata tranquila al sol.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {METAMORFOSIS_WEEK_ROUTINES.map((r) => {
            const done = movementProgress.activeDaysIso.includes(`${todayKey.slice(0, 7)}-${r.id}`);
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => toggleRoutineDay(r.id)}
                className={`p-4 rounded-2xl border-2 text-left transition cursor-pointer space-y-1.5 ${
                  done
                    ? 'bg-[#EEF3E1] border-[#56703A] shadow-sm'
                    : 'bg-[#FFFEFA] border-[#E6DCC8] hover:border-[#0369A1]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E0F2FE] text-[#0369A1]">
                    {r.dayShort} · {r.durationMin} min
                  </span>
                  <span className="text-sm font-bold text-[#56703A]">
                    {done ? '✓ Hecho' : 'Marcar'}
                  </span>
                </div>
                <p className="font-bold text-sm text-[#2C3524]">{r.title}</p>
                <p className="text-xs text-[#59684E]">{r.focus}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step Counter + Weekly Chart */}
      <section className="muse-surface rounded-[26px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#C08A2D]">
              Pasos diarios
            </span>
            <div className="flex items-baseline gap-3">
              <span className="font-editorial text-4xl font-black text-[#A8740D]">
                {effectiveStepsToday.toLocaleString('es-MX')}
              </span>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#2C3524] text-[#FFFEFA]">
                ~{kmApprox} km · {stepsPct}%
              </span>
            </div>
          </div>

          <label className="text-xs font-semibold text-[#59684E] flex items-center gap-2">
            <span>Meta:</span>
            <select
              value={movementProgress.dailyStepsGoal}
              onChange={(e) => onUpdateMovement({ dailyStepsGoal: Number(e.target.value) })}
              className="rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] px-3 py-1.5 text-xs font-bold text-[#2C3524]"
            >
              <option value={5000}>5,000 pasos</option>
              <option value={8000}>8,000 pasos</option>
              <option value={10000}>10,000 pasos</option>
            </select>
          </label>
        </div>

        <div className="h-3 rounded-full bg-[#EFE7D6] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#C08A2D] to-[#C24968] transition-all duration-500"
            style={{ width: `${stepsPct}%` }}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {[100, 250, 500, 1000].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => addSteps(val)}
              className="px-3.5 py-2 rounded-full bg-[#FBF6EC] border border-[#E6DCC8] hover:border-[#C08A2D] text-xs font-bold text-[#2C3524] cursor-pointer"
            >
              +{val.toLocaleString('es-MX')} pasos
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <input
            type="number"
            min={1}
            max={60000}
            value={manualStepsInput}
            onChange={(e) => setManualStepsInput(e.target.value)}
            placeholder="Ej. 1500"
            aria-label="Sumar pasos manuales"
            className="w-36 rounded-xl bg-[#FFFEFA] border border-[#E6DCC8] px-3 py-2 text-xs text-[#2C3524]"
          />
          <button
            type="button"
            onClick={() => {
              const num = Number(manualStepsInput);
              if (Number.isFinite(num) && num > 0) {
                addSteps(Math.min(60000, Math.round(num)));
                setManualStepsInput('');
              }
            }}
            className="px-4 py-2 rounded-xl bg-[#0369A1] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Footprints className="w-3.5 h-3.5" />
            Sumar
          </button>
          <button
            type="button"
            onClick={() => {
              const nextWeek = [...weeklySteps];
              nextWeek[weekdayIdx] = 0;
              onUpdateMovement({ stepsToday: 0, stepsDateIso: todayKey, stepsByWeekday: nextWeek });
            }}
            className="px-3 py-2 rounded-xl bg-[#F5EEDF] text-[#59684E] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar hoy
          </button>
        </div>

        {/* 7-day steps bar chart */}
        <div className="grid grid-cols-7 gap-2 items-end h-28 pt-4 border-b-2 border-[#E6DCC8]">
          {weeklySteps.map((val, i) => {
            const barPct = Math.max(6, Math.min(100, Math.round((val / Math.max(1, movementProgress.dailyStepsGoal)) * 100)));
            const isToday = i === weekdayIdx;
            return (
              <div key={WEEKDAY_NAMES[i]} className="flex flex-col items-center justify-end h-full gap-1">
                <div
                  className={`w-full max-w-[34px] rounded-t-lg transition-all duration-500 ${
                    isToday ? 'bg-[#C24968]' : 'bg-[#C08A2D]'
                  }`}
                  style={{ height: `${barPct}%` }}
                  title={`${WEEKDAY_NAMES[i]}: ${val} pasos`}
                />
                <span className="text-[11px] font-bold text-[#59684E]">{WEEKDAY_NAMES[i]}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Suggestions & Canvas Achievement Card */}
      <section className="muse-surface rounded-[26px] p-5 sm:p-6 space-y-4">
        <h3 className="text-lg font-bold text-[#2C3524] flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#56703A]" />
          Sugerencias amables de tu nutrióloga
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {METAMORFOSIS_TIPS.map((tip) => (
            <div key={tip.title} className="muse-surface-soft rounded-2xl p-3.5 flex gap-3 items-start text-xs">
              <span className="text-xl leading-none">{tip.icon}</span>
              <div>
                <p className="font-bold text-[#2C3524]">{tip.title}</p>
                <p className="text-[#59684E] mt-0.5 leading-snug">{tip.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section
        className="rounded-[26px] p-6 text-white space-y-3 border border-[#D8B454]/40 shadow-lg"
        style={{ background: 'linear-gradient(135deg, #0A2A5E 0%, #0B4F8A 60%, #7C2D52 100%)' }}
      >
        <p className="text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
          Comparte tu avance
        </p>
        <h3 className="font-editorial text-2xl font-bold text-white">
          Descarga tu tarjeta de logro 1080×1080
        </h3>
        <p className="text-xs text-[#CFE9E4] max-w-xl">
          Genera tu imagen lista para Instagram Stories o compártela directo al WhatsApp del grupo (sin mostrar peso corporal).
        </p>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleDownloadCard}
            className="px-4 py-2.5 rounded-full bg-[#C24968] hover:bg-[#A23652] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer shadow"
          >
            <Download className="w-4 h-4" />
            Descargar tarjeta PNG
          </button>
          <a
            href={`https://wa.me/${whatsappPhone}?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-full bg-[#0E7C40] text-white text-xs font-bold inline-flex items-center gap-2 hover:opacity-90"
          >
            Compartir por WhatsApp
          </a>
        </div>
        {cardNotice && <p className="text-xs font-semibold text-[#FDE68A]">{cardNotice}</p>}
        <canvas ref={cardCanvasRef} className="hidden" aria-hidden="true" />
      </section>
    </div>
  );
}
