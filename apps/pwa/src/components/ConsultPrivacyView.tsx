import {
  CheckCircle2,
  Download,
  ExternalLink,
  HeartHandshake,
  MessageCircle,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { GOAL_MODE_META, type GoalMode } from '../lib/physiology.ts';
import {
  generateWhatsAppSummary,
  type PersistedAppState,
} from '../lib/storage.ts';

interface Props {
  state: PersistedAppState;
  goalMl: number;
  todayTotalMl: number;
  onUpdateProfile: (patch: Partial<PersistedAppState['profile']>) => void;
  onWipeAllData: () => Promise<void>;
  onOpenAdminStudio: () => void;
}

export function ConsultPrivacyView({
  state,
  goalMl,
  todayTotalMl,
  onUpdateProfile,
  onWipeAllData,
  onOpenAdminStudio,
}: Props) {
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const waDigits = state.socialAccounts.whatsappPhone || '5219982691057';
  const summaryText = generateWhatsAppSummary(state, goalMl, todayTotalMl);
  const whatsappBookingUrl = `https://wa.me/${waDigits}?text=Hola%2C+quiero+agendar+una+consulta`;
  const whatsappShareUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(summaryText)}`;

  const handleExportJson = () => {
    const payload = {
      exportedAtUtc: new Date().toISOString(),
      consent: state.consent,
      profile: state.profile,
      events: state.events,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `respaldo-hidratacion-carolina-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // Clipboard optional
    }
  };

  return (
    <div className="space-y-5">
      {/* Professional Brand Card with Carolina's photo & consultation details */}
      <section className="muse-surface rounded-[28px] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <img
            src={`${import.meta.env.BASE_URL}carolina-foto-profesional.jpg`}
            alt="Dulce Carolina Abarca Martínez, nutrióloga clínica"
            className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover object-top border-4 border-[#C24968] shadow-md shrink-0"
          />
          <div className="space-y-2 text-center sm:text-left">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-[#FCEEF1] text-[#A23652] border border-[#F2C9D2]">
              <HeartHandshake className="w-3.5 h-3.5" />
              Tu Nutrióloga Clínica · Céd. Prof. 1342535
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#2C3524]">
              {state.socialAccounts.displayName}
            </h2>
            <p className="text-sm text-[#59684E]">
              {state.socialAccounts.instagramHandle} · Diplomado en Educación en Diabetes · Guadalajara presencial y consulta online
            </p>
            <div className="flex flex-wrap justify-center sm:justify-start gap-1.5 pt-1">
              {[
                '🌸 Salud hormonal (SOP, endometriosis, tiroides)',
                '🌿 Salud digestiva y metabólica',
                '💧 Educación en diabetes',
                '🌱 Cambio de hábitos sin culpa',
                '🤰 Embarazo',
              ].map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] font-semibold px-3 py-1 rounded-full bg-[#FBF6EC] border border-[#E6DCC8] text-[#2C3524]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="muse-surface-soft rounded-2xl p-4 space-y-2">
            <p className="inline-block bg-[#C24968] text-white font-bold px-3 py-1 rounded-lg">
              Qué incluye mi consulta (50–60 min)
            </p>
            <ul className="list-disc pl-5 space-y-1 text-[#2C3524]">
              <li>Plan nutricional personalizado y lista de intercambio SMAE</li>
              <li>Marcas recomendadas y educación nutricional práctica</li>
              <li>Recomendación de rutinas de movimiento y grupo de motivación</li>
              <li>Guía de medidas en videollamada (WhatsApp / Zoom) o presencial</li>
            </ul>
          </div>
          <div className="muse-cream rounded-2xl p-4 space-y-2">
            <p className="inline-block bg-[#56703A] text-white font-bold px-3 py-1 rounded-lg">
              Modalidades y precios de consulta
            </p>
            <div className="space-y-1 text-[#2C3524]">
              <p>
                <strong>Presencial (Guadalajara):</strong> 1ª vez $550 · Seguimiento $500 · Paquete 2 quincenales $800
              </p>
              <p>
                <strong>En línea:</strong> 1ª vez $500 · Seguimiento $450 · Paquete 2 quincenales $700
              </p>
              <p className="text-[11px] text-[#59684E] pt-1">
                Datos de apartado en consulta: Beneficiario Dulce Carolina Abarca Martinez · Mercado Pago W (CLABE 722969020130752669).
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <a
            href={whatsappBookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0E7C40] text-white text-xs font-bold hover:opacity-90 transition shadow-sm"
          >
            <MessageCircle className="w-4 h-4" />
            Agendar por WhatsApp (998 269 1057)
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <a
            href={whatsappShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C24968] text-white text-xs font-bold hover:bg-[#A23652] transition shadow-sm"
          >
            Enviar resumen de hoy a consulta
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#FBF6EC] border border-[#E6DCC8] text-xs font-bold text-[#2C3524] cursor-pointer"
          >
            {copiedSummary ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#56703A]" />
                Resumen copiado
              </>
            ) : (
              'Copiar texto resumen'
            )}
          </button>
        </div>
      </section>

      {/* Personal Reference Preferences */}
      <section className="rounded-3xl bg-[#FFFDF9] border border-[#E3D5CA] p-5 space-y-3">
        <h3 className="text-base font-bold text-[#242024]">Preferencias personales</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="text-xs text-[#4A4448] space-y-1">
            <span>Nombre o apodo</span>
            <input
              type="text"
              value={state.profile.firstName}
              onChange={(e) => onUpdateProfile({ firstName: e.target.value })}
              placeholder="Opcional"
              className="w-full rounded-xl bg-[#FAF6F0] border border-[#DFD1C6] px-3 py-2 text-sm text-[#242024]"
            />
          </label>
          <label className="text-xs text-[#4A4448] space-y-1">
            <span>Modalidad de referencia diaria</span>
            <select
              value={state.profile.goalMode}
              onChange={(e) => onUpdateProfile({ goalMode: e.target.value as GoalMode })}
              className="w-full rounded-xl bg-[#FAF6F0] border border-[#DFD1C6] px-3 py-2 text-sm text-[#242024]"
            >
              {(Object.keys(GOAL_MODE_META) as GoalMode[]).map((k) => (
                <option key={k} value={k}>
                  {GOAL_MODE_META[k].label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {state.profile.goalMode === 'consulta' && (
          <div>
            <label className="block text-xs text-[#4A4448] mb-1">
              Meta acordada en consulta: <strong>{state.profile.customGoalMl} mL</strong>
            </label>
            <input
              type="range"
              min={1200}
              max={4000}
              step={50}
              value={state.profile.customGoalMl}
              onChange={(e) => onUpdateProfile({ customGoalMl: Number(e.target.value) })}
              className="w-full accent-[#9B3653]"
            />
          </div>
        )}
      </section>

      {/* Legal Compliance Mexico LFPDPPP 2025 (SABG) & Full Data Wipe (AUD-08 / AUD-09) */}
      <section className="rounded-3xl bg-[#FFFDF9] border border-[#E3D5CA] p-5 space-y-4">
        <div className="flex items-center gap-2 text-[#526B36] text-xs font-bold uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4" />
          Privacidad, Derechos ARCO y Control de Datos (SABG)
        </div>

        <div className="rounded-2xl bg-[#FAF6F0] border border-[#E3D5CA] p-4 text-xs text-[#4A4448] space-y-1.5">
          <p>
            <strong>Consentimiento expreso registrado:</strong>{' '}
            {state.consent?.consentVersion ?? '2026.1-SABG'} ·{' '}
            {state.consent?.acceptedAtUtc
              ? new Date(state.consent.acceptedAtUtc).toLocaleString('es-MX')
              : 'Pendiente'}
          </p>
          <p>
            <strong>Autoridad reguladora en México (LFPDPPP marzo 2025):</strong> Secretaría
            Anticorrupción y Buen Gobierno (<strong>SABG</strong>).
          </p>
          <p>
            <strong>Derechos ARCO (Arts. 31 y 34):</strong> respuesta máxima en 20 días hábiles y
            ejecución en 15 días hábiles. Almacenamiento 100% local cifrado con AES-GCM; cero envío a
            publicidad o IA externa.
          </p>
          <p>
            <strong>Bienestar general (No SaMD):</strong> esta aplicación es educativa y no diagnostica ni
            sustituye atención médica.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#FAF6F0] border border-[#E3D5CA] text-xs font-semibold text-[#242024] hover:border-[#9B3653]/50 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#9B3653]" />
            Exportar mis registros (JSON)
          </button>

          {!confirmWipe ? (
            <button
              type="button"
              onClick={() => setConfirmWipe(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-[#ECCAC4] bg-[#FFF8F6] text-xs font-semibold text-[#C93B3B] hover:bg-[#FEECEC] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Eliminar todos mis datos
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-2xl bg-[#FFF2F2] border border-[#C93B3B]">
              <span className="text-xs font-semibold text-[#8A1F1F]">
                ¿Borrar definitivamente registros y consentimiento local?
              </span>
              <button
                type="button"
                onClick={async () => {
                  await onWipeAllData();
                  setConfirmWipe(false);
                }}
                className="px-3 py-1.5 rounded-xl bg-[#C93B3B] text-white text-xs font-semibold cursor-pointer"
              >
                Sí, eliminar todo ahora
              </button>
              <button
                type="button"
                onClick={() => setConfirmWipe(false)}
                className="px-3 py-1.5 rounded-xl bg-white border border-[#E3D5CA] text-xs font-semibold text-[#242024] cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="muse-surface-soft rounded-[24px] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[#59684E]">
          <strong className="text-[#2C3524]">Apartado Admin de Carolina:</strong> Crea cápsulas desde texto, actualiza tu Instagram/redes oficiales y respalda tu catálogo.
        </div>
        <button
          type="button"
          onClick={onOpenAdminStudio}
          className="px-4 py-2 rounded-2xl bg-[#FFFEFA] border border-[#E6DCC8] hover:border-[#C24968] text-xs font-bold text-[#C24968] cursor-pointer"
        >
          Abrir Estudio Admin
        </button>
      </section>
    </div>
  );
}
