import type { HydrationEvent } from './physiology.ts';

export interface OutboxMutation {
  opId: string;
  entityType: 'hydration_event' | 'consent_receipt' | 'profile_update';
  action: 'append' | 'tombstone';
  createdAtUtc: string;
  payload: unknown;
  synced: boolean;
}

export function createHydrationAppendEvent(input: {
  id: string;
  opId: string;
  timestampUtc: string;
  beverageId: string;
  label: string;
  volumeMl: number;
}): HydrationEvent {
  return {
    id: input.id,
    opId: input.opId,
    timestampUtc: input.timestampUtc,
    beverageId: input.beverageId,
    label: input.label,
    volumeMl: Math.max(10, Math.round(input.volumeMl)),
    hydrationFactor: 1,
    deletedAt: null,
    synced: false,
  };
}

/**
 * Reducer puro append-only + tombstones (AUD-04):
 * - Idempotente por `opId` y `id`
 * - Nunca elimina físicamente la fila hasta purga total voluntaria del usuario
 */
export function applyAppendOnlyMutation(
  events: HydrationEvent[],
  mutation:
    | { type: 'append'; event: HydrationEvent }
    | { type: 'tombstone'; targetId: string; opId: string; deletedAtUtc: string },
): { events: HydrationEvent[]; outboxEntry: OutboxMutation | null } {
  if (mutation.type === 'append') {
    const duplicate = events.some(
      (e) => e.opId === mutation.event.opId || e.id === mutation.event.id,
    );
    if (duplicate) {
      return { events, outboxEntry: null };
    }
    const next = [...events, mutation.event];
    return {
      events: next,
      outboxEntry: {
        opId: mutation.event.opId,
        entityType: 'hydration_event',
        action: 'append',
        createdAtUtc: mutation.event.timestampUtc,
        payload: mutation.event,
        synced: false,
      },
    };
  }

  let changed = false;
  const next = events.map((ev) => {
    if (ev.id === mutation.targetId && ev.deletedAt === null) {
      changed = true;
      return { ...ev, deletedAt: mutation.deletedAtUtc, synced: false };
    }
    return ev;
  });

  if (!changed) {
    return { events, outboxEntry: null };
  }

  return {
    events: next,
    outboxEntry: {
      opId: mutation.opId,
      entityType: 'hydration_event',
      action: 'tombstone',
      createdAtUtc: mutation.deletedAtUtc,
      payload: { targetId: mutation.targetId, deletedAtUtc: mutation.deletedAtUtc },
      synced: false,
    },
  };
}
