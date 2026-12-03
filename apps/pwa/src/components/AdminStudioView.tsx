import type {
  ArtworkId,
  CapsuleScript,
  ThemeMode,
  TransitionMode,
} from '@nutri-carolina/video-engine-90s';
import {
  Camera,
  CheckCircle2,
  Download,
  FileJson,
  Globe,
  KeyRound,
  Link2,
  RefreshCw,
  Share2,
  Sparkles,
  Trash2,
  Upload,
  Video,
  Wand2,
} from 'lucide-react';
import { useState } from 'react';
import { recordCapsuleToVideoBlob } from '../lib/browserVideoExport.ts';
import {
  normalizeSocialAccount,
  normalizeWhatsappDigits,
  parseSocialVideoUrl,
  textToCapsuleScript,
  type RemoteCatalogFeed,
  type SocialAccountsConfig,
  type SocialVideoLink,
} from '../lib/socialFeed.ts';
import { makeId } from '../lib/storage.ts';
import { Pizarra90sPlayer } from './Pizarra90sPlayer.tsx';

interface Props {
  adminPin: string;
  customCapsules: CapsuleScript[];
  socialLinks: SocialVideoLink[];
  socialAccounts: SocialAccountsConfig;
  remoteFeedUrl: string;
  onPublishCapsule: (script: CapsuleScript) => void;
  onDeleteCustomCapsule: (id: string) => void;
  onAddSocialLink: (link: SocialVideoLink) => void;
  onDeleteSocialLink: (id: string) => void;
  onUpdateSocialAccounts: (accounts: SocialAccountsConfig) => void;
  onUpdateRemoteFeedUrl: (url: string) => void;
  onSyncRemoteFeed: (url: string) => Promise<{ countCapsules: number; countSocial: number }>;
  onImportFeedBundle: (feed: RemoteCatalogFeed) => void;
  onUpdateAdminPin: (newPin: string) => void;
  onOpenCapsulesGallery: () => void;
}

const ARTWORK_OPTIONS: Array<{ id: ArtworkId; label: string }> = [
  { id: 'water_food_20', label: 'Vaso + 20% alimentos (Nodos)' },
  { id: 'coffee_bhi_balance', label: 'Taza de café y balanza 1:1' },
  { id: 'glucose_hydration_nodes', label: 'Red de bebidas (Diabetes / RI)' },
  { id: 'urine_toilet_confounders', label: 'Guía visual de orina segura' },
  { id: 'electrolytes_foods', label: 'Alimentos mexicanos y electrolitos' },
  { id: 'thirst_heat_wave', label: 'Clima cálido y escuchar tu sed' },
];

const DEFAULT_SCRIPT_TEXT = [
  'Hidratarte bien no empieza contando vasos exactos con culpa.',
  'Cerca del 20% de tu agua diaria viene de frutas, verduras y caldos.',
  'Suma bebidas que disfrutes y recuerda que escuchar tu sed siempre manda.',
].join('\n\n');

type StudioTab = 'texto' | 'redes' | 'red_sync';

export function AdminStudioView({
  adminPin,
  customCapsules,
  socialLinks,
  socialAccounts,
  remoteFeedUrl,
  onPublishCapsule,
  onDeleteCustomCapsule,
  onAddSocialLink,
  onDeleteSocialLink,
  onUpdateSocialAccounts,
  onUpdateRemoteFeedUrl,
  onSyncRemoteFeed,
  onImportFeedBundle,
  onUpdateAdminPin,
  onOpenCapsulesGallery,
}: Props) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [studioTab, setStudioTab] = useState<StudioTab>('texto');

  // Text-to-Animation studio state
  const [title, setTitle] = useState('¿Por qué tu plato también hidrata?');
  const [category, setCategory] = useState('Educación nutricional');
  const [theme, setTheme] = useState<ThemeMode>('editorial_carolina');
  const [artwork, setArtwork] = useState<ArtworkId>('water_food_20');
  const [rawText, setRawText] = useState(DEFAULT_SCRIPT_TEXT);
  const [draft, setDraft] = useState<CapsuleScript>(() =>
    textToCapsuleScript({
      title: '¿Por qué tu plato también hidrata?',
      category: 'Educación nutricional',
      theme: 'editorial_carolina',
      artwork: 'water_food_20',
      rawText: DEFAULT_SCRIPT_TEXT,
    }),
  );
  const [statusMsg, setStatusMsg] = useState('');
  const [recordingPct, setRecordingPct] = useState<number | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<{
    url: string;
    fileName: string;
    blob: Blob;
    mimeType: string;
  } | null>(null);

  // Social Reel connector state
  const [socialUrl, setSocialUrl] = useState('');
  const [socialTitle, setSocialTitle] = useState('');
  const [socialSubtitle, setSocialSubtitle] = useState('');
  const [socialTheme, setSocialTheme] = useState<ThemeMode>('editorial_carolina');
  const [socialArtwork, setSocialArtwork] = useState<ArtworkId>('water_food_20');
  const [socialErr, setSocialErr] = useState('');

  // Social Accounts connector state (Carolina's Instagram & official social channels)
  const [acctName, setAcctName] = useState(socialAccounts.displayName);
  const [acctIg, setAcctIg] = useState(socialAccounts.instagramUrl || socialAccounts.instagramHandle);
  const [acctTiktok, setAcctTiktok] = useState(socialAccounts.tiktokUrl);
  const [acctFb, setAcctFb] = useState(socialAccounts.facebookUrl);
  const [acctYt, setAcctYt] = useState(socialAccounts.youtubeUrl);
  const [acctThreads, setAcctThreads] = useState(socialAccounts.threadsUrl);
  const [acctWa, setAcctWa] = useState(socialAccounts.whatsappPhone);
  const [acctMsg, setAcctMsg] = useState('');

  // Network & PIN settings state
  const [feedUrlDraft, setFeedUrlDraft] = useState(remoteFeedUrl);
  const [syncMessage, setSyncMessage] = useState('');
  const [newPinDraft, setNewPinDraft] = useState('');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === adminPin) {
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError('PIN incorrecto. Verifica el código e intenta de nuevo.');
    }
  };

  const handleGenerateFromText = () => {
    const generated = textToCapsuleScript({
      title,
      category,
      theme,
      artwork,
      rawText,
    });
    setDraft(generated);
    setStatusMsg(`Listo: se generaron ${generated.scenes.length} escenas animadas.`);
  };

  const handleSceneChange = (
    idx: number,
    patch: Partial<{ headline: string; subtitle: string; transitionOut: TransitionMode }>,
  ) => {
    setDraft((prev) => {
      const nextScenes = prev.scenes.map((sc, i) => (i === idx ? { ...sc, ...patch } : sc));
      return { ...prev, scenes: nextScenes };
    });
  };

  const handlePublishToApp = () => {
    const toSave: CapsuleScript = {
      ...draft,
      id: `admin_${Date.now().toString(36)}`,
      title: title.trim() || draft.title,
      category: category.trim() || draft.category,
      theme,
    };
    onPublishCapsule(toSave);
    setStatusMsg('¡Publicado directo en la app! Ya aparece en Cápsulas y Redes.');
  };

  const handleRecordForReels = async () => {
    setStatusMsg('');
    setRecordedBlob(null);
    setRecordingPct(0);
    try {
      const res = await recordCapsuleToVideoBlob(draft, theme, setRecordingPct);
      const url = URL.createObjectURL(res.blob);
      const safeName = `${draft.id}.${res.extension}`;
      setRecordedBlob({ url, fileName: safeName, blob: res.blob, mimeType: res.mimeType });
      setStatusMsg(
        `Video listo (.${res.extension}). Descárgalo o compártelo directo a Instagram Reels / TikTok.`,
      );
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'No se pudo grabar el video en este visor.');
    } finally {
      setRecordingPct(null);
    }
  };

  const handleShareRecorded = async () => {
    if (!recordedBlob) return;
    try {
      const file = new File([recordedBlob.blob], recordedBlob.fileName, {
        type: recordedBlob.mimeType,
      });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: draft.title,
          text: `${draft.title} · @nutriologacarolinaa`,
        });
        return;
      }
    } catch {
      // Fallback to direct download below
    }
    const a = document.createElement('a');
    a.href = recordedBlob.url;
    a.download = recordedBlob.fileName;
    a.click();
  };

  const handleDownloadJsonScript = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${draft.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Guion .json descargado. Renderízalo en PC 1080p con: node packages/video-engine-90s/cli/render.mjs --script archivo.json --out reel.mp4');
  };

  const handleConnectSocialUrl = (e: React.FormEvent) => {
    e.preventDefault();
    setSocialErr('');
    try {
      const parsed = parseSocialVideoUrl(socialUrl);
      const link: SocialVideoLink = {
        id: makeId(),
        platform: parsed.platform,
        platformLabel: parsed.platformLabel,
        title: socialTitle.trim() || 'Cápsula en @nutriologacarolinaa',
        subtitle:
          socialSubtitle.trim() ||
          'Video alojado en redes sociales para verlo sin ocupar espacio en tu celular.',
        handle: socialAccounts.instagramHandle || '@nutriologacarolinaa',
        openUrl: parsed.openUrl,
        embedUrl: parsed.embedUrl,
        coverTheme: socialTheme,
        coverArtwork: socialArtwork,
        createdAtUtc: new Date().toISOString(),
      };
      onAddSocialLink(link);
      setSocialUrl('');
      setSocialTitle('');
      setSocialSubtitle('');
      setSocialErr('');
      setStatusMsg(`¡Conectado! "${link.title}" ya aparece en Cápsulas y Redes.`);
    } catch (err) {
      setSocialErr(err instanceof Error ? err.message : 'Enlace inválido');
    }
  };

  const handleExportFeedBundle = () => {
    const bundle: RemoteCatalogFeed = {
      version: '2026.1',
      updatedAtUtc: new Date().toISOString(),
      socialAccounts,
      capsules: customCapsules,
      socialLinks,
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'feed_carolina.json';
    a.click();
    URL.revokeObjectURL(url);
    setSyncMessage('Archivo feed_carolina.json exportado. Súbelo a GitHub Pages, Cloudflare o Drive directo para sincronizarlo en red.');
  };

  const handleImportFeedFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const json = JSON.parse(text) as RemoteCatalogFeed;
      onImportFeedBundle(json);
      setSyncMessage('Catálogo JSON importado y guardado en la app.');
    } catch {
      setSyncMessage('El archivo seleccionado no es un feed JSON válido.');
    }
  };

  if (!unlocked) {
    return (
      <div className="max-w-md mx-auto muse-surface rounded-[28px] p-6 space-y-4">
        <div className="flex items-center gap-3">
          <img
            src={`${import.meta.env.BASE_URL}logo-corazon-trigo.png`}
            alt=""
            className="w-11 h-11 rounded-2xl object-contain bg-[#FBF6EC] p-1 border border-[#E6DCC8]"
          />
          <div>
            <div className="flex items-center gap-1.5 text-[#C24968] text-[11px] font-bold uppercase tracking-wider">
              <KeyRound className="w-3.5 h-3.5" />
              Apartado Admin de Carolina
            </div>
            <h2 className="text-2xl font-bold text-[#2C3524]">Estudio Privado (@nutriologacarolinaa)</h2>
          </div>
        </div>
        <p className="text-xs text-[#59684E] leading-relaxed">
          Espacio exclusivo para la nutrióloga: convierte texto en cápsulas Pizarra 90s, conecta tu Instagram/TikTok/WhatsApp y sincroniza tus Reels en la app.
        </p>

        <form onSubmit={handleUnlock} className="space-y-3">
          <label className="block text-xs font-semibold text-[#2C3524] space-y-1">
            <span>PIN de Administración</span>
            <input
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Ingresa tu PIN"
              className="w-full rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] px-3.5 py-2.5 text-sm text-[#2C3524]"
            />
          </label>
          <p className="text-[11px] text-[#59684E]">
            PIN inicial de prueba: <strong>1342</strong> (puedes cambiarlo dentro del panel).
          </p>
          {pinError && <p className="text-xs text-[#C93B3B] font-semibold">{pinError}</p>}
          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-[#C24968] text-white text-sm font-bold hover:bg-[#A23652] transition cursor-pointer shadow-sm"
          >
            Entrar al Estudio Admin
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Studio header & sub-navigation */}
      <section className="muse-surface rounded-[28px] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#C24968]">
              Apartado Admin de Carolina · $0/mes
            </span>
            <h2 className="text-2xl font-bold text-[#2C3524]">
              Creador de Animaciones &amp; Conexión de Redes
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenCapsulesGallery}
              className="px-3.5 py-2 rounded-2xl bg-[#FBF6EC] border border-[#E6DCC8] text-xs font-bold text-[#2C3524] hover:border-[#C24968] cursor-pointer"
            >
              Ver Cápsulas y Redes →
            </button>
            <button
              type="button"
              onClick={() => setUnlocked(false)}
              className="px-3.5 py-2 rounded-2xl bg-[#FFFEFA] border border-[#E6DCC8] text-xs font-bold text-[#59684E] hover:text-[#C24968] cursor-pointer"
            >
              Bloquear Admin
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setStudioTab('texto')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold border cursor-pointer transition ${
              studioTab === 'texto'
                ? 'bg-[#C24968] text-white border-[#C24968]'
                : 'bg-[#FBF6EC] text-[#59684E] border-[#E6DCC8]'
            }`}
          >
            <Wand2 className="w-3.5 h-3.5" />
            1. Texto a Animación
          </button>
          <button
            type="button"
            onClick={() => setStudioTab('redes')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold border cursor-pointer transition ${
              studioTab === 'redes'
                ? 'bg-[#C24968] text-white border-[#C24968]'
                : 'bg-[#FBF6EC] text-[#59684E] border-[#E6DCC8]'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            2. Mis Redes y Reels
          </button>
          <button
            type="button"
            onClick={() => setStudioTab('red_sync')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold border cursor-pointer transition ${
              studioTab === 'red_sync'
                ? 'bg-[#C24968] text-white border-[#C24968]'
                : 'bg-[#FBF6EC] text-[#59684E] border-[#E6DCC8]'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            3. Red JSON y PIN
          </button>
        </div>

        {statusMsg && (
          <div className="rounded-2xl bg-[#EEF3E1] border border-[#B9CBA0] p-3 text-xs text-[#2C3524] flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#56703A]" />
            <span>{statusMsg}</span>
          </div>
        )}
      </section>

      {/* SUB-TAB 1: Text to Animation */}
      {studioTab === 'texto' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6 muse-surface rounded-[26px] p-5 space-y-4">
            <h3 className="text-lg font-bold text-[#2C3524]">Convierte tu guion en animación</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="text-xs text-[#59684E] font-medium space-y-1">
                <span>Título de la cápsula</span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] px-3 py-2 text-sm text-[#2C3524]"
                />
              </label>
              <label className="text-xs text-[#59684E] font-medium space-y-1">
                <span>Categoría</span>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] px-3 py-2 text-sm text-[#2C3524]"
                />
              </label>
              <label className="text-xs text-[#59684E] font-medium space-y-1">
                <span>Estilo visual</span>
                <select
                  value={theme}
                  onChange={(e) => setTheme(e.target.value as ThemeMode)}
                  className="w-full rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] px-3 py-2 text-sm text-[#2C3524]"
                >
                  <option value="editorial_carolina">Pizarra 90s Clara (Editorial)</option>
                  <option value="lcd_neon">Tablet LCD Oscura Neón</option>
                </select>
              </label>
              <label className="text-xs text-[#59684E] font-medium space-y-1">
                <span>Ilustración de nodos</span>
                <select
                  value={artwork}
                  onChange={(e) => setArtwork(e.target.value as ArtworkId)}
                  className="w-full rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] px-3 py-2 text-sm text-[#2C3524]"
                >
                  {ARTWORK_OPTIONS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block text-xs text-[#59684E] font-medium space-y-1">
              <span>Texto libre (separa cada escena con una línea en blanco)</span>
              <textarea
                rows={5}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                className="w-full rounded-2xl bg-[#FBF6EC] border border-[#E6DCC8] p-3 text-sm text-[#2C3524] leading-relaxed"
              />
            </label>

            <button
              type="button"
              onClick={handleGenerateFromText}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl bg-[#2C3524] text-white text-xs font-bold hover:opacity-90 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#E8B4D0]" />
              Generar escenas animadas desde texto
            </button>

            {/* Quick scene editor */}
            <div className="space-y-2 pt-2 border-t border-[#E6DCC8]">
              <p className="text-xs font-semibold text-[#59684E]">
                Ajuste rápido por escena ({draft.scenes.length} escenas):
              </p>
              {draft.scenes.map((sc, idx) => (
                <div key={sc.id} className="rounded-2xl bg-[#FBF6EC] border border-[#E6DCC8] p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#C24968]">Escena {idx + 1}</span>
                    {idx < draft.scenes.length - 1 && (
                      <select
                        value={sc.transitionOut}
                        onChange={(e) =>
                          handleSceneChange(idx, {
                            transitionOut: e.target.value as TransitionMode,
                          })
                        }
                        className="rounded-lg bg-[#FFFEFA] border border-[#E6DCC8] px-2 py-1 text-[11px] text-[#2C3524]"
                      >
                        <option value="magnetic_wipe_lr">Barra magnética →</option>
                        <option value="magnetic_wipe_rl">Barra magnética ←</option>
                        <option value="lcd_pulse">Pulso borrador LCD</option>
                      </select>
                    )}
                  </div>
                  <input
                    type="text"
                    value={sc.headline}
                    onChange={(e) => handleSceneChange(idx, { headline: e.target.value })}
                    className="w-full rounded-lg bg-[#FFFEFA] border border-[#E6DCC8] px-2.5 py-1.5 text-xs font-semibold text-[#2C3524]"
                    placeholder="Titular breve"
                  />
                  <input
                    type="text"
                    value={sc.subtitle}
                    onChange={(e) => handleSceneChange(idx, { subtitle: e.target.value })}
                    className="w-full rounded-lg bg-[#FFFEFA] border border-[#E6DCC8] px-2.5 py-1.5 text-xs text-[#2C3524]"
                    placeholder="Subtítulo educativo"
                  />
                </div>
              ))}
            </div>

            {/* Publish & Export Actions */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handlePublishToApp}
                className="w-full py-3 px-4 rounded-2xl bg-[#C24968] text-white text-xs font-bold hover:bg-[#A23652] cursor-pointer shadow-sm"
              >
                Publicar directo en la App
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={recordingPct !== null}
                  onClick={handleRecordForReels}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-[#56703A] text-white text-xs font-bold hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  <Video className="w-4 h-4" />
                  {recordingPct !== null
                    ? `Grabando ${recordingPct}%...`
                    : 'Grabar video para Reels'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJsonScript}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-[#FBF6EC] border border-[#E6DCC8] text-xs font-bold text-[#2C3524] cursor-pointer"
                >
                  <FileJson className="w-4 h-4 text-[#C24968]" />
                  Guion .json (Render Pro)
                </button>
              </div>

              {recordedBlob && (
                <div className="rounded-2xl bg-[#EEF3E1] border border-[#B9CBA0] p-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#2C3524]">
                    Video listo para Instagram / TikTok
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleShareRecorded}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#56703A] text-white text-xs font-bold cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      Compartir / Guardar
                    </button>
                    <a
                      href={recordedBlob.url}
                      download={recordedBlob.fileName}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FFFEFA] border border-[#B9CBA0] text-xs font-bold text-[#2C3524]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Descargar
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <Pizarra90sPlayer script={{ ...draft, theme }} />

            {customCapsules.length > 0 && (
              <div className="muse-surface rounded-[24px] p-4 space-y-2.5">
                <h4 className="text-sm font-bold text-[#2C3524]">
                  Cápsulas publicadas por Admin ({customCapsules.length})
                </h4>
                <ul className="divide-y divide-[#EFE7D6]">
                  {customCapsules.map((c) => (
                    <li key={c.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#2C3524] truncate">{c.title}</span>
                      <button
                        type="button"
                        onClick={() => onDeleteCustomCapsule(c.id)}
                        className="p-1.5 text-[#59684E] hover:text-[#C93B3B] cursor-pointer"
                        title="Eliminar cápsula personalizada"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: Connect Carolina's Social Accounts & Social Reel URL */}
      {studioTab === 'redes' && (
        <div className="space-y-5">
          {/* Card A: Connect Official Social Accounts (@username or full URL) */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              try {
                const ig = normalizeSocialAccount('instagram', acctIg);
                const tt = normalizeSocialAccount('tiktok', acctTiktok);
                const fb = normalizeSocialAccount('facebook', acctFb);
                const yt = normalizeSocialAccount('youtube', acctYt);
                const th = normalizeSocialAccount('threads', acctThreads);
                const nextAccounts: SocialAccountsConfig = {
                  displayName: acctName.trim() || 'Carolina Abarca',
                  instagramHandle: ig.handle || '@nutriologacarolinaa',
                  instagramUrl: ig.url,
                  tiktokUrl: tt.url,
                  facebookUrl: fb.url,
                  youtubeUrl: yt.url,
                  threadsUrl: th.url,
                  whatsappPhone: normalizeWhatsappDigits(acctWa) || '5219982691057',
                };
                onUpdateSocialAccounts(nextAccounts);
                setAcctMsg('¡Cuentas conectadas! Ya se reflejan en el banner y botones de la app.');
              } catch (err) {
                setAcctMsg(err instanceof Error ? err.message : 'Verifica las URLs ingresadas.');
              }
            }}
            className="muse-surface rounded-[26px] p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#C24968]">
                  Cuentas oficiales de la Nutrióloga
                </span>
                <h3 className="text-lg font-bold text-[#2C3524]">
                  Conectar tu Instagram y demás redes
                </h3>
                <p className="text-xs text-[#59684E]">
                  Escribe tu <code>@usuario</code> o pega el enlace de cada red (deja en blanco las que no uses).
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <label className="text-xs text-[#59684E] font-medium space-y-1">
                <span>Nombre visible</span>
                <input
                  type="text"
                  value={acctName}
                  onChange={(e) => setAcctName(e.target.value)}
                  className="w-full rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] px-3 py-2 text-sm text-[#2C3524]"
                />
              </label>
              <label className="text-xs text-[#59684E] font-medium space-y-1">
                <span>Instagram (@usuario o enlace)</span>
                <input
                  type="text"
                  value={acctIg}
                  onChange={(e) => setAcctIg(e.target.value)}
                  placeholder="@nutriologacarolinaa"
                  className="w-full rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] px-3 py-2 text-sm text-[#2C3524]"
                />
              </label>
              <label className="text-xs text-[#59684E] font-medium space-y-1">
                <span>TikTok (@usuario o enlace)</span>
                <input
                  type="text"
                  value={acctTiktok}
                  onChange={(e) => setAcctTiktok(e.target.value)}
                  placeholder="@tu_usuario (opcional)"
                  className="w-full rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] px-3 py-2 text-sm text-[#2C3524]"
                />
              </label>
              <label className="text-xs text-[#59684E] font-medium space-y-1">
                <span>Facebook (página o enlace)</span>
                <input
                  type="text"
                  value={acctFb}
                  onChange={(e) => setAcctFb(e.target.value)}
                  placeholder="https://facebook.com/... (opcional)"
                  className="w-full rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] px-3 py-2 text-sm text-[#2C3524]"
                />
              </label>
              <label className="text-xs text-[#59684E] font-medium space-y-1">
                <span>YouTube (@canal o enlace)</span>
                <input
                  type="text"
                  value={acctYt}
                  onChange={(e) => setAcctYt(e.target.value)}
                  placeholder="@canal (opcional)"
                  className="w-full rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] px-3 py-2 text-sm text-[#2C3524]"
                />
              </label>
              <label className="text-xs text-[#59684E] font-medium space-y-1">
                <span>Threads (@usuario o enlace)</span>
                <input
                  type="text"
                  value={acctThreads}
                  onChange={(e) => setAcctThreads(e.target.value)}
                  placeholder="@nutriologacarolinaa"
                  className="w-full rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] px-3 py-2 text-sm text-[#2C3524]"
                />
              </label>
              <label className="text-xs text-[#59684E] font-medium space-y-1">
                <span>WhatsApp Consulta (con lada, ej. 521...)</span>
                <input
                  type="text"
                  value={acctWa}
                  onChange={(e) => setAcctWa(e.target.value)}
                  placeholder="5219982691057"
                  className="w-full rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] px-3 py-2 text-sm text-[#2C3524]"
                />
              </label>
            </div>

            {acctMsg && <p className="text-xs font-semibold text-[#56703A]">{acctMsg}</p>}

            <button
              type="submit"
              className="inline-flex items-center gap-2 py-2.5 px-5 rounded-2xl bg-[#56703A] text-white text-xs font-bold hover:opacity-90 cursor-pointer"
            >
              Guardar y conectar mis redes
            </button>
          </form>

          {/* Card B: Connect Individual Reels / Videos */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={handleConnectSocialUrl}
            className="lg:col-span-6 muse-surface rounded-[26px] p-5 space-y-3.5"
          >
            <div className="flex items-center gap-2 text-[#C24968] text-xs font-bold uppercase">
              <Link2 className="w-4 h-4" />
              Instagram guarda el video · La app conecta visualmente
            </div>
            <h3 className="text-lg font-bold text-[#2C3524]">Conectar nuevo Reel o Video</h3>

            <label className="block text-xs text-[#59684E] font-medium space-y-1">
              <span>Enlace de Instagram Reel, TikTok, Facebook o YouTube</span>
              <input
                type="url"
                required
                value={socialUrl}
                onChange={(e) => setSocialUrl(e.target.value)}
                placeholder="https://www.instagram.com/reel/..."
                className="w-full rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] px-3 py-2 text-sm text-[#2C3524]"
              />
            </label>

            <label className="block text-xs text-[#59684E] font-medium space-y-1">
              <span>Título visible en la tarjeta</span>
              <input
                type="text"
                value={socialTitle}
                onChange={(e) => setSocialTitle(e.target.value)}
                placeholder="Ej. Ideas prácticas de hidratación en oficina"
                className="w-full rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] px-3 py-2 text-sm text-[#2C3524]"
              />
            </label>

            <label className="block text-xs text-[#59684E] font-medium space-y-1">
              <span>Descripción corta</span>
              <input
                type="text"
                value={socialSubtitle}
                onChange={(e) => setSocialSubtitle(e.target.value)}
                placeholder="Resumen breve sin culpa para tus pacientes"
                className="w-full rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] px-3 py-2 text-sm text-[#2C3524]"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs text-[#59684E] font-medium space-y-1">
                <span>Portada visual 90s</span>
                <select
                  value={socialTheme}
                  onChange={(e) => setSocialTheme(e.target.value as ThemeMode)}
                  className="w-full rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] px-2.5 py-2 text-xs text-[#2C3524]"
                >
                  <option value="editorial_carolina">Editorial 90s</option>
                  <option value="lcd_neon">LCD Neón</option>
                </select>
              </label>
              <label className="text-xs text-[#59684E] font-medium space-y-1">
                <span>Ilustración</span>
                <select
                  value={socialArtwork}
                  onChange={(e) => setSocialArtwork(e.target.value as ArtworkId)}
                  className="w-full rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] px-2.5 py-2 text-xs text-[#2C3524]"
                >
                  {ARTWORK_OPTIONS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {socialErr && <p className="text-xs text-[#C93B3B] font-semibold">{socialErr}</p>}

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-2xl bg-[#C24968] text-white text-xs font-bold hover:bg-[#A23652] cursor-pointer shadow-sm"
            >
              Conectar Reel a la App
            </button>
          </form>

          <div className="lg:col-span-6 muse-surface rounded-[26px] p-5 space-y-3">
            <h3 className="text-base font-bold text-[#2C3524]">
              Reels conectados actualmente ({socialLinks.length})
            </h3>
            <ul className="divide-y divide-[#EFE7D6]">
              {socialLinks.map((link) => (
                <li key={link.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <span className="text-[11px] font-bold text-[#C24968]">
                      {link.platformLabel}
                    </span>
                    <p className="text-sm font-semibold text-[#2C3524] truncate">{link.title}</p>
                    <p className="text-[11px] text-[#59684E] truncate">{link.openUrl}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteSocialLink(link.id)}
                    className="p-2 text-[#59684E] hover:text-[#C93B3B] shrink-0 cursor-pointer"
                    title="Quitar enlace"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: Network JSON Sync & Backup */}
      {studioTab === 'red_sync' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="muse-surface rounded-[26px] p-5 space-y-3.5">
            <h3 className="text-lg font-bold text-[#2C3524]">
              Sincronización en Red ($0/mes vía JSON)
            </h3>
            <p className="text-xs text-[#59684E] leading-relaxed">
              Exporta tu archivo <code>feed_carolina.json</code>, súbelo gratis a GitHub Pages o
              Cloudflare Pages, y pega aquí la URL pública para que tus nuevas animaciones y Reels
              lleguen automáticamente al teléfono de tus pacientes.
            </p>

            <label className="block text-xs text-[#59684E] font-medium space-y-1">
              <span>URL del Feed JSON remoto</span>
              <input
                type="url"
                value={feedUrlDraft}
                onChange={(e) => setFeedUrlDraft(e.target.value)}
                placeholder="https://tudominio.pages.dev/feed_carolina.json"
                className="w-full rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] px-3 py-2 text-sm text-[#2C3524]"
              />
            </label>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={async () => {
                  onUpdateRemoteFeedUrl(feedUrlDraft.trim());
                  if (!feedUrlDraft.trim()) {
                    setSyncMessage('URL remota eliminada.');
                    return;
                  }
                  try {
                    const stats = await onSyncRemoteFeed(feedUrlDraft.trim());
                    setSyncMessage(
                      `Sincronizado: ${stats.countCapsules} animaciones y ${stats.countSocial} Reels desde la red.`,
                    );
                  } catch (err) {
                    setSyncMessage(
                      err instanceof Error ? err.message : 'No se pudo descargar el JSON.',
                    );
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#C24968] text-white text-xs font-bold hover:bg-[#A23652] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Guardar y sincronizar ahora
              </button>
            </div>

            <div className="pt-2 border-t border-[#E6DCC8] flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExportFeedBundle}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] text-xs font-bold text-[#2C3524] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#C24968]" />
                Exportar feed_carolina.json
              </button>
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] text-xs font-bold text-[#2C3524] cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#56703A]" />
                Importar JSON
                <input
                  type="file"
                  accept="application/json"
                  onChange={handleImportFeedFile}
                  className="hidden"
                />
              </label>
            </div>

            {syncMessage && <p className="text-xs font-semibold text-[#56703A]">{syncMessage}</p>}
          </section>

          <section className="muse-surface rounded-[26px] p-5 space-y-3.5">
            <h3 className="text-lg font-bold text-[#2C3524]">Seguridad del Estudio Admin</h3>
            <p className="text-xs text-[#59684E]">
              Cambia el PIN inicial (<code>1342</code>) por tu propio código de 4 a 8 dígitos.
            </p>
            <div className="flex gap-2">
              <input
                type="password"
                inputMode="numeric"
                maxLength={8}
                value={newPinDraft}
                onChange={(e) => setNewPinDraft(e.target.value)}
                placeholder="Nuevo PIN (mín. 4 dígitos)"
                className="flex-1 rounded-xl bg-[#FBF6EC] border border-[#E6DCC8] px-3 py-2 text-sm text-[#2C3524]"
              />
              <button
                type="button"
                onClick={() => {
                  const clean = newPinDraft.trim();
                  if (clean.length < 4) {
                    setSyncMessage('Usa al menos 4 caracteres para el PIN.');
                    return;
                  }
                  onUpdateAdminPin(clean);
                  setNewPinDraft('');
                  setSyncMessage('PIN de Administración actualizado.');
                }}
                className="px-4 py-2 rounded-xl bg-[#2C3524] text-white text-xs font-bold cursor-pointer"
              >
                Guardar PIN
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
