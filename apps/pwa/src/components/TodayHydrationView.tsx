import { CAPSULE_SCRIPTS, type CapsuleScript } from '@nutri-carolina/video-engine-90s';
import {
  AlertCircle,
  Bell,
  BookOpen,
  CloudSun,
  Coffee,
  Droplets,
  Film,
  Info,
  Plus,
  Sparkles,
  Trash2,
  Utensils,
} from 'lucide-react';
import { useState } from 'react';
import { COURSE_LESSONS, type CourseProgress } from '../lib/courseGraph.ts';
import {
  computeGentleWeekProgress,
  computeGlobalBadges,
} from '../lib/gamification.ts';
import {
  BEVERAGE_CATALOG,
  summarizeHydrationDay,
  type BeverageDefinition,
  type HydrationEvent,
} from '../lib/physiology.ts';
import type { GamesProgressState, MovementProgressState } from '../lib/storage.ts';
import { MEXICO_CITIES, type WeatherContext } from '../lib/weatherClient.ts';

interface Props {
  firstName: string;
  goalMl: number;
  allEvents: HydrationEvent[];
  todayEvents: HydrationEvent[];
  selectedCityId: string;
  weather: WeatherContext | null;
  onChangeCity: (cityId: string) => void;
  onLogDrink: (bev: BeverageDefinition, ml: number) => void;
  onUndoDrink: (eventId: string) => void;
  onOpenCapsule: (script: CapsuleScript) => void;
  courseProgress: CourseProgress;
  gamesProgress: GamesProgressState;
  movementProgress: MovementProgressState;
  onOpenCourse: () => void;
  onOpenGames: () => void;
}

const PORTION_OPTIONS = [150, 200, 250, 355, 500];

const DRINK_EMOJI: Record<string, string> = {
  agua_natural: '💧',
  agua_mineral: '🫧',
  te_infusion: '🍵',
  cafe_negro: '☕',
  leche: '🥛',
  sro_suero: '⚡',
  bebida_isotonica: '🍋',
  jugo_refresco_contexto: '🧃',
  agua_sabor_sin_azucar: '🥒',
};

export function TodayHydrationView({
  firstName,
  goalMl,
  allEvents,
  todayEvents,
  selectedCityId,
  weather,
  onChangeCity,
  onLogDrink,
  onUndoDrink,
  onOpenCapsule,
  courseProgress,
  gamesProgress,
  movementProgress,
  onOpenCourse,
  onOpenGames,
}: Props) {
  const [selectedBev, setSelectedBev] = useState<BeverageDefinition>(BEVERAGE_CATALOG[0]);
  const [customMl, setCustomMl] = useState<number>(BEVERAGE_CATALOG[0].defaultMl);
  const [showNotifPreview, setShowNotifPreview] = useState(false);
  const [floatingNotice, setFloatingNotice] = useState<string | null>(null);

  const summary = summarizeHydrationDay(todayEvents);
  const progressPct = Math.min(100, Math.round((summary.totalFluidMl / Math.max(1, goalMl)) * 100));
  const dailyCapsule = CAPSULE_SCRIPTS[0];

  const weekSummary = computeGentleWeekProgress(allEvents, goalMl);
  const badges = computeGlobalBadges({
    activeEventsCount: allEvents.filter((e) => e.deletedAt === null).length,
    streakDays: weekSummary.gentleStreakDays,
    visitedLessonsCount: courseProgress.visitedLessons.length,
    evalCompleted: courseProgress.evaluationCompleted,
    gamesProgress,
    movementProgress,
  });

  const handleSelectBev = (bev: BeverageDefinition) => {
    setSelectedBev(bev);
    setCustomMl(bev.defaultMl);
  };

  const handleTriggerPreviewNotice = () => {
    const msg = '💧 Momento amable: revisa cómo sientes tu sed y suma un sorbo si lo necesitas.';
    setFloatingNotice(msg);
    setTimeout(() => setFloatingNotice(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Gentle lock-screen-safe floating toast preview (AUD-09) */}
      {floatingNotice && (
        <div
          role="status"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[min(420px,92vw)] rounded-[22px] bg-[#0A2A5E]/95 text-white border border-white/20 p-3.5 shadow-2xl animate-notif flex items-start gap-3"
        >
          <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#38BDF8] to-[#0369A1] grid place-items-center shrink-0 text-lg">
            💧
          </span>
          <div className="text-xs space-y-0.5 flex-1">
            <div className="flex justify-between text-[#BAE6FD] font-semibold">
              <span>B.E.B.E.R. · AHORA</span>
              <button
                type="button"
                onClick={() => setFloatingNotice(null)}
                className="underline cursor-pointer"
              >
                Cerrar
              </button>
            </div>
            <p className="font-bold text-sm text-white">Pausa hidratante con calma</p>
            <p className="text-[#E0F2FE] leading-snug">{floatingNotice}</p>
          </div>
        </div>
      )}

      {/* Hero Card with Signature Metamorfosis Animated Bottle (Zero weight, zero guilt) */}
      <section className="muse-surface rounded-[28px] p-5 sm:p-7 overflow-hidden relative">
        <div className="flex flex-col md:flex-row items-center gap-6">
          {/* Animated large Metamorfosis bottle */}
          <div className="flex flex-col items-center shrink-0">
            <div className="bottle-shell" role="img" aria-label={`Botella de hidratación al ${progressPct}%`}>
              <div
                className="bottle-water"
                style={{ height: `${Math.max(6, progressPct)}%` }}
              />
              <div
                className="muse-bottle-marks absolute right-2.5 top-8 bottom-4 flex flex-col justify-between text-[10px] font-bold text-[#0A2A5E]/60 z-10 text-right pointer-events-none"
                aria-hidden="true"
              >
                <span>100%</span>
                <span>75%</span>
                <span>50%</span>
                <span>25%</span>
              </div>
              <div className="absolute inset-0 z-10 grid place-items-center pointer-events-none">
                <div className="px-3 py-1 rounded-full bg-[#FFFEFA]/85 shadow-sm border border-[#E6DCC8]/70">
                  <span className="font-editorial text-2xl font-black text-[#0A2A5E]">
                    {progressPct}%
                  </span>
                </div>
              </div>
            </div>
            <p className="text-[11px] font-semibold text-[#0369A1] mt-2 text-center">
              tu botella de hoy, a tu ritmo
            </p>
          </div>

          {/* Warm Muse editorial copy + progress stats */}
          <div className="flex-1 space-y-4 w-full">
            <div className="space-y-1.5 text-center md:text-left">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide uppercase px-3.5 py-1 rounded-full bg-[#EEF3E1] text-[#56703A] border border-[#B9CBA0]">
                <Droplets className="w-3.5 h-3.5" />
                Hidratación consciente · Sin báscula ni culpa
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#2C3524]">
                {firstName
                  ? `Hola, ${firstName} — ¿qué le sumamos hoy?`
                  : '¿Qué le sumamos hoy a tu hidratación?'}
              </h2>
              <p className="text-sm text-[#59684E]">
                Hoy llevas{' '}
                <strong className="text-[#C24968] font-bold">{summary.totalFluidMl} mL</strong> sumados
                {' '}(referencia orientativa: <strong>{goalMl} mL</strong> descontando ~20% de agua en alimentos).
              </p>
            </div>

            {/* Racha amable banner inspired by Metamorfosis */}
            <div className="rounded-[18px] muse-cream p-3.5 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#FCEEF1] border border-[#F2C9D2] grid place-items-center text-2xl shrink-0">
                🔥
              </div>
              <div className="text-xs space-y-0.5">
                <p className="font-bold text-sm text-[#2C3524]">
                  {weekSummary.headline}
                </p>
                <p className="text-[#59684E]">{weekSummary.subline}</p>
              </div>
            </div>

            {/* 7-day Weekdots */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[#59684E] mb-1.5">
                <span>Tu semana hidratada</span>
                <span>{weekSummary.activeWeekDays} / 7 días con registro</span>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {weekSummary.weekSlots.map((slot) => (
                  <div key={slot.dateIso} className="text-center">
                    <div
                      className={`h-9 rounded-xl flex items-center justify-center text-xs font-bold border-2 transition ${
                        slot.hasActivity
                          ? 'bg-[#0369A1] border-[#0369A1] text-white shadow-sm'
                          : slot.isToday
                            ? 'bg-[#FFF6E0] border-dashed border-[#C24968] text-[#C24968]'
                            : 'bg-[#F5EEDF] border-dashed border-[#E6DCC8] text-[#59684E]'
                      }`}
                      title={`${slot.label}: ${slot.totalMl} mL`}
                    >
                      {slot.hasActivity ? '✓' : slot.isToday ? 'Hoy' : ''}
                    </div>
                    <span className="text-[11px] font-semibold text-[#59684E] mt-1 block">
                      {slot.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Gentle renal ceiling guardrail (>850 mL in 60 min — AUD-01) */}
            {summary.hourlyRateWarning && (
              <div className="rounded-2xl bg-[#FFF6E0] border border-[#EFD9A7] p-3.5 flex items-start gap-2.5 text-xs text-[#6B4E12]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#C08A2D]" />
                <div>
                  <strong>Pausa amable ({summary.last60MinMl} mL en la última hora):</strong> el cuerpo aprovecha mejor sorbos espaciados (~0.7–1.0 L/h cómodo en reposo). Descansa un rato y escucha tu sed.
                </div>
              </div>
            )}

            {/* On-demand coarse city weather context (no continuous GPS — AUD-07) */}
            <div className="pt-2 border-t border-[#EFE7D6] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#59684E]">
              <div className="flex items-center gap-2">
                <CloudSun className="w-4 h-4 text-[#C08A2D] shrink-0" />
                <span>
                  {weather
                    ? `${weather.cityLabel}: ${weather.tempC}°C · ${weather.note}`
                    : 'Contexto climático por ciudad'}
                </span>
              </div>
              <select
                aria-label="Ciudad de referencia"
                value={selectedCityId}
                onChange={(e) => onChangeCity(e.target.value)}
                className="rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] px-3 py-1.5 text-xs font-semibold text-[#2C3524]"
              >
                {MEXICO_CITIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            {weather && (
              <p className="text-[10px] text-[#59684E]/80">{weather.attribution}</p>
            )}
          </div>
        </div>
      </section>

      {/* Tactile Beverage Cards (Factor 1:1 BHI Maughan 2016 — AUD-03) */}
      <section className="muse-surface rounded-[26px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xl font-bold text-[#2C3524]">
              Sumar bebida <span className="text-[#C24968]">(Hidratación 1:1)</span>
            </h3>
            <p className="text-xs text-[#59684E]">
              Todas las bebidas cotidianas suman 1:1 en volumen de agua (Maughan 2016), con contexto neutro sobre azúcares y cafeína.
            </p>
          </div>
          <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#EEF3E1] text-[#56703A] border border-[#B9CBA0]">
            Leche y SRO: mayor retención aguda
          </span>
        </div>

        {/* Rich 1-Tap Drink Tiles (Metamorfosis tactile card rhythm) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {BEVERAGE_CATALOG.slice(0, 4).map((bev) => (
            <button
              key={bev.id}
              type="button"
              onClick={() => onLogDrink(bev, bev.defaultMl)}
              className="flex flex-col items-start gap-1.5 p-3.5 rounded-[18px] bg-[#FBF6EC] hover:bg-[#FCEEF1] border border-[#E6DCC8] hover:border-[#C24968]/60 shadow-sm transition text-left cursor-pointer group"
            >
              <div className="w-full flex items-center justify-between">
                <span className="text-2xl leading-none" aria-hidden="true">
                  {DRINK_EMOJI[bev.id] ?? '🥤'}
                </span>
                <span className="text-xs font-bold text-[#C24968] bg-[#FFFEFA] px-2 py-0.5 rounded-full border border-[#F2C9D2] inline-flex items-center gap-0.5">
                  <Plus className="w-3 h-3 group-hover:scale-110 transition" />
                  +{bev.defaultMl} mL
                </span>
              </div>
              <span className="text-sm font-bold text-[#2C3524] leading-tight">{bev.label}</span>
              <span className="text-[11px] text-[#59684E]">Factor 1:1</span>
            </button>
          ))}
        </div>

        {/* Full BHI Catalog Selector + Diabetes/RI Neutral Context */}
        <div className="space-y-2.5 pt-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#59684E]">
            O elige cualquier bebida y porción exacta
          </p>
          <div className="flex flex-wrap gap-1.5">
            {BEVERAGE_CATALOG.map((bev) => {
              const active = bev.id === selectedBev.id;
              return (
                <button
                  key={bev.id}
                  type="button"
                  onClick={() => handleSelectBev(bev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                    active
                      ? 'bg-[#56703A] text-white border-[#56703A] shadow-sm'
                      : 'bg-[#FFFEFA] text-[#2C3524] border-[#E6DCC8] hover:border-[#8AA86B]'
                  }`}
                >
                  <span aria-hidden="true">{DRINK_EMOJI[bev.id] ?? '🥤'}</span>
                  {bev.label}
                </button>
              );
            })}
          </div>

          <div className="rounded-[20px] muse-surface-soft p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <Coffee className="w-4 h-4 text-[#C24968]" />
                <span className="font-bold text-sm text-[#2C3524]">{selectedBev.label}</span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#0369A1]">
                  Factor 1:1
                </span>
                {selectedBev.retentionBadge && (
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EEF3E1] text-[#56703A]">
                    {selectedBev.retentionBadge}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-start gap-2 text-xs text-[#2C3524]">
              <Info className="w-4 h-4 text-[#0369A1] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p>{selectedBev.diabetesContextNote}</p>
                {selectedBev.caffeineContextNote && (
                  <p className="text-[#59684E]">{selectedBev.caffeineContextNote}</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap gap-1.5">
                {PORTION_OPTIONS.map((ml) => (
                  <button
                    key={ml}
                    type="button"
                    onClick={() => setCustomMl(ml)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                      customMl === ml
                        ? 'bg-[#2C3524] text-white border-[#2C3524]'
                        : 'bg-[#FFFEFA] text-[#2C3524] border-[#E6DCC8]'
                    }`}
                  >
                    {ml} mL
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onLogDrink(selectedBev, customMl)}
                className="px-5 py-2.5 rounded-2xl bg-[#C24968] hover:bg-[#A23652] text-white text-xs font-bold shadow-md cursor-pointer transition"
              >
                Agregar +{customMl} mL
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Playful Insignias Showcase + Metamorfosis Phone Notification Preview */}
      <section className="muse-surface rounded-[26px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-[#2C3524]">🏅 Tus insignias de bienestar</h3>
            <p className="text-xs text-[#59684E]">
              Se desbloquean explorando bebidas, platos SMAE, el día de la nutria y movimiento sin culpa.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowNotifPreview((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold bg-[#E0F2FE] text-[#0369A1] hover:opacity-90 cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5" />
            {showNotifPreview ? 'Ocultar vista de recordatorio' : 'Vista previa de recordatorio'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`rounded-2xl p-3 text-center border transition ${
                b.earned
                  ? 'muse-cream opacity-100 shadow-sm'
                  : 'bg-[#F5EEDF]/60 border-[#EFE7D6] opacity-55 grayscale'
              }`}
            >
              <span className="text-2xl block leading-tight">{b.earned ? b.icon : '🔒'}</span>
              <span className="block font-bold text-xs text-[#2C3524] mt-1 leading-tight">
                {b.name}
              </span>
              <span className="block text-[10px] text-[#59684E] mt-0.5 leading-snug">
                {b.earned ? '¡Lograda!' : b.desc}
              </span>
            </div>
          ))}
        </div>

        {showNotifPreview && (
          <div className="rounded-[22px] muse-ocean p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-bold text-sm text-[#0A2A5E]">
                  Recordatorio discreto (respetando tu privacidad en pantalla bloqueada)
                </p>
                <p className="text-xs text-[#0369A1]">
                  Nunca muestra volumen en mL ni datos clínicos en notificaciones de sistema.
                </p>
              </div>
              <button
                type="button"
                onClick={handleTriggerPreviewNotice}
                className="px-4 py-2 rounded-full bg-[#0369A1] text-white text-xs font-bold cursor-pointer hover:bg-[#0A2A5E]"
              >
                Probar aviso suave aquí
              </button>
            </div>
            <div className="max-w-xs mx-auto rounded-[32px] bg-[#05070F] p-3 shadow-xl border-2 border-[#2A3350]">
              <div className="rounded-[24px] bg-gradient-to-br from-[#0A2A5E] via-[#0B4F8A] to-[#155E75] p-4 text-white space-y-3">
                <div className="w-20 h-1 rounded-full bg-white/30 mx-auto" />
                <div className="text-center">
                  <p className="font-editorial text-3xl font-black leading-none">9:41</p>
                  <p className="text-[11px] text-[#CFE3F7] mt-1">Pausa cotidiana</p>
                </div>
                <div className="rounded-2xl bg-[#101626]/90 border border-white/15 p-3 flex gap-2.5 items-start">
                  <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#38BDF8] to-[#0369A1] grid place-items-center shrink-0">
                    💧
                  </span>
                  <div className="text-[11px] leading-snug">
                    <p className="text-[#AEBAD5] font-semibold">B.E.B.E.R. · ahora</p>
                    <p className="font-bold text-white text-xs">Momento hidratante amable</p>
                    <p className="text-[#DBE4F5]">Escucha tu sed y tómate un sorbo con calma.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Spotlight Launchers: Plato & Juegos + Cápsulas 90s + Mini-Curso */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <section className="rounded-[26px] bg-gradient-to-br from-[#FCEEF1] via-[#FFF6E0] to-[#EEF3E1] border border-[#E6DCC8] p-5 flex flex-col justify-between gap-3 shadow-sm">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#C24968]">
              <Sparkles className="w-3.5 h-3.5" />
              Juegos Muse de Carolina
            </span>
            <h3 className="text-lg font-bold text-[#2C3524]">
              Arma tu plato SMAE, Semáforo, Nutria y Metamorfosis
            </h3>
            <p className="text-xs text-[#59684E]">
              Aprende combinaciones con vitamina C + hierro, semáforo sin culpa y rutinas a tu ritmo.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenGames}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[#C24968] text-white text-xs font-bold hover:bg-[#A23652] cursor-pointer shadow-sm"
          >
            <Utensils className="w-4 h-4" />
            Entrar a Plato y Juegos
          </button>
        </section>

        <section className="rounded-[26px] muse-pink p-5 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#C24968]">
              Cápsula Pizarra 90s del día
            </span>
            <h3 className="text-lg font-bold text-[#2C3524]">{dailyCapsule.title}</h3>
            <p className="text-xs text-[#59684E]">{dailyCapsule.clinicalTag}</p>
          </div>
          <button
            type="button"
            onClick={() => onOpenCapsule(dailyCapsule)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[#2C3524] text-white text-xs font-bold hover:opacity-90 cursor-pointer"
          >
            <Film className="w-4 h-4 text-[#F2C9D2]" />
            Ver animación
          </button>
        </section>

        <section className="rounded-[26px] muse-sage p-5 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#56703A]">
              Mini-curso paso a paso (
              {courseProgress.visitedLessons.length + (courseProgress.evaluationCompleted ? 1 : 0)}/
              {COURSE_LESSONS.length + 1})
            </span>
            <h3 className="text-lg font-bold text-[#2C3524]">Aprende hidratación sin culpa</h3>
            <p className="text-xs text-[#59684E]">
              Micro-lecciones de 2 min + evaluación práctica «Tu camino».
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCourse}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[#56703A] text-white text-xs font-bold hover:opacity-90 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            {courseProgress.lastLessonId ? 'Continuar mini-curso' : 'Comenzar mini-curso'}
          </button>
        </section>
      </div>

      {/* Append-only timeline with soft delete (tombstone) */}
      <section className="muse-surface rounded-[26px] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#2C3524]">Bitácora de hoy</h3>
          <span className="text-xs text-[#59684E] font-semibold">
            {summary.activeEvents.length} registro(s)
          </span>
        </div>

        {summary.activeEvents.length === 0 ? (
          <p className="text-xs text-[#59684E] py-3">
            Aún no registras bebidas hoy. Toca cualquier tarjeta de arriba cuando te apetezca.
          </p>
        ) : (
          <ul className="divide-y divide-[#EFE7D6]">
            {[...summary.activeEvents].reverse().map((ev) => {
              const hhmm = new Date(ev.timestampUtc).toLocaleTimeString('es-MX', {
                hour: '2-digit',
                minute: '2-digit',
              });
              return (
                <li key={ev.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg" aria-hidden="true">
                      {DRINK_EMOJI[ev.beverageId] ?? '🥤'}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#2C3524]">
                        {ev.label}{' '}
                        <span className="text-[#C24968] font-bold">+{ev.volumeMl} mL</span>
                      </p>
                      <p className="text-[11px] text-[#59684E]">{hhmm} · Hidratación 1:1</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUndoDrink(ev.id)}
                    aria-label={`Deshacer ${ev.label}`}
                    className="p-2 rounded-xl text-[#59684E] hover:text-[#C93B3B] hover:bg-[#FCEEF1] cursor-pointer transition"
                    title="Deshacer registro"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
