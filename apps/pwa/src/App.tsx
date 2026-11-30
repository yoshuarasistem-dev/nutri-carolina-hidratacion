import { CAPSULE_SCRIPTS, type CapsuleScript } from '@nutri-carolina/video-engine-90s';
import { BookOpen, Droplets, Film, HeartHandshake, Moon, Search, Sun, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminStudioView } from './components/AdminStudioView.tsx';
import { CapsulesView } from './components/CapsulesView.tsx';
import { ConsentGateModal } from './components/ConsentGateModal.tsx';
import { ConsultPrivacyView } from './components/ConsultPrivacyView.tsx';
import { GuidesView, type GuidesSubMode } from './components/GuidesView.tsx';
import type { CourseViewTarget } from './components/MiniCourseSection.tsx';
import { TodayHydrationView } from './components/TodayHydrationView.tsx';
import { searchAppContent, type SearchHit } from './lib/courseGraph.ts';
import {
  calculateReferenceGoalMl,
  summarizeHydrationDay,
  type BeverageDefinition,
} from './lib/physiology.ts';
import {
  mergeCatalogFeeds,
  mergeSocialLinks,
  type RemoteCatalogFeed,
  type SocialVideoLink,
} from './lib/socialFeed.ts';
import {
  appendDrinkToState,
  createInitialAppState,
  getTodayLocalEvents,
  loadAppState,
  saveAppState,
  tombstoneDrinkInState,
  wipeAllUserData,
  type PersistedAppState,
} from './lib/storage.ts';
import { fetchWeatherContextOnDemand, type WeatherContext } from './lib/weatherClient.ts';

type TabId = 'hoy' | 'capsulas' | 'guias' | 'consulta' | 'admin';

function readStoredTheme(): 'light' | 'dark' {
  try {
    return localStorage.getItem('carolina-tema') === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function App() {
  const [loaded, setLoaded] = useState(false);
  const [state, setState] = useState<PersistedAppState>(createInitialAppState);
  const [tab, setTab] = useState<TabId>('hoy');
  const [guidesSubMode, setGuidesSubMode] = useState<GuidesSubMode>('curso');
  const [courseView, setCourseView] = useState<CourseViewTarget>('hub');
  const [activeCapsule, setActiveCapsule] = useState<CapsuleScript>(CAPSULE_SCRIPTS[0]);
  const [weather, setWeather] = useState<WeatherContext | null>(null);
  const [remoteCapsules, setRemoteCapsules] = useState<CapsuleScript[]>([]);
  const [remoteSocialLinks, setRemoteSocialLinks] = useState<SocialVideoLink[]>([]);

  // Fiscus-inspired offline search & light/dark theme toggle
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>(readStoredTheme);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    document.documentElement.dataset.theme = themeMode;
    try {
      localStorage.setItem('carolina-tema', themeMode);
    } catch {
      // Safe fallback when storage restricted
    }
  }, [themeMode]);

  useEffect(() => {
    loadAppState().then((s) => {
      setState(s);
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (!loaded || !state.consent?.accepted) return;
    fetchWeatherContextOnDemand(state.profile.selectedCityId).then(setWeather);
  }, [loaded, state.consent?.accepted, state.profile.selectedCityId]);

  const syncRemoteFeed = useCallback(async (url: string) => {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`No se pudo cargar el feed (${res.status})`);
    }
    const json = (await res.json()) as RemoteCatalogFeed;
    const caps = Array.isArray(json.capsules) ? json.capsules : [];
    const soc = Array.isArray(json.socialLinks) ? json.socialLinks : [];
    setRemoteCapsules(caps);
    setRemoteSocialLinks(soc);
    return { countCapsules: caps.length, countSocial: soc.length };
  }, []);

  useEffect(() => {
    if (!loaded || !state.consent?.accepted || !state.remoteFeedUrl.trim()) return;
    syncRemoteFeed(state.remoteFeedUrl.trim()).catch(() => {});
  }, [loaded, state.consent?.accepted, state.remoteFeedUrl, syncRemoteFeed]);

  const allCapsules = useMemo(
    () => mergeCatalogFeeds(CAPSULE_SCRIPTS, state.customCapsules, remoteCapsules),
    [state.customCapsules, remoteCapsules],
  );
  const searchResults = useMemo(
    () => searchAppContent(searchQuery, allCapsules),
    [searchQuery, allCapsules],
  );

  const commitState = (next: PersistedAppState) => {
    setState(next);
    saveAppState(next).catch(() => {});
  };

  const handleMarkLessonVisited = (lessonId: string) => {
    const prev = state.courseProgress;
    const visited = prev.visitedLessons.includes(lessonId)
      ? prev.visitedLessons
      : [...prev.visitedLessons, lessonId];
    commitState({
      ...state,
      courseProgress: {
        ...prev,
        visitedLessons: visited,
        lastLessonId: lessonId,
      },
    });
  };

  const handleCompleteEvaluation = () => {
    if (state.courseProgress.evaluationCompleted) return;
    commitState({
      ...state,
      courseProgress: {
        ...state.courseProgress,
        evaluationCompleted: true,
      },
    });
  };

  const handleOpenSearchHit = (hit: SearchHit) => {
    setSearchOpen(false);
    setSearchQuery('');
    if (hit.kind === 'leccion') {
      handleMarkLessonVisited(hit.id);
      setGuidesSubMode('curso');
      setCourseView(hit.id);
      setTab('guias');
    } else if (hit.kind === 'evaluacion') {
      setGuidesSubMode('curso');
      setCourseView('evaluacion');
      setTab('guias');
    } else if (hit.kind === 'capsula') {
      const cap = allCapsules.find((c) => c.id === hit.id);
      if (cap) setActiveCapsule(cap);
      setTab('capsulas');
    } else if (hit.kind === 'bebida') {
      setTab('hoy');
    }
  };

  if (!loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-[#6A5E63]">
        Abriendo tu espacio de hidratación…
      </div>
    );
  }

  if (!state.consent?.accepted) {
    return (
      <ConsentGateModal
        onAccept={({ consent, firstName, goalMode, customGoalMl }) => {
          commitState({
            ...state,
            consent,
            profile: {
              ...state.profile,
              firstName,
              goalMode,
              customGoalMl,
            },
          });
        }}
      />
    );
  }

  const goalMl = calculateReferenceGoalMl(state.profile.goalMode, state.profile.customGoalMl);
  const todayEvents = getTodayLocalEvents(state.events);
  const todaySummary = summarizeHydrationDay(todayEvents);

  const handleLogDrink = (bev: BeverageDefinition, ml: number) => {
    const next = appendDrinkToState(state, {
      beverageId: bev.id,
      label: bev.label,
      volumeMl: ml,
    });
    commitState(next);
  };

  const handleUndoDrink = (eventId: string) => {
    commitState(tombstoneDrinkInState(state, eventId));
  };

  const handleWipeAll = async () => {
    const reset = await wipeAllUserData();
    setState(reset);
    setRemoteCapsules([]);
    setRemoteSocialLinks([]);
    setCourseView('hub');
    setTab('hoy');
  };

  const navItems: Array<{ id: Exclude<TabId, 'admin'>; label: string; icon: typeof Droplets }> = [
    { id: 'hoy', label: 'Hoy', icon: Droplets },
    { id: 'capsulas', label: 'Cápsulas y Redes', icon: Film },
    { id: 'guias', label: 'Guías', icon: BookOpen },
    { id: 'consulta', label: 'Consulta', icon: HeartHandshake },
  ];

  return (
    <div className="min-h-screen pb-24 sm:pb-10">
      <header className="sticky top-0 z-20 backdrop-blur-md bg-[#FAF6F0]/90 border-b border-[#E3D5CA]">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" className="w-8 h-8 rounded-xl shrink-0" />
            <div className="min-w-0">
              <p className="font-editorial font-bold text-base text-[#242024] leading-none truncate">
                {state.socialAccounts.displayName}
              </p>
              <p className="text-[11px] font-semibold text-[#9B3653] truncate">
                {state.socialAccounts.instagramHandle} · Hidratación
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <nav className="hidden sm:flex items-center gap-1" aria-label="Navegación principal">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-[#9B3653] text-white shadow-sm'
                        : 'text-[#6A5E63] hover:text-[#242024] hover:bg-[#FFFDF9]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Buscar en la app"
              className="p-2 rounded-xl bg-[#FFFDF9] border border-[#E3D5CA] text-[#6A5E63] hover:text-[#9B3653] transition cursor-pointer"
              title="Buscar lección, bebida o cápsula"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setThemeMode((t) => (t === 'light' ? 'dark' : 'light'))}
              aria-label={themeMode === 'light' ? 'Activar modo nocturno' : 'Activar modo claro'}
              className="p-2 rounded-xl bg-[#FFFDF9] border border-[#E3D5CA] text-[#6A5E63] hover:text-[#9B3653] transition cursor-pointer"
              title={themeMode === 'light' ? 'Modo nocturno cálido' : 'Modo claro editorial'}
            >
              {themeMode === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Fiscus-inspired instant local search modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start justify-center p-4 pt-16"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-[#FFFDF9] border border-[#E3D5CA] p-4 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border border-[#E3D5CA] rounded-2xl px-3 py-2 bg-[#FAF6F0]">
              <Search className="w-4 h-4 text-[#9B3653] shrink-0" />
              <input
                autoFocus
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar lección, bebida, orina, café, potasio..."
                className="w-full bg-transparent text-sm text-[#242024] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 text-[#6A5E63] hover:text-[#242024] cursor-pointer"
                aria-label="Cerrar buscador"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {searchQuery.trim().length < 2 ? (
              <p className="text-xs text-[#6A5E63] px-1">
                Búsqueda 100% local sin internet (ej. «cafe», «orina», «20%», «potasio», «suero»).
              </p>
            ) : searchResults.length === 0 ? (
              <p className="text-xs text-[#6A5E63] px-1 py-2">
                No hay coincidencias para «{searchQuery}».
              </p>
            ) : (
              <ul className="divide-y divide-[#EFE5DC] max-h-80 overflow-y-auto">
                {searchResults.map((hit) => (
                  <li key={`${hit.kind}-${hit.id}`}>
                    <button
                      type="button"
                      onClick={() => handleOpenSearchHit(hit)}
                      className="w-full text-left py-2.5 px-2 hover:bg-[#FAF6F0] rounded-xl transition cursor-pointer"
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#9B3653]">
                        {hit.kind}
                      </span>
                      <p className="text-sm font-bold text-[#242024]">{hit.title}</p>
                      <p className="text-xs text-[#6A5E63] line-clamp-1">{hit.snippet}</p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      <main className="max-w-5xl mx-auto px-4 pt-5">
        {tab === 'hoy' && (
          <TodayHydrationView
            firstName={state.profile.firstName}
            goalMl={goalMl}
            todayEvents={todayEvents}
            selectedCityId={state.profile.selectedCityId}
            weather={weather}
            onChangeCity={(cityId) =>
              commitState({
                ...state,
                profile: { ...state.profile, selectedCityId: cityId },
              })
            }
            onLogDrink={handleLogDrink}
            onUndoDrink={handleUndoDrink}
            onOpenCapsule={(script) => {
              setActiveCapsule(script);
              setTab('capsulas');
            }}
            courseProgress={state.courseProgress}
            onOpenCourse={() => {
              setGuidesSubMode('curso');
              setCourseView(state.courseProgress.lastLessonId ?? '01-presentacion');
              if (!state.courseProgress.lastLessonId) {
                handleMarkLessonVisited('01-presentacion');
              }
              setTab('guias');
            }}
          />
        )}

        {tab === 'capsulas' && (
          <CapsulesView
            activeCapsule={activeCapsule}
            customCapsules={state.customCapsules}
            remoteCapsules={remoteCapsules}
            socialLinks={state.socialLinks}
            remoteSocialLinks={remoteSocialLinks}
            socialAccounts={state.socialAccounts}
            onSelectCapsule={setActiveCapsule}
            onOpenAdminStudio={() => setTab('admin')}
          />
        )}

        {tab === 'guias' && (
          <GuidesView
            subMode={guidesSubMode}
            onChangeSubMode={setGuidesSubMode}
            courseProgress={state.courseProgress}
            courseView={courseView}
            onSelectCourseView={setCourseView}
            onMarkLessonVisited={handleMarkLessonVisited}
            onCompleteEvaluation={handleCompleteEvaluation}
          />
        )}

        {tab === 'consulta' && (
          <ConsultPrivacyView
            state={state}
            goalMl={goalMl}
            todayTotalMl={todaySummary.totalFluidMl}
            onUpdateProfile={(patch) =>
              commitState({
                ...state,
                profile: { ...state.profile, ...patch },
              })
            }
            onWipeAllData={handleWipeAll}
            onOpenAdminStudio={() => setTab('admin')}
          />
        )}

        {tab === 'admin' && (
          <AdminStudioView
            adminPin={state.adminPin}
            customCapsules={state.customCapsules}
            socialLinks={state.socialLinks}
            socialAccounts={state.socialAccounts}
            remoteFeedUrl={state.remoteFeedUrl}
            onPublishCapsule={(script) => {
              commitState({
                ...state,
                customCapsules: [script, ...state.customCapsules],
              });
              setActiveCapsule(script);
            }}
            onDeleteCustomCapsule={(id) =>
              commitState({
                ...state,
                customCapsules: state.customCapsules.filter((c) => c.id !== id),
              })
            }
            onAddSocialLink={(link) =>
              commitState({
                ...state,
                socialLinks: [link, ...state.socialLinks],
              })
            }
            onDeleteSocialLink={(id) =>
              commitState({
                ...state,
                socialLinks: state.socialLinks.filter((s) => s.id !== id),
              })
            }
            onUpdateSocialAccounts={(accounts) =>
              commitState({
                ...state,
                socialAccounts: accounts,
              })
            }
            onUpdateRemoteFeedUrl={(url) =>
              commitState({
                ...state,
                remoteFeedUrl: url,
              })
            }
            onSyncRemoteFeed={syncRemoteFeed}
            onImportFeedBundle={(feed) =>
              commitState({
                ...state,
                socialAccounts: feed.socialAccounts
                  ? { ...state.socialAccounts, ...feed.socialAccounts }
                  : state.socialAccounts,
                customCapsules: mergeCatalogFeeds([], state.customCapsules, feed.capsules ?? []),
                socialLinks: mergeSocialLinks(state.socialLinks, feed.socialLinks ?? []),
              })
            }
            onUpdateAdminPin={(newPin) =>
              commitState({
                ...state,
                adminPin: newPin,
              })
            }
            onOpenCapsulesGallery={() => setTab('capsulas')}
          />
        )}
      </main>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Navegación móvil"
        className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFDF9]/95 backdrop-blur-md border-t border-[#E3D5CA] px-2 py-2 grid grid-cols-4 gap-1"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[11px] font-semibold transition cursor-pointer ${
                active ? 'text-[#9B3653] bg-[#F4E2EA]/60' : 'text-[#6A5E63]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-full px-0.5">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default App;
