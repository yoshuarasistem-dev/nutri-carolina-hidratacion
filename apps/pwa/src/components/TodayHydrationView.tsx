import { CAPSULE_SCRIPTS, type CapsuleScript } from '@nutri-carolina/video-engine-90s';
import {
  AlertCircle,
  BookOpen,
  CloudSun,
  Coffee,
  Droplets,
  Film,
  Info,
  Plus,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { COURSE_LESSONS, type CourseProgress } from '../lib/courseGraph.ts';
import {
  BEVERAGE_CATALOG,
  summarizeHydrationDay,
  type BeverageDefinition,
  type HydrationEvent,
} from '../lib/physiology.ts';
import { MEXICO_CITIES, type WeatherContext } from '../lib/weatherClient.ts';

interface Props {
  firstName: string;
  goalMl: number;
  todayEvents: HydrationEvent[];
  selectedCityId: string;
  weather: WeatherContext | null;
  onChangeCity: (cityId: string) => void;
  onLogDrink: (bev: BeverageDefinition, ml: number) => void;
  onUndoDrink: (eventId: string) => void;
  onOpenCapsule: (script: CapsuleScript) => void;
  courseProgress: CourseProgress;
  onOpenCourse: () => void;
}

const PORTION_OPTIONS = [150, 200, 250, 355, 500];

export function TodayHydrationView({
  firstName,
  goalMl,
  todayEvents,
  selectedCityId,
  weather,
  onChangeCity,
  onLogDrink,
  onUndoDrink,
  onOpenCapsule,
  courseProgress,
  onOpenCourse,
}: Props) {
  const [selectedBev, setSelectedBev] = useState<BeverageDefinition>(BEVERAGE_CATALOG[0]);
  const [customMl, setCustomMl] = useState<number>(BEVERAGE_CATALOG[0].defaultMl);

  const summary = summarizeHydrationDay(todayEvents);
  const progressPct = Math.min(100, Math.round((summary.totalFluidMl / Math.max(1, goalMl)) * 100));
  const dailyCapsule = CAPSULE_SCRIPTS[0];

  const handleSelectBev = (bev: BeverageDefinition) => {
    setSelectedBev(bev);
    setCustomMl(bev.defaultMl);
  };

  return (
    <div className="space-y-5">
      {/* Warm editorial hero without scale/guilt */}
      <section className="rounded-3xl bg-[#FFFDF9] border border-[#E3D5CA] p-5 sm:p-6 shadow-[0_12px_36px_-18px_rgba(155,54,83,0.18)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9B3653] bg-[#F4E2EA] px-3 py-1 rounded-full">
              <Droplets className="w-3.5 h-3.5" />
              Acompañamiento diario sin culpa
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#242024]">
              {firstName ? `Hola, ${firstName}` : 'Tu hidratación de hoy'}
            </h2>
            <p className="text-sm text-[#6A5E63]">
              Hoy le has sumado{' '}
              <strong className="text-[#242024]">{summary.totalFluidMl} mL</strong> a tu cuerpo
              {' '}(referencia orientativa: {goalMl} mL).
            </p>
          </div>

          {/* Perforated node + soft liquid gauge */}
          <div className="relative w-24 h-24 rounded-full bg-[#FAF6F0] border-2 border-[#E3D5CA] flex flex-col items-center justify-center overflow-hidden shrink-0">
            <div
              className="absolute inset-x-0 bottom-0 bg-[#3DA3B5]/25 transition-all duration-500 animate-wave"
              style={{ height: `${Math.max(8, progressPct)}%` }}
            />
            <span className="relative z-10 text-xl font-bold text-[#242024] font-editorial">
              {progressPct}%
            </span>
            <span className="relative z-10 text-[10px] font-semibold uppercase tracking-wider text-[#6A5E63]">
              sumado
            </span>
          </div>
        </div>

        {/* Gentle renal ceiling guardrail (>850 mL in 60 min) */}
        {summary.hourlyRateWarning && (
          <div className="mt-4 rounded-2xl bg-[#FFF8E6] border border-[#F0D38E] p-3.5 flex items-start gap-2.5 text-xs text-[#6B4E12]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#D99B1C]" />
            <div>
              <strong>Pausa amable ({summary.last60MinMl} mL en la última hora):</strong> el cuerpo absorbe mejor en sorbos distribuidos (~0.7–1.0 L/h máx. cómodo en reposo). Escucha tu sed y descansa un momento.
            </div>
          </div>
        )}

        {/* On-demand coarse city weather context (no continuous GPS) */}
        <div className="mt-4 pt-4 border-t border-[#EFE5DC] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#6A5E63]">
          <div className="flex items-center gap-2">
            <CloudSun className="w-4 h-4 text-[#E9A825] shrink-0" />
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
            className="rounded-xl bg-[#FAF6F0] border border-[#E3D5CA] px-2.5 py-1 text-xs text-[#242024]"
          >
            {MEXICO_CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        {weather && (
          <p className="text-[10px] text-[#8B7D82] mt-1">{weather.attribution}</p>
        )}
      </section>

      {/* 1-Tap Quick Add + Honest BHI 1:1 Catalog with Diabetes/RI notes */}
      <section className="rounded-3xl bg-[#FFFDF9] border border-[#E3D5CA] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-[#242024]">Sumar bebida (Hidratación 1:1)</h3>
            <p className="text-xs text-[#6A5E63]">
              Todas las bebidas cotidianas cuentan 1:1 en volumen (Maughan 2016), con contexto útil para glucosa y cafeína.
            </p>
          </div>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#F5F8F2] text-[#5C7A3C] border border-[#D8E2CE]">
            Leche y SRO: mayor retención aguda
          </span>
        </div>

        {/* Fast 1-tap row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {BEVERAGE_CATALOG.slice(0, 4).map((bev) => (
            <button
              key={bev.id}
              type="button"
              onClick={() => onLogDrink(bev, bev.defaultMl)}
              className="flex flex-col items-start gap-1 p-3 rounded-2xl bg-[#FAF6F0] hover:bg-[#F4E2EA]/50 border border-[#E3D5CA] transition text-left cursor-pointer group"
            >
              <span className="text-xs font-bold text-[#9B3653] flex items-center gap-1">
                <Plus className="w-3.5 h-3.5 group-hover:scale-110 transition" />
                +{bev.defaultMl} mL
              </span>
              <span className="text-sm font-semibold text-[#242024]">{bev.label}</span>
            </button>
          ))}
        </div>

        {/* Full catalog selector + neutral Diabetes/RI metadata */}
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#6A5E63]">
            O elige cualquier bebida y porción
          </p>
          <div className="flex flex-wrap gap-1.5">
            {BEVERAGE_CATALOG.map((bev) => {
              const active = bev.id === selectedBev.id;
              return (
                <button
                  key={bev.id}
                  type="button"
                  onClick={() => handleSelectBev(bev)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                    active
                      ? 'bg-[#9B3653] text-white border-[#9B3653]'
                      : 'bg-[#FAF6F0] text-[#242024] border-[#E3D5CA] hover:border-[#9B3653]/50'
                  }`}
                >
                  {bev.label}
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl bg-[#FAF6F0] border border-[#E3D5CA] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Coffee className="w-4 h-4 text-[#9B3653]" />
                <span className="font-bold text-sm text-[#242024]">{selectedBev.label}</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#E9F5F7] text-[#2C7B8A]">
                  Factor 1:1
                </span>
                {selectedBev.retentionBadge && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#EEF5E6] text-[#547235]">
                    {selectedBev.retentionBadge}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-start gap-2 text-xs text-[#4A4448]">
              <Info className="w-3.5 h-3.5 text-[#3DA3B5] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p>{selectedBev.diabetesContextNote}</p>
                {selectedBev.caffeineContextNote && (
                  <p className="text-[#6A5E63]">{selectedBev.caffeineContextNote}</p>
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
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                      customMl === ml
                        ? 'bg-[#242024] text-white border-[#242024]'
                        : 'bg-[#FFFDF9] text-[#242024] border-[#DFD1C6]'
                    }`}
                  >
                    {ml} mL
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onLogDrink(selectedBev, customMl)}
                className="px-4 py-2 rounded-xl bg-[#9B3653] text-white text-xs font-semibold hover:bg-[#822B44] cursor-pointer"
              >
                Agregar +{customMl} mL
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Daily 90s capsule spotlight + Mini-Course quick resume */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <section className="rounded-3xl bg-gradient-to-br from-[#F4E2EA]/70 to-[#FAF6F0] border border-[#E3D5CA] p-5 flex flex-col justify-between gap-3">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#9B3653]">
              Cápsula Pizarra 90s del día
            </span>
            <h3 className="text-base font-bold text-[#242024]">{dailyCapsule.title}</h3>
            <p className="text-xs text-[#6A5E63]">{dailyCapsule.clinicalTag}</p>
          </div>
          <button
            type="button"
            onClick={() => onOpenCapsule(dailyCapsule)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[#242024] text-white text-xs font-semibold hover:bg-[#3A343A] cursor-pointer"
          >
            <Film className="w-4 h-4 text-[#E8B4D0]" />
            Ver animación
          </button>
        </section>

        <section className="rounded-3xl bg-[#F5F8F2] border border-[#D8E2CE] p-5 flex flex-col justify-between gap-3">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#526B36]">
              Mini-curso paso a paso (
              {courseProgress.visitedLessons.length + (courseProgress.evaluationCompleted ? 1 : 0)}/
              {COURSE_LESSONS.length + 1})
            </span>
            <h3 className="text-base font-bold text-[#242024]">Aprende hidratación sin culpa</h3>
            <p className="text-xs text-[#4A4448]">
              Micro-lecciones de 2 min + evaluación práctica «Tu camino».
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCourse}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[#7B9652] text-white text-xs font-semibold hover:bg-[#667E42] cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            {courseProgress.lastLessonId ? 'Continuar mini-curso' : 'Comenzar mini-curso'}
          </button>
        </section>
      </div>

      {/* Append-only timeline with soft delete (tombstone) */}
      <section className="rounded-3xl bg-[#FFFDF9] border border-[#E3D5CA] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#242024]">Bitácora de hoy</h3>
          <span className="text-xs text-[#6A5E63]">
            {summary.activeEvents.length} registro(s)
          </span>
        </div>

        {summary.activeEvents.length === 0 ? (
          <p className="text-xs text-[#6A5E63] py-3">
            Aún no registras bebidas hoy. Toca cualquier botón rápido cuando te apetezca.
          </p>
        ) : (
          <ul className="divide-y divide-[#EFE5DC]">
            {[...summary.activeEvents].reverse().map((ev) => {
              const hhmm = new Date(ev.timestampUtc).toLocaleTimeString('es-MX', {
                hour: '2-digit',
                minute: '2-digit',
              });
              return (
                <li key={ev.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#242024]">
                      {ev.label}{' '}
                      <span className="text-[#9B3653]">+{ev.volumeMl} mL</span>
                    </p>
                    <p className="text-[11px] text-[#6A5E63]">
                      {hhmm} · Hidratación 1:1
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUndoDrink(ev.id)}
                    aria-label={`Deshacer ${ev.label}`}
                    className="p-2 rounded-xl text-[#8B7D82] hover:text-[#C93B3B] hover:bg-[#FAF6F0] cursor-pointer"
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
