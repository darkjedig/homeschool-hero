import type { Doc, Id } from "../_generated/dataModel";

type Slot = Doc<"calendarEntries">;
type Year = Doc<"schoolYear">;
export type Recovery = { start: string; end: string; resume: string };
const day = (iso: string) => Date.parse(iso + "T00:00:00Z");
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const DAY = 86400000;

/** Preserve completed slots, edited subject order and all lesson IDs. Empty
 * rotation slots are spare capacity. Never silently truncate at year end. */
export function planRecovery(
  year: Year,
  entries: Slot[],
  done: Set<Id<"lessons">>,
  dates: Recovery,
) {
  const { start, end, resume } = dates;
  if (
    ![start, end, resume].every(
      (d) => Number.isFinite(day(d)) && iso(day(d)) === d,
    ) ||
    start < year.startDate ||
    end < start ||
    resume <= end ||
    resume > year.endDate
  ) {
    throw new Error(
      "Choose a valid break and a later return within this school year.",
    );
  }
  const sorted = entries
    .filter((e) => e.date >= start && e.date <= year.endDate)
    .sort((a, b) => a.date.localeCompare(b.date) || a.slotOrder - b.slotOrder);
  const pinned = (e: Slot) => !!e.lessonId && done.has(e.lessonId);
  if (
    sorted.some(
      (e) =>
        e.date >= resume &&
        e.lessonId &&
        !pinned(e) &&
        year.holidays.some((h) => h.start <= e.date && e.date <= h.end),
    )
  ) {
    throw new Error(
      "Resolve lessons already scheduled on a future holiday first.",
    );
  }
  const missed = sorted.filter(
    (e) => e.date < resume && !pinned(e) && e.lessonId,
  );
  const updates: { target: Slot; source: Slot }[] = [];
  const extra: Omit<Slot, "_id" | "_creationTime">[] = [];
  let endDate = year.endDate;
  for (const subjectId of new Set(missed.map((e) => e.subjectId))) {
    const slots = sorted.filter((e) => e.subjectId === subjectId && !pinned(e));
    const queue = slots.filter((e) => e.lessonId);
    for (const target of slots) {
      if (
        target.date < resume ||
        year.holidays.some(
          (h) => h.start <= target.date && h.end >= target.date,
        )
      )
        continue;
      // Don't pull future assignments forward once the backlog is exhausted.
      if (!queue.length || queue[0].date > target.date) continue;
      const source = queue.shift();
      if (source && source._id !== target._id) updates.push({ target, source });
    }
    let weekIndex = sorted[sorted.length - 1]?.weekIndex ?? 0;
    for (let i = 1; queue.length && i <= 366; i++) {
      const t = day(year.endDate) + i * DAY;
      const date = iso(t);
      const dow = new Date(t).getUTCDay();
      if (
        !year.weekdays.includes(dow) ||
        year.holidays.some((h) => h.start <= date && h.end >= date)
      )
        continue;
      if (dow === Math.min(...year.weekdays)) weekIndex++;
      const slotOrder =
        year.rotation
          .find((r) => r.dayOfWeek === dow)
          ?.subjectIds.indexOf(subjectId) ?? -1;
      if (slotOrder < 0) continue;
      const { lessonId, lessonTitle, pointsAwarded, label } = queue.shift()!;
      extra.push({
        subjectId,
        date,
        weekIndex,
        slotOrder,
        lessonId,
        lessonTitle,
        pointsAwarded,
        label,
      });
      if (date > endDate) endDate = date;
    }
    if (queue.length)
      throw new Error(
        "A subject has no remaining rotation. Check the calendar before rescheduling.",
      );
  }
  return {
    updates,
    extra,
    missed,
    endDate,
    preserved: sorted.filter((e) => e.date < resume && pinned(e)).length,
  };
}
