import type { QueryCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
import { spellingFridays } from "../../lib/spelling";

// Derived from the school year so Friday assessments survive calendar regeneration.
export async function spellingSchedule(
  ctx: QueryCtx,
  userId: Id<"users"> | null,
  start: string,
  end: string,
) {
  const dates = spellingFridays(
    await ctx.db.query("schoolYear").first(),
  ).filter((date) => date >= start && date <= end);
  return Promise.all(
    dates.map(async (date) => {
      const best = userId
        ? await ctx.db
            .query("spellingAttempts")
            .withIndex("by_user_friday_score", (q) =>
              q.eq("userId", userId).eq("friday", date),
            )
            .order("desc")
            .first()
        : null;
      return { date, score: best?.score ?? null };
    }),
  );
}
