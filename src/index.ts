/** An instant in integer UTC epoch milliseconds, or a valid Date. */
export type Instant = Date | number;
export interface VisitWindow {
  opens: Instant;
  closes: Instant;
  /** Last time to join the queue. */
  lastEntry?: Instant;
  /** Optional deadline for the start of service, after waiting. */
  lastStart?: Instant;
}
export interface Venue {
  id: string;
  windows: readonly VisitWindow[];
  travelMinutes: number;
  waitMinutes?: number;
  serviceMinutes: number;
  bufferMinutes?: number;
}
export type Reason = 'ok' | 'entry-closed' | 'queue-too-long' | 'finish-too-late' | 'no-window';
export interface Visit {
  id: string;
  reason: Reason;
  canFinish: boolean;
  arrival: number;
  admission: number | null;
  start: number | null;
  finish: number | null;
  latestDeparture: number | null;
  slackMinutes: number | null;
  windowIndex: number | null;
}
function instant(x: Instant) {
  const v = x instanceof Date ? x.getTime() : x;
  if (!Number.isSafeInteger(v) || Math.abs(v) > 8640000000000000)
    throw new RangeError('Expected valid epoch milliseconds');
  return v;
}
function minutes(n: number) {
  if (!Number.isSafeInteger(n) || n < 0 || n > 5256000)
    throw new RangeError('Expected whole minutes in [0, 5256000]');
  return n * 60000;
}
/** Pick the earliest successful finish. If all windows fail, explain the closest miss. */
export function evaluateVisit(venue: Venue, now: Instant = Date.now()): Visit {
  const time = instant(now),
    travel = minutes(venue.travelMinutes),
    wait = minutes(venue.waitMinutes ?? 0),
    service = minutes(venue.serviceMinutes),
    buffer = minutes(venue.bufferMinutes ?? 0);
  if (typeof venue.id !== 'string' || !venue.id.trim()) throw new TypeError('Missing venue ID');
  const arrival = instant(time + travel);
  const candidates = venue.windows.map((w, windowIndex): Visit => {
    const open = instant(w.opens),
      close = instant(w.closes);
    const entry = instant(w.lastEntry ?? close),
      deadline = instant(w.lastStart ?? close);
    if (open >= close || entry < open || entry > close || deadline < open || deadline > close)
      throw new RangeError('Invalid service window');
    const admission = Math.max(arrival, open),
      start = instant(admission + wait),
      finish = instant(start + service);
    const latest = Math.min(entry, deadline - wait, close - service - buffer - wait);
    const latestDeparture = latest < open ? null : instant(latest - travel);
    const reason =
      admission > entry
        ? 'entry-closed'
        : start > deadline
          ? 'queue-too-long'
          : finish + buffer > close
            ? 'finish-too-late'
            : 'ok';
    return {
      id: venue.id,
      arrival,
      admission,
      start,
      finish,
      reason,
      canFinish: reason === 'ok',
      latestDeparture,
      slackMinutes: latestDeparture === null ? null : (latestDeparture - time) / 60000,
      windowIndex,
    };
  });
  return (
    candidates.sort(
      (a, b) =>
        Number(b.canFinish) - Number(a.canFinish) ||
        (a.canFinish
          ? a.finish! - b.finish!
          : (b.latestDeparture ?? -Infinity) - (a.latestDeparture ?? -Infinity)),
    )[0] ?? {
      id: venue.id,
      arrival,
      admission: null,
      start: null,
      finish: null,
      latestDeparture: null,
      slackMinutes: null,
      windowIndex: null,
      canFinish: false,
      reason: 'no-window',
    }
  );
}
/** Filter and order venues using one clock snapshot. */
export function findVisits(
  venues: readonly Venue[],
  options: {
    now?: Instant;
    includeMisses?: boolean;
    compare?: (a: Visit, b: Visit) => number;
  } = {},
): Visit[] {
  const now = options.now ?? Date.now();
  return venues
    .map((v) => evaluateVisit(v, now))
    .filter((r) => r.canFinish || options.includeMisses)
    .sort(
      options.compare ??
        ((a, b) =>
          Number(b.canFinish) - Number(a.canFinish) ||
          (a.finish ?? Infinity) - (b.finish ?? Infinity)),
    );
}
