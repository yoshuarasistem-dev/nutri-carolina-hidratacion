import { AlertTriangle, Apple, BookOpen, Compass, Droplet, Flame, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import type { CourseProgress } from '../lib/courseGraph.ts';
import {
  calculateOptionalSweatRate,
  ELECTROLYTE_EDUCATION,
  URINE_BANDS,
  URINE_CONFOUNDERS,
  type SweatCalibrationResult,
  type UrineBand,
} from '../lib/physiology.ts';
import { MiniCourseSection, type CourseViewTarget } from './MiniCourseSection.tsx';

export type GuidesSubMode = 'curso' | 'herramientas';

interface Props {
  subMode: GuidesSubMode;
  onChangeSubMode: (mode: GuidesSubMode) => void;
  courseProgress: CourseProgress;
  courseView: CourseViewTarget;
  onSelectCourseView: (target: CourseViewTarget) => void;
  onMarkLessonVisited: (lessonId: string) => void;
  onCompleteEvaluation: () => void;
}

export function GuidesView({
  subMode,
  onChangeSubMode,
  courseProgress,
  courseView,
  onSelectCourseView,
  onMarkLessonVisited,
  onCompleteEvaluation,
}: Props) {
  const [selectedBand, setSelectedBand] = useState<UrineBand>(URINE_BANDS[1]);
  const [checkedConfounders, setCheckedConfounders] = useState<string[]>([]);

  // Opt-in Sport Mode (OFF and hidden by default to preserve No Peso-Centrista approach)
  const [sportModeEnabled, setSportModeEnabled] = useState(false);
  const [preKg, setPreKg] = useState('65.0');
  const [postKg, setPostKg] = useState('64.3');
  const [intakeMl, setIntakeMl] = useState('400');
  const [urineMl, setUrineMl] = useState('0');
  const [durationMin, setDurationMin] = useState('60');
  const [sweatResult, setSweatResult] = useState<SweatCalibrationResult | null>(null);
  const [sweatError, setSweatError] = useState('');

  const toggleConfounder = (item: string) => {
    setCheckedConfounders((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
    );
  };

  const handleCalculateSweat = (e: React.FormEvent) => {
    e.preventDefault();
    setSweatError('');
    try {
      const res = calculateOptionalSweatRate({
        preWeightKg: Number(preKg),
        postWeightKg: Number(postKg),
        fluidIntakeMl: Number(intakeMl),
        urineMl: Number(urineMl),
        durationMin: Number(durationMin),
      });
      setSweatResult(res);
    } catch (err) {
      setSweatResult(null);
      setSweatError(err instanceof Error ? err.message : 'Verifica tus datos');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onChangeSubMode('curso')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border transition cursor-pointer ${
            subMode === 'curso'
              ? 'bg-[#C24968] text-white border-[#C24968] shadow-sm'
              : 'bg-[#FFFEFA] text-[#2C3524] border-[#E6DCC8]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          Mini-Curso (Aprende sin culpa)
        </button>
        <button
          type="button"
          onClick={() => onChangeSubMode('herramientas')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border transition cursor-pointer ${
            subMode === 'herramientas'
              ? 'bg-[#C24968] text-white border-[#C24968] shadow-sm'
              : 'bg-[#FFFEFA] text-[#2C3524] border-[#E6DCC8]'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          Herramientas: Orina, Electrolitos y Deporte
        </button>
      </div>

      {subMode === 'curso' ? (
        <MiniCourseSection
          progress={courseProgress}
          activeView={courseView}
          onSelectView={onSelectCourseView}
          onMarkLessonVisited={onMarkLessonVisited}
          onCompleteEvaluation={onCompleteEvaluation}
        />
      ) : (
        <div className="space-y-5">
      {/* 1. Safe Urine Color Guide (AUD-03) */}
      <section className="rounded-3xl bg-[#FFFDF9] border border-[#E3D5CA] p-5 space-y-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3DA3B5]">
            <Droplet className="w-3.5 h-3.5" />
            Guía visual orientativa (no diagnóstica)
          </span>
          <h2 className="text-xl font-bold text-[#242024]">Color de orina y factores que confunden</h2>
          <p className="text-xs text-[#6A5E63]">
            El agua del inodoro diluye el color y la luz del baño cambia la percepción. Úsala solo como pista amable.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {URINE_BANDS.map((band) => {
            const active = selectedBand.id === band.id;
            return (
              <button
                key={band.id}
                type="button"
                onClick={() => setSelectedBand(band)}
                className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                  band.urgentMedicalAction
                    ? active
                      ? 'border-[#C93B3B] bg-[#FFF2F2]'
                      : 'border-[#E6B8B8] bg-[#FFF9F9]'
                    : active
                      ? 'border-[#9B3653] bg-[#F4E2EA]/40'
                      : 'border-[#E3D5CA] bg-[#FAF6F0]'
                }`}
              >
                <div
                  className="w-full h-7 rounded-xl border border-black/10 mb-2"
                  style={{ backgroundColor: band.swatchHex }}
                />
                <p className="text-xs font-bold text-[#242024] leading-tight">{band.title}</p>
              </button>
            );
          })}
        </div>

        <div
          className={`rounded-2xl p-4 border text-xs leading-relaxed ${
            selectedBand.urgentMedicalAction
              ? 'bg-[#C93B3B] text-white border-[#A52828]'
              : 'bg-[#FAF6F0] text-[#242024] border-[#E3D5CA]'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {selectedBand.urgentMedicalAction && (
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-white" />
            )}
            <div className="space-y-1">
              <p className="font-bold text-sm">{selectedBand.title}</p>
              <p>{selectedBand.message}</p>
            </div>
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <p className="text-xs font-semibold text-[#6A5E63]">
            Marca si hoy aplica alguno de estos confusores:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {URINE_CONFOUNDERS.map((item) => {
              const checked = checkedConfounders.includes(item);
              return (
                <label
                  key={item}
                  className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer ${
                    checked
                      ? 'bg-[#FFF8E6] border-[#E9A825] text-[#242024]'
                      : 'bg-[#FAF6F0] border-[#E3D5CA] text-[#4A4448]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleConfounder(item)}
                    className="mt-0.5 accent-[#9B3653]"
                  />
                  <span>{item}</span>
                </label>
              );
            })}
          </div>
          {checkedConfounders.length > 0 && (
            <p className="text-xs text-[#9B3653] font-semibold">
              Nota: Con confusores activos, el color de la orina no refleja tu nivel real de líquidos.
            </p>
          )}
        </div>
      </section>

      {/* 2. Safe Electrolytes from Real Food (AUD-02: Zero K+/Mg2+ pills) */}
      <section className="rounded-3xl bg-[#FFFDF9] border border-[#E3D5CA] p-5 space-y-3">
        <div className="flex items-center gap-2 text-[#7B9652] text-xs font-bold uppercase tracking-wider">
          <Apple className="w-4 h-4" />
          Seguridad clínica (AUD-02)
        </div>
        <h3 className="text-lg font-bold text-[#242024]">{ELECTROLYTE_EDUCATION.headline}</h3>
        <p className="text-xs sm:text-sm text-[#4A4448] leading-relaxed">
          {ELECTROLYTE_EDUCATION.summary}
        </p>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {ELECTROLYTE_EDUCATION.foodSources.map((src) => (
            <li
              key={src}
              className="text-xs text-[#242024] bg-[#F5F8F2] border border-[#D8E2CE] rounded-xl px-3 py-2"
            >
              • {src}
            </li>
          ))}
        </ul>

        <div className="rounded-2xl bg-[#FFF8F6] border border-[#ECCAC4] p-3.5 flex items-start gap-2.5 text-xs text-[#6E2A25]">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#C93B3B]" />
          <p>{ELECTROLYTE_EDUCATION.renalMedicationWarning}</p>
        </div>
      </section>

      {/* 3. Opt-in Sport Mode (Hidden / OFF by default) */}
      <section className="rounded-3xl bg-[#FFFDF9] border border-[#E3D5CA] p-5 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#9B3653]">
              <Flame className="w-3.5 h-3.5" />
              Módulo opcional para entrenamiento de resistencia
            </span>
            <h3 className="text-base font-bold text-[#242024]">
              Modo Deporte · Estimación de sudoración
            </h3>
            <p className="text-xs text-[#6A5E63]">
              Apagado por defecto para mantener una experiencia libre de báscula. Actívalo solo si entrenas resistencia y buscas referencia personal (1 g ≈ 1 mL).
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={sportModeEnabled}
            onClick={() => setSportModeEnabled((v) => !v)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition shrink-0 cursor-pointer ${
              sportModeEnabled
                ? 'bg-[#9B3653] text-white border-[#9B3653]'
                : 'bg-[#FAF6F0] text-[#242024] border-[#E3D5CA]'
            }`}
          >
            {sportModeEnabled ? 'Activado' : 'Activar (opcional)'}
          </button>
        </div>

        {sportModeEnabled && (
          <form onSubmit={handleCalculateSweat} className="pt-3 border-t border-[#EFE5DC] space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              <label className="text-xs text-[#4A4448] space-y-1">
                <span>Antes (kg)</span>
                <input
                  type="number"
                  step="0.1"
                  value={preKg}
                  onChange={(e) => setPreKg(e.target.value)}
                  className="w-full rounded-xl bg-[#FAF6F0] border border-[#DFD1C6] px-2.5 py-2 text-sm"
                />
              </label>
              <label className="text-xs text-[#4A4448] space-y-1">
                <span>Después (kg)</span>
                <input
                  type="number"
                  step="0.1"
                  value={postKg}
                  onChange={(e) => setPostKg(e.target.value)}
                  className="w-full rounded-xl bg-[#FAF6F0] border border-[#DFD1C6] px-2.5 py-2 text-sm"
                />
              </label>
              <label className="text-xs text-[#4A4448] space-y-1">
                <span>Tomado (mL)</span>
                <input
                  type="number"
                  step="10"
                  value={intakeMl}
                  onChange={(e) => setIntakeMl(e.target.value)}
                  className="w-full rounded-xl bg-[#FAF6F0] border border-[#DFD1C6] px-2.5 py-2 text-sm"
                />
              </label>
              <label className="text-xs text-[#4A4448] space-y-1">
                <span>Orina (mL)</span>
                <input
                  type="number"
                  step="10"
                  value={urineMl}
                  onChange={(e) => setUrineMl(e.target.value)}
                  className="w-full rounded-xl bg-[#FAF6F0] border border-[#DFD1C6] px-2.5 py-2 text-sm"
                />
              </label>
              <label className="text-xs text-[#4A4448] space-y-1">
                <span>Duración (min)</span>
                <input
                  type="number"
                  step="5"
                  value={durationMin}
                  onChange={(e) => setDurationMin(e.target.value)}
                  className="w-full rounded-xl bg-[#FAF6F0] border border-[#DFD1C6] px-2.5 py-2 text-sm"
                />
              </label>
            </div>

            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#242024] text-white text-xs font-semibold hover:bg-[#3A343A] cursor-pointer"
            >
              Calcular referencia de sesión
            </button>

            {sweatError && <p className="text-xs text-[#C93B3B]">{sweatError}</p>}
            {sweatResult && (
              <div className="rounded-2xl bg-[#FAF6F0] border border-[#E3D5CA] p-3.5 text-xs space-y-1">
                <p className="font-bold text-sm text-[#242024]">
                  Pérdida estimada: {sweatResult.netLossMl} mL ({sweatResult.rateLPerHour} L/h)
                </p>
                <p className="text-[#4A4448]">{sweatResult.guidance}</p>
              </div>
            )}
          </form>
        )}
      </section>
        </div>
      )}
    </div>
  );
}
