"use client";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useStableNow } from "@/lib/use-stable-now";
import { ReportCard } from "@/components/shared/report-card";
import { Trophy } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function ProgressPage() {
  const now = useStableNow();
  const overview = useQuery(api.dashboard.studentOverview, { now });
  const badges = overview?.earnedBadges;
  return (
    <div className="max-w-5xl space-y-6">
      <div className="space-y-5 print:hidden">
        <h1 className="text-3xl font-bold">My progress</h1>
        {overview && (
          <>
            <div className="rounded-3xl border border-sky-300/25 bg-gradient-to-br from-blue-600/30 to-indigo-950/50 p-6">
              <p className="text-sm font-semibold text-cyan-200">
                Level {overview.level} · {overview.levelTitle} ·{" "}
                {overview.streak} day streak
              </p>
              <h2 className="my-3 text-2xl font-bold">
                {overview.weeklyPlanned
                  ? overview.weeklyDone +
                    " of " +
                    overview.weeklyPlanned +
                    " lessons this week"
                  : "No lessons scheduled this week"}
              </h2>
              <Progress
                value={overview.weeklyGoalPct}
                aria-label="Weekly lesson progress"
              />
              <div className="mt-4 flex flex-wrap gap-4 text-sm">
                <Link href="/calendar">Open calendar →</Link>
                <Link href="/spelling">Spelling challenge →</Link>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {overview.subjectProgress.map((s) => (
                <Link
                  key={s._id}
                  href={"/subjects/" + s.slug}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4 hover:border-sky-400"
                >
                  <h3 className="font-semibold">{s.name}</h3>
                  <p className="my-2 text-xs text-slate-300">
                    {s.completed} / {s.total} complete · {s.pct}%
                  </p>
                  <Progress value={s.pct} aria-label={s.name} />
                </Link>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Trophy className="text-amber-300" />
              <b>{overview.badgeCount} badges</b>
              {badges?.map((b) => (
                <span
                  className="rounded-full bg-amber-400/10 px-3 py-1 text-xs text-amber-200"
                  key={b._id}
                >
                  {b.title}
                </span>
              ))}
            </div>
          </>
        )}
      </div>
      <ReportCard />
    </div>
  );
}
