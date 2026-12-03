import { ShieldCheck, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { CONSENT_VERSION, type ConsentReceipt } from '../lib/storage.ts';
import { GOAL_MODE_META, type GoalMode } from '../lib/physiology.ts';

interface Props {
  onAccept: (input: {
    consent: ConsentReceipt;
    firstName: string;
    goalMode: GoalMode;
    customGoalMl: number;
  }) => void;
}

export function ConsentGateModal({ onAccept }: Props) {
  const [checked, setChecked] = useState(false);
  const [showFullNotice, setShowFullNotice] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [goalMode, setGoalMode] = useState<GoalMode>('na_neutra');
  const [customGoalMl, setCustomGoalMl] = useState(2200);

  const handleContinue = () => {
    if (!checked) return;
    onAccept({
      consent: {
        accepted: true,
        consentVersion: CONSENT_VERSION,
        acceptedAtUtc: new Date().toISOString(),
        authorityNotice: 'SABG',
      },
      firstName: firstName.trim(),
      goalMode,
      customGoalMl,
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-xl muse-surface rounded-[28px] p-6 sm:p-8 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <img
                src={`${import.meta.env.BASE_URL}logo-corazon-trigo.png`}
                alt="Logo Nutrióloga Carolina Abarca"
                className="w-11 h-11 rounded-2xl object-contain bg-[#FFFEFA] p-1 border border-[#E6DCC8] shadow-sm"
              />
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FCEEF1] text-[#A23652] border border-[#F2C9D2]">
                <Sparkles className="w-3.5 h-3.5" />
                @nutriologacarolinaa · Céd. 1342535
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#2C3524] leading-tight">
              Hidratación y Nutrición <span className="text-[#C24968]">sin culpa</span>
            </h1>
            <p className="text-sm text-[#59684E]">
              Acompañamiento educativo con enfoque <strong>No Peso-Centrista</strong>, educación en Diabetes / RI y juegos prácticos.
            </p>
          </div>
        </div>

        <div className="rounded-[20px] muse-surface-soft p-4 space-y-3">
          <div>
            <label htmlFor="patient-name" className="block text-xs font-semibold uppercase tracking-wide text-[#6A5E63] mb-1">
              ¿Cómo prefieres que te llamemos? (opcional)
            </label>
            <input
              id="patient-name"
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Ej. Ana, Carlos..."
              maxLength={40}
              className="w-full rounded-xl bg-[#FFFDF9] border border-[#DFD1C6] px-3.5 py-2.5 text-sm text-[#242024] focus:outline-none focus:ring-2 focus:ring-[#9B3653]/30"
            />
          </div>

          <div>
            <label htmlFor="goal-mode" className="block text-xs font-semibold uppercase tracking-wide text-[#6A5E63] mb-1">
              Referencia diaria de líquidos (orientativa y flexible)
            </label>
            <select
              id="goal-mode"
              value={goalMode}
              onChange={(e) => setGoalMode(e.target.value as GoalMode)}
              className="w-full rounded-xl bg-[#FFFDF9] border border-[#DFD1C6] px-3.5 py-2.5 text-sm text-[#242024] focus:outline-none focus:ring-2 focus:ring-[#9B3653]/30"
            >
              {(Object.keys(GOAL_MODE_META) as GoalMode[]).map((key) => (
                <option key={key} value={key}>
                  {GOAL_MODE_META[key].label}
                </option>
              ))}
            </select>
            <p className="text-xs text-[#6A5E63] mt-1.5">
              {GOAL_MODE_META[goalMode].foodDeductionNote}
            </p>
          </div>

          {goalMode === 'consulta' && (
            <div>
              <label htmlFor="custom-goal-ml" className="block text-xs font-semibold text-[#6A5E63] mb-1">
                Meta sugerida por Carolina en consulta (mL): {customGoalMl} mL
              </label>
              <input
                id="custom-goal-ml"
                type="range"
                min={1200}
                max={4000}
                step={100}
                value={customGoalMl}
                onChange={(e) => setCustomGoalMl(Number(e.target.value))}
                className="w-full accent-[#9B3653]"
              />
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-[#F5F8F2] border border-[#D8E2CE] p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-[#526B36] font-semibold text-sm">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Privacidad local cifrada · LFPDPPP 2025 (SABG)</span>
          </div>
          <p className="text-xs text-[#4A4448] leading-relaxed">
            Tus registros permanecen <strong>únicamente en tu dispositivo</strong> bajo cifrado local AES-GCM.
            Esta herramienta brinda <strong>educación nutricional y bienestar general</strong>; no diagnostica,
            trata ni sustituye consulta médica o nutricional.
          </p>

          <button
            type="button"
            onClick={() => setShowFullNotice((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#9B3653] hover:underline"
          >
            {showFullNotice ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            {showFullNotice ? 'Ocultar Aviso de Privacidad Integral' : 'Leer Aviso de Privacidad Integral (SABG)'}
          </button>

          {showFullNotice && (
            <div className="text-xs text-[#4A4448] bg-[#FFFDF9] border border-[#E3D5CA] rounded-xl p-3 space-y-1.5 max-h-48 overflow-y-auto">
              <p>
                <strong>Responsable:</strong> Carolina Abarca, Lic. en Nutrición (Cd. 1342535), Guadalajara, Jal.
              </p>
              <p>
                <strong>Datos sensibles (Art. 2 fr. VI y Art. 8 LFPDPPP marzo 2025):</strong> registros voluntarios
                de bebidas, notas de bienestar y clima aproximado por ciudad/Geohash-5. No vendemos ni enviamos datos a publicidad o IA externa.
              </p>
              <p>
                <strong>Derechos ARCO (Arts. 31 y 34):</strong> puedes exportar o borrar todos tus datos en 1 clic
                desde la pestaña Consulta/Privacidad; solicitudes en consulta reciben respuesta en hasta 20 días hábiles y ejecución en 15 días hábiles.
              </p>
              <p>
                <strong>Autoridad competente en México:</strong> Secretaría Anticorrupción y Buen Gobierno (SABG).
              </p>
            </div>
          )}
        </div>

        <label className="flex items-start gap-3 p-3.5 rounded-2xl border border-[#E3D5CA] bg-[#FFFDF9] cursor-pointer hover:border-[#9B3653]/50 transition">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded accent-[#9B3653]"
          />
          <span className="text-xs sm:text-sm text-[#242024] leading-snug">
            Otorgo mi <strong>consentimiento expreso</strong> (Art. 8 LFPDPPP 2025 · versión {CONSENT_VERSION})
            para guardar localmente mis hábitos de hidratación con fines de bienestar y educación nutricional.
          </span>
        </label>

        <button
          type="button"
          disabled={!checked}
          onClick={handleContinue}
          className="w-full py-3.5 px-5 rounded-2xl font-semibold text-sm transition shadow-sm disabled:opacity-45 disabled:cursor-not-allowed bg-[#9B3653] text-white hover:bg-[#822B44] cursor-pointer"
        >
          Comenzar mi acompañamiento
        </button>
      </div>
    </div>
  );
}
