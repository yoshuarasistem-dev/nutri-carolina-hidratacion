import type { HydrationEvent } from './physiology.ts';
import type { GamesProgressState, MovementProgressState } from './storage.ts';

export interface WeekdayHydrationSlot {
  label: string;
  dateIso: string;
  totalMl: number;
  isToday: boolean;
  hasActivity: boolean;
}

export interface GentleStreakSummary {
  weekSlots: WeekdayHydrationSlot[];
  activeWeekDays: number;
  gentleStreakDays: number;
  headline: string;
  subline: string;
}

const WEEKDAY_LABELS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Computes weekly hydration days and a non-punitive streak ("un día de descanso no la borra").
 * Counts active days cleanly without negative messaging or shame.
 */
export function computeGentleWeekProgress(
  events: HydrationEvent[],
  goalMl: number,
  nowMs = Date.now(),
): GentleStreakSummary {
  const now = new Date(nowMs);
  now.setHours(0, 0, 0, 0);
  const jsDay = now.getDay(); // 0=Sun..6=Sat
  const mondayOffset = jsDay === 0 ? 6 : jsDay - 1;
  const monday = new Date(now);
  monday.setDate(now.getDate() - mondayOffset);

  const byDate = new Map<string, number>();
  for (const ev of events) {
    if (ev.deletedAt !== null) continue;
    const dt = new Date(ev.timestampUtc);
    const key = toLocalDateKey(dt);
    byDate.set(key, (byDate.get(key) ?? 0) + ev.volumeMl);
  }

  const todayKey = toLocalDateKey(now);
  const weekSlots: WeekdayHydrationSlot[] = WEEKDAY_LABELS.map((label, idx) => {
    const slotDate = new Date(monday);
    slotDate.setDate(monday.getDate() + idx);
    const dateIso = toLocalDateKey(slotDate);
    const totalMl = byDate.get(dateIso) ?? 0;
    return {
      label,
      dateIso,
      totalMl,
      isToday: dateIso === todayKey,
      hasActivity: totalMl > 0,
    };
  });

  const activeWeekDays = weekSlots.filter((s) => s.hasActivity).length;

  // Kind streak: count consecutive active days up to today, allowing up to 1 grace rest day in the past 7 days
  let gentleStreakDays = 0;
  let restDaysUsed = 0;
  for (let offset = 0; offset < 30; offset += 1) {
    const probe = new Date(now);
    probe.setDate(now.getDate() - offset);
    const key = toLocalDateKey(probe);
    const total = byDate.get(key) ?? 0;
    if (total > 0) {
      gentleStreakDays += 1;
    } else if (offset === 0) {
      // Today is still in progress: don't break yesterday's gentle momentum
      continue;
    } else if (restDaysUsed === 0) {
      // One rest day does not erase progress ("tu racha es amable")
      restDaysUsed += 1;
    } else {
      break;
    }
  }

  const todayMl = byDate.get(todayKey) ?? 0;
  const todayPct = Math.min(100, Math.round((todayMl / Math.max(1, goalMl)) * 100));

  let headline = 'Cada sorbo suma a tu ritmo';
  let subline = 'Tu racha es amable: un día de descanso no borra tu constancia.';

  if (todayPct >= 100) {
    headline = '¡Referencia de hoy alcanzada con calma!';
    subline = `Llevas ${activeWeekDays} día(s) registrando esta semana. Escucha tu sed el resto del día.`;
  } else if (gentleStreakDays >= 3) {
    headline = `${gentleStreakDays} días cuidando tu hidratación`;
    subline = 'Un día tranquilo o de descanso no reinicia tu avance. Aquí seguimos contigo.';
  } else if (todayMl > 0) {
    headline = `Hoy ya sumaste ${todayMl} mL (${todayPct}%)`;
    subline = 'Distribuye tus tomas poco a poco (< 850 mL por hora para mayor comodidad).';
  }

  return {
    weekSlots,
    activeWeekDays,
    gentleStreakDays,
    headline,
    subline,
  };
}

export interface HydrationMilestoneBadge {
  id: string;
  icon: string;
  name: string;
  desc: string;
  earned: boolean;
}

export function computeGlobalBadges(input: {
  activeEventsCount: number;
  streakDays: number;
  visitedLessonsCount: number;
  evalCompleted: boolean;
  gamesProgress: GamesProgressState;
  movementProgress: MovementProgressState;
}): HydrationMilestoneBadge[] {
  const { activeEventsCount, streakDays, visitedLessonsCount, evalCompleted, gamesProgress, movementProgress } =
    input;

  return [
    {
      id: 'primer_sorbo',
      icon: '💧',
      name: 'Primer sorbo',
      desc: 'Registra tu primera bebida',
      earned: activeEventsCount >= 1,
    },
    {
      id: 'racha_amable',
      icon: '🔥',
      name: 'Racha amable',
      desc: '3 días cuidando tu agua',
      earned: streakDays >= 3,
    },
    {
      id: 'primer_plato',
      icon: '🍽️',
      name: 'Plato saludable',
      desc: 'Evalúa tu primer plato SMAE',
      earned: gamesProgress.platesEvaluated >= 1 || gamesProgress.unlockedBadges.includes('primero'),
    },
    {
      id: 'combo_hierro',
      icon: '🔗',
      name: 'Hierro + Vit. C',
      desc: 'Combina hierro y vitamina C',
      earned: gamesProgress.unlockedBadges.includes('combo'),
    },
    {
      id: 'nutria_feliz',
      icon: '🦦',
      name: 'Amiga de la nutria',
      desc: 'Completa un día con la nutria',
      earned: gamesProgress.nutriaCompletedDays >= 1,
    },
    {
      id: 'aprendiz_bhi',
      icon: '🎓',
      name: 'Mente curiosa',
      desc: 'Completa evaluación o 3 lecciones',
      earned: evalCompleted || visitedLessonsCount >= 3,
    },
    {
      id: 'metamorfosis_5',
      icon: '🦋',
      name: 'Semana en movimiento',
      desc: 'Registra rutinas o pasos en la semana',
      earned: movementProgress.activeDaysIso.length >= 5 || movementProgress.totalRoutines >= 5,
    },
  ];
}

/**
 * Generates Carolina's 1080x1080 square achievement card on Canvas 2D locally
 * (zero external fonts/CDNs, strictly non-weight-centric).
 */
export function renderAchievementCardCanvas(
  canvas: HTMLCanvasElement,
  data: {
    firstName: string;
    todayMl: number;
    goalMl: number;
    streakDays: number;
    activeWeekDays: number;
    movementDaysWeek: number;
    stepsToday: number;
    platesEvaluated: number;
  },
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = 1080;
  const h = 1080;
  canvas.width = w;
  canvas.height = h;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#050F2E');
  grad.addColorStop(0.45, '#0A2A5E');
  grad.addColorStop(0.78, '#0B4F8A');
  grad.addColorStop(1, '#7C2D52');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Decorative glowing circles (Metamorfosis style)
  ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
  ctx.beginPath();
  ctx.arc(930, 120, 240, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(242, 201, 210, 0.14)';
  ctx.beginPath();
  ctx.arc(120, 960, 260, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FDE68A';
  ctx.font = '700 40px sans-serif';
  ctx.fillText('B.E.B.E.R. · METAMORFOSIS', 72, 124);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 84px sans-serif';
  ctx.fillText('¡A mi ritmo, un día a la vez!', 72, 236);

  ctx.font = '600 50px sans-serif';
  ctx.fillStyle = '#F2C9D2';
  ctx.fillText(data.firstName.trim() || 'Mi avance saludable', 72, 326);

  const pct = Math.min(100, Math.round((data.todayMl / Math.max(1, data.goalMl)) * 100));
  const lines = [
    `💧 Hidratación hoy: ${data.todayMl} mL (${pct}% de referencia)`,
    `🔥 Racha amable: ${data.streakDays} día(s) · ${data.activeWeekDays}/7 esta semana`,
    `🦋 Movimiento semanal: ${data.movementDaysWeek}/5 días`,
    `👟 Pasos de hoy: ${data.stepsToday.toLocaleString('es-MX')} pasos`,
    `🥗 Platos saludables armados: ${data.platesEvaluated}`,
  ];

  ctx.fillStyle = '#E0F2FE';
  ctx.font = '500 38px sans-serif';
  let y = 448;
  for (const line of lines) {
    ctx.fillText(line, 72, y);
    y += 68;
  }

  ctx.font = 'italic 500 36px sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('“Lo importante no es la perfección, sino cuidarte sin culpa.”', 72, 875);

  ctx.font = '700 32px sans-serif';
  ctx.fillStyle = '#FDE68A';
  ctx.fillText('Dulce Carolina Abarca · @nutriologacarolinaa · Céd. 1342535', 72, 986);
}
