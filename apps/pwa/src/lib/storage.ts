import type { CapsuleScript } from '@nutri-carolina/video-engine-90s';
import { decryptJsonAtRest, deleteDeviceKeyVault, encryptJsonAtRest } from './crypto.ts';
import {
  applyAppendOnlyMutation,
  createHydrationAppendEvent,
  type OutboxMutation,
} from './outbox.ts';
import type { GoalMode, HydrationEvent } from './physiology.ts';
import { createInitialCourseProgress, type CourseProgress } from './courseGraph.ts';
import {
  DEFAULT_SOCIAL_ACCOUNTS,
  DEFAULT_SOCIAL_LINKS,
  type SocialAccountsConfig,
  type SocialVideoLink,
} from './socialFeed.ts';

export const CONSENT_VERSION = '2026.1-SABG';
const DATA_DB_NAME = 'nutri_carolina_db_v1';
const DATA_STORE = 'state';
const STATE_RECORD_KEY = 'patient_vault';

export interface ConsentReceipt {
  accepted: boolean;
  consentVersion: string;
  acceptedAtUtc: string;
  authorityNotice: 'SABG';
}

export interface PatientProfile {
  firstName: string;
  goalMode: GoalMode;
  customGoalMl: number;
  selectedCityId: string;
}

export interface GamesProgressState {
  points: number;
  platesEvaluated: number;
  plateStreak: number;
  bestPlateStreak: number;
  unlockedBadges: string[];
  triedFoodIds: number[];
  semaforoBestScores: Array<{
    score: number;
    stars: number;
    levelLabel: string;
    dateIso: string;
  }>;
  nutriaCompletedDays: number;
  nutriaMomentIndex: number;
  nutriaDoneMoments: number[];
  nutriaTomorrowMoments: number[];
  nutriaSelectedBreakfast: number | null;
}

export interface MovementProgressState {
  totalRoutines: number;
  activeDaysIso: string[];
  stepsToday: number;
  stepsDateIso: string;
  dailyStepsGoal: number;
  stepsByWeekday: number[];
  remindersDemoEnabled: boolean;
}

export interface PersistedAppState {
  consent: ConsentReceipt | null;
  profile: PatientProfile;
  events: HydrationEvent[];
  outbox: OutboxMutation[];
  customCapsules: CapsuleScript[];
  socialLinks: SocialVideoLink[];
  socialAccounts: SocialAccountsConfig;
  remoteFeedUrl: string;
  adminPin: string;
  courseProgress: CourseProgress;
  gamesProgress: GamesProgressState;
  movementProgress: MovementProgressState;
}

export function createInitialGamesProgress(): GamesProgressState {
  return {
    points: 0,
    platesEvaluated: 0,
    plateStreak: 0,
    bestPlateStreak: 0,
    unlockedBadges: [],
    triedFoodIds: [],
    semaforoBestScores: [],
    nutriaCompletedDays: 0,
    nutriaMomentIndex: 0,
    nutriaDoneMoments: [],
    nutriaTomorrowMoments: [],
    nutriaSelectedBreakfast: null,
  };
}

export function createInitialMovementProgress(): MovementProgressState {
  return {
    totalRoutines: 0,
    activeDaysIso: [],
    stepsToday: 0,
    stepsDateIso: new Date().toISOString().slice(0, 10),
    dailyStepsGoal: 8000,
    stepsByWeekday: [0, 0, 0, 0, 0, 0, 0],
    remindersDemoEnabled: false,
  };
}

export function createInitialAppState(): PersistedAppState {
  return {
    consent: null,
    profile: {
      firstName: '',
      goalMode: 'na_neutra',
      customGoalMl: 2200,
      selectedCityId: 'guadalajara',
    },
    events: [],
    outbox: [],
    customCapsules: [],
    socialLinks: DEFAULT_SOCIAL_LINKS,
    socialAccounts: DEFAULT_SOCIAL_ACCOUNTS,
    remoteFeedUrl: '',
    adminPin: '1342',
    courseProgress: createInitialCourseProgress(),
    gamesProgress: createInitialGamesProgress(),
    movementProgress: createInitialMovementProgress(),
  };
}

function migrateLoadedState(parsed: Partial<PersistedAppState> | null | undefined): PersistedAppState {
  const base = createInitialAppState();
  if (!parsed) return base;
  const rawStepsWeek = parsed.movementProgress?.stepsByWeekday;
  const stepsByWeekday =
    Array.isArray(rawStepsWeek) && rawStepsWeek.length === 7
      ? rawStepsWeek.map((n) => (Number.isFinite(Number(n)) ? Number(n) : 0))
      : base.movementProgress.stepsByWeekday;

  return {
    consent: parsed.consent ?? null,
    profile: {
      ...base.profile,
      ...(parsed.profile ?? {}),
    },
    events: Array.isArray(parsed.events) ? parsed.events : [],
    outbox: Array.isArray(parsed.outbox) ? parsed.outbox : [],
    customCapsules: Array.isArray(parsed.customCapsules) ? parsed.customCapsules : [],
    socialLinks:
      Array.isArray(parsed.socialLinks) && parsed.socialLinks.length > 0
        ? parsed.socialLinks
        : base.socialLinks,
    socialAccounts: {
      ...base.socialAccounts,
      ...(parsed.socialAccounts ?? {}),
    },
    remoteFeedUrl: typeof parsed.remoteFeedUrl === 'string' ? parsed.remoteFeedUrl : '',
    adminPin: typeof parsed.adminPin === 'string' && parsed.adminPin.length >= 4 ? parsed.adminPin : '1342',
    courseProgress: {
      visitedLessons: Array.isArray(parsed.courseProgress?.visitedLessons)
        ? parsed.courseProgress.visitedLessons
        : [],
      evaluationCompleted: Boolean(parsed.courseProgress?.evaluationCompleted),
      lastLessonId:
        typeof parsed.courseProgress?.lastLessonId === 'string'
          ? parsed.courseProgress.lastLessonId
          : null,
    },
    gamesProgress: {
      ...base.gamesProgress,
      ...(parsed.gamesProgress ?? {}),
      unlockedBadges: Array.isArray(parsed.gamesProgress?.unlockedBadges)
        ? parsed.gamesProgress.unlockedBadges
        : [],
      triedFoodIds: Array.isArray(parsed.gamesProgress?.triedFoodIds)
        ? parsed.gamesProgress.triedFoodIds
        : [],
      semaforoBestScores: Array.isArray(parsed.gamesProgress?.semaforoBestScores)
        ? parsed.gamesProgress.semaforoBestScores
        : [],
      nutriaDoneMoments: Array.isArray(parsed.gamesProgress?.nutriaDoneMoments)
        ? parsed.gamesProgress.nutriaDoneMoments
        : [],
      nutriaTomorrowMoments: Array.isArray(parsed.gamesProgress?.nutriaTomorrowMoments)
        ? parsed.gamesProgress.nutriaTomorrowMoments
        : [],
    },
    movementProgress: {
      ...base.movementProgress,
      ...(parsed.movementProgress ?? {}),
      activeDaysIso: Array.isArray(parsed.movementProgress?.activeDaysIso)
        ? parsed.movementProgress.activeDaysIso
        : [],
      stepsByWeekday,
    },
  };
}

function openDataDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DATA_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(DATA_STORE)) {
        db.createObjectStore(DATA_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadAppState(): Promise<PersistedAppState> {
  if (typeof indexedDB === 'undefined' || typeof crypto === 'undefined' || !crypto.subtle) {
    return createInitialAppState();
  }
  const db = await openDataDb();
  try {
    const raw = await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction(DATA_STORE, 'readonly');
      const req = tx.objectStore(DATA_STORE).get(STATE_RECORD_KEY);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    if (!raw) return createInitialAppState();
    const parsed = await decryptJsonAtRest<Partial<PersistedAppState>>(raw as never);
    return migrateLoadedState(parsed);
  } catch {
    return createInitialAppState();
  } finally {
    db.close();
  }
}

export async function saveAppState(state: PersistedAppState): Promise<void> {
  if (typeof indexedDB === 'undefined' || typeof crypto === 'undefined' || !crypto.subtle) {
    return;
  }
  const encrypted = await encryptJsonAtRest(state);
  const db = await openDataDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(DATA_STORE, 'readwrite');
      tx.objectStore(DATA_STORE).put(encrypted, STATE_RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

export function appendDrinkToState(
  state: PersistedAppState,
  input: { beverageId: string; label: string; volumeMl: number },
): PersistedAppState {
  const ev = createHydrationAppendEvent({
    id: makeId(),
    opId: makeId(),
    timestampUtc: new Date().toISOString(),
    beverageId: input.beverageId,
    label: input.label,
    volumeMl: input.volumeMl,
  });
  const res = applyAppendOnlyMutation(state.events, { type: 'append', event: ev });
  return {
    ...state,
    events: res.events,
    outbox: res.outboxEntry ? [...state.outbox, res.outboxEntry] : state.outbox,
  };
}

export function tombstoneDrinkInState(
  state: PersistedAppState,
  targetId: string,
): PersistedAppState {
  const res = applyAppendOnlyMutation(state.events, {
    type: 'tombstone',
    targetId,
    opId: makeId(),
    deletedAtUtc: new Date().toISOString(),
  });
  return {
    ...state,
    events: res.events,
    outbox: res.outboxEntry ? [...state.outbox, res.outboxEntry] : state.outbox,
  };
}

export function getTodayLocalEvents(events: HydrationEvent[]): HydrationEvent[] {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  return events.filter((ev) => {
    const dt = new Date(ev.timestampUtc);
    return dt.getFullYear() === y && dt.getMonth() === m && dt.getDate() === d;
  });
}

export function generateWhatsAppSummary(
  state: PersistedAppState,
  goalMl: number,
  todayTotalMl: number,
): string {
  const nameLine = state.profile.firstName.trim()
    ? `Paciente: ${state.profile.firstName.trim()}`
    : 'Resumen personal de hidratación';
  const todayEvents = getTodayLocalEvents(state.events).filter((e) => e.deletedAt === null);
  const byDrink = new Map<string, number>();
  for (const ev of todayEvents) {
    byDrink.set(ev.label, (byDrink.get(ev.label) ?? 0) + ev.volumeMl);
  }
  const breakdown =
    Array.from(byDrink.entries())
      .map(([k, v]) => `- ${k}: ${v} mL`)
      .join('\n') || '- Sin registros hoy';

  return [
    'Hola Carolina, te comparto mi resumen de hidratación (enfoque bienestar, sin culpa):',
    nameLine,
    `Total sumado hoy: ${todayTotalMl} mL (referencia orientativa: ${goalMl} mL)`,
    'Detalle del día:',
    breakdown,
  ].join('\n');
}

export async function wipeAllUserData(): Promise<PersistedAppState> {
  if (typeof indexedDB !== 'undefined') {
    await new Promise<void>((resolve) => {
      const req = indexedDB.deleteDatabase(DATA_DB_NAME);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
      req.onblocked = () => resolve();
    });
    await deleteDeviceKeyVault();
  }
  if (typeof localStorage !== 'undefined') {
    localStorage.clear();
  }
  return createInitialAppState();
}
