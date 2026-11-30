import {
  CAPSULE_SCRIPTS,
  drawHoneycombBoardBase,
  PALETTES,
  renderCapsuleFrame,
  type CapsuleScript,
} from '@nutri-carolina/video-engine-90s';
import {
  ArrowUpRight,
  Camera,
  Film,
  MessageCircle,
  Play,
  PlayCircle,
  Sliders,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  mergeCatalogFeeds,
  mergeSocialLinks,
  type SocialAccountsConfig,
  type SocialVideoLink,
} from '../lib/socialFeed.ts';
import { Pizarra90sPlayer } from './Pizarra90sPlayer.tsx';

interface Props {
  activeCapsule: CapsuleScript;
  customCapsules: CapsuleScript[];
  remoteCapsules: CapsuleScript[];
  socialLinks: SocialVideoLink[];
  remoteSocialLinks: SocialVideoLink[];
  socialAccounts: SocialAccountsConfig;
  onSelectCapsule: (script: CapsuleScript) => void;
  onOpenAdminStudio: () => void;
}

function SocialCoverPoster({ link }: { link: SocialVideoLink }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const previewScript: CapsuleScript = {
      id: link.id,
      title: link.title,
      category: link.platformLabel,
      theme: link.coverTheme,
      durationHintSec: 6,
      clinicalTag: link.handle,
      linkedModule: 'hoy',
      scenes: [
        {
          id: 'P1',
          durationSec: 6,
          drawDurationSec: 2,
          transitionOut: 'none',
          transitionDurationSec: 0,
          artwork: link.coverArtwork,
          variant: 0,
          kicker: link.platformLabel,
          headline: link.title,
          subtitle: link.subtitle,
        },
      ],
    };

    const bg = document.createElement('canvas');
    bg.width = 360;
    bg.height = 640;
    const bctx = bg.getContext('2d');
    if (bctx) {
      drawHoneycombBoardBase(bctx as never, PALETTES[link.coverTheme], 360, 640);
    }

    renderCapsuleFrame(ctx, previewScript, 2.8, {
      width: 360,
      height: 640,
      themeOverride: link.coverTheme,
      showCanvasSubtitles: false,
      cachedBoardBg: bg,
    });
  }, [link]);

  return (
    <canvas
      ref={canvasRef}
      width={360}
      height={640}
      className="w-full h-full object-cover block"
      aria-label={`Portada visual de ${link.title}`}
    />
  );
}

function SocialReelCard({ link }: { link: SocialVideoLink }) {
  const [embedActive, setEmbedActive] = useState(false);

  return (
    <article className="rounded-3xl bg-[#FFFDF9] border border-[#E3D5CA] p-3.5 flex flex-col gap-3 shadow-sm transition hover:-translate-y-1">
      {/* Header badge + direct app/web opener (like centrodemediacion45ymas) */}
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#9B3653] truncate">
          <Camera className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{link.platformLabel}</span>
        </span>
        <a
          href={link.openUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#9B3653] bg-[#F4E2EA] hover:bg-[#E8B4D0]/60 px-2.5 py-1 rounded-full shrink-0 transition"
        >
          Abrir
          <ArrowUpRight className="w-3 h-3" />
        </a>
      </div>

      {/* 9:16 Visual Stage: Editorial Pizarra poster by default; loads lightweight iframe only on click */}
      <div className="relative w-full aspect-[9/16] rounded-2xl overflow-hidden border border-[#E3D5CA] bg-[#FAF6F0]">
        {!embedActive ? (
          <>
            <SocialCoverPoster link={link} />
            <div className="absolute inset-0 bg-gradient-to-t from-[#242024]/55 via-transparent to-transparent flex flex-col items-center justify-end p-4 gap-2">
              <button
                type="button"
                onClick={() => setEmbedActive(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#9B3653] text-white text-xs font-bold shadow-lg hover:bg-[#822B44] transition cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Ver conexión aquí
              </button>
              <span className="text-[10px] font-semibold text-white/95 bg-black/45 px-2.5 py-0.5 rounded-full">
                Alojado en redes · 0 MB en app
              </span>
            </div>
          </>
        ) : (
          <div className="w-full h-full flex flex-col bg-[#12151C]">
            <div className="flex items-center justify-between px-3 py-1.5 bg-[#242024] text-white text-[11px]">
              <span className="truncate">Visor conectado · {link.handle}</span>
              <button
                type="button"
                onClick={() => setEmbedActive(false)}
                className="inline-flex items-center gap-1 text-[#E8B4D0] hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Cerrar
              </button>
            </div>
            <iframe
              src={link.embedUrl}
              title={link.title}
              className="w-full flex-1 border-0 bg-white"
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
              allowFullScreen
              loading="lazy"
            />
            <a
              href={link.openUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-center py-2 px-3 bg-[#9B3653] text-white text-[11px] font-semibold hover:bg-[#822B44]"
            >
              Si no reproduce dentro del visor, abrir en la app ↗
            </a>
          </div>
        )}
      </div>

      <div className="px-1 space-y-0.5">
        <h4 className="font-bold text-sm text-[#242024] leading-snug">{link.title}</h4>
        <p className="text-xs text-[#6A5E63] line-clamp-2">{link.subtitle}</p>
      </div>
    </article>
  );
}

export function CapsulesView({
  activeCapsule,
  customCapsules,
  remoteCapsules,
  socialLinks,
  remoteSocialLinks,
  socialAccounts,
  onSelectCapsule,
  onOpenAdminStudio,
}: Props) {
  const [filterCat, setFilterCat] = useState<string>('Todas');

  const allCapsules = useMemo(
    () => mergeCatalogFeeds(CAPSULE_SCRIPTS, customCapsules, remoteCapsules),
    [customCapsules, remoteCapsules],
  );
  const allSocialLinks = useMemo(
    () => mergeSocialLinks(socialLinks, remoteSocialLinks),
    [socialLinks, remoteSocialLinks],
  );
  const customIdSet = useMemo(
    () => new Set(customCapsules.map((c) => c.id)),
    [customCapsules],
  );

  const categories = ['Todas', ...Array.from(new Set(allCapsules.map((c) => c.category)))];
  const visible =
    filterCat === 'Todas'
      ? allCapsules
      : allCapsules.filter((c) => c.category === filterCat);

  return (
    <div className="space-y-6">
      {/* Header + Admin Studio trigger */}
      <section className="rounded-3xl bg-[#FFFDF9] border border-[#E3D5CA] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[#9B3653] text-xs font-bold uppercase tracking-wider">
            <Film className="w-4 h-4" />
            Cápsulas Educativas &amp; Redes Oficiales
          </div>
          <h2 className="text-2xl font-bold text-[#242024]">
            Aprende en video sin saturar tu teléfono
          </h2>
          <p className="text-xs sm:text-sm text-[#6A5E63]">
            Reels conectados directo a Instagram (cero peso extra en la app) y animaciones Pizarra 90s en vivo.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAdminStudio}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#FAF6F0] border border-[#E3D5CA] hover:border-[#9B3653] text-xs font-bold text-[#9B3653] shrink-0 transition cursor-pointer"
        >
          <Sliders className="w-4 h-4" />
          Estudio Admin (Crear / Conectar)
        </button>
      </section>

      {/* Tier 1: Visual Connection to Instagram / Social Reels (9:16 editorial grid) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#9B3653]">
              Conexión visual en redes
            </span>
            <h3 className="text-xl font-bold text-[#242024]">
              Reels de {socialAccounts.instagramHandle || '@nutriologacarolinaa'}
            </h3>
          </div>
          {socialAccounts.instagramUrl && (
            <a
              href={socialAccounts.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9B3653] hover:underline"
            >
              Ver perfil completo en Instagram
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {allSocialLinks.map((link) => (
            <SocialReelCard key={link.id} link={link} />
          ))}
        </div>
      </section>

      {/* Tier 2: Live Procedural Pizarra 90s Animations (Base + Admin Created) */}
      <section className="space-y-3 pt-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#7B9652]">
            Motor Pizarra Mágica 90s + Nodos
          </span>
          <h3 className="text-xl font-bold text-[#242024]">
            Animaciones Interactivas en Vivo (0 MB)
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6">
            <Pizarra90sPlayer script={activeCapsule} />
          </div>

          <div className="lg:col-span-6 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCat(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                    filterCat === cat
                      ? 'bg-[#9B3653] text-white border-[#9B3653]'
                      : 'bg-[#FFFDF9] text-[#6A5E63] border-[#E3D5CA]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              {visible.map((c) => {
                const selected = c.id === activeCapsule.id;
                const isCustom = customIdSet.has(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onSelectCapsule(c)}
                    className={`w-full text-left p-4 rounded-2xl border transition flex items-start justify-between gap-3 cursor-pointer ${
                      selected
                        ? 'bg-[#F4E2EA]/60 border-[#9B3653]'
                        : 'bg-[#FFFDF9] border-[#E3D5CA] hover:border-[#9B3653]/50'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold text-[#9B3653] uppercase">
                          {c.category}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#FAF6F0] text-[#6A5E63] border border-[#E3D5CA]">
                          {c.theme === 'lcd_neon' ? 'LCD Neón' : 'Editorial 90s'}
                        </span>
                        {isCustom && (
                          <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-[#EEF5E6] text-[#526B36] font-semibold">
                            <Sparkles className="w-3 h-3" />
                            Admin
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-sm text-[#242024]">{c.title}</h4>
                      <p className="text-xs text-[#6A5E63]">{c.clinicalTag}</p>
                    </div>
                    <PlayCircle
                      className={`w-5 h-5 shrink-0 mt-1 ${
                        selected ? 'text-[#9B3653]' : 'text-[#8B7D82]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Tier 3: Official Social Channels Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-[#F4E2EA]/75 via-[#FAF6F0] to-[#EEF5E6]/75 border border-[#E3D5CA] p-5 space-y-3">
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-[#242024]">
            Conecta con {socialAccounts.instagramHandle || '@nutriologacarolinaa'} en todas sus redes
          </h3>
          <p className="text-xs text-[#6A5E63]">
            Recetas accesibles, educación en diabetes/RI y hábitos sostenibles sin culpa.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {socialAccounts.instagramUrl && (
            <a
              href={socialAccounts.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#9B3653] text-white text-xs font-semibold hover:bg-[#822B44] transition"
            >
              <Camera className="w-4 h-4" />
              Instagram Oficial
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}
          {socialAccounts.tiktokUrl && (
            <a
              href={socialAccounts.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#242024] text-white text-xs font-semibold hover:bg-[#3A343A] transition"
            >
              TikTok
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}
          {socialAccounts.facebookUrl && (
            <a
              href={socialAccounts.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#3DA3B5] text-white text-xs font-semibold hover:opacity-90 transition"
            >
              Facebook
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}
          {socialAccounts.youtubeUrl && (
            <a
              href={socialAccounts.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#C93B3B] text-white text-xs font-semibold hover:opacity-90 transition"
            >
              YouTube
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}
          {socialAccounts.threadsUrl && (
            <a
              href={socialAccounts.threadsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#242024] text-white text-xs font-semibold hover:bg-[#3A343A] transition"
            >
              Threads {socialAccounts.instagramHandle}
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}
          <a
            href={`https://wa.me/${socialAccounts.whatsappPhone || '5219982691057'}?text=Hola%2C+quiero+agendar+una+consulta`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#7B9652] text-white text-xs font-semibold hover:bg-[#667E42] transition"
          >
            <MessageCircle className="w-4 h-4" />
            Agenda tu consulta
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>
    </div>
  );
}
