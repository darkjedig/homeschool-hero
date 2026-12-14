"use client";
import Link from "next/link";
import { useState } from "react";
import { useQuery } from "convex/react";
import { Printer, Award } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { grade, gradeBook } from "@/lib/grades";
import { Button } from "@/components/ui/button";

export function ReportCard({ parent = false }: { parent?: boolean }) {
  const year = useQuery(api.calendar.getSchoolYear);
  const [dates, setDates] = useState<{ start: string; end: string }>();
  const range =
    dates ?? (year ? { start: year.startDate, end: year.endDate } : undefined);
  const valid = range && range.start && range.end && range.start <= range.end;
  const data = useQuery(api.progress.report, valid ? range! : "skip");
  const book = data && !data.limited ? gradeBook(data.marks) : null;
  return (
    <section className="report space-y-5 rounded-3xl border border-white/10 bg-slate-950/50 p-5 md:p-7">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <Award className="text-amber-300" />{" "}
            {data && !data.limited ? data.name + "’s " : ""}Report card
          </h2>
          {range && (
            <p className="text-sm text-slate-400">
              {range.start} – {range.end} · {year?.name}
            </p>
          )}
        </div>
        <Button
          variant="outline"
          className="print:hidden"
          disabled={!book}
          onClick={() => window.print()}
        >
          <Printer /> Print / PDF
        </Button>
      </header>
      {range && (
        <div className="flex flex-wrap items-end gap-3 text-xs print:hidden">
          {(["start", "end"] as const).map((key) => (
            <label className="grid gap-1" key={key}>
              {key === "start" ? "From" : "Through"}
              <input
                type="date"
                className="rounded-lg bg-slate-800 p-2"
                value={range[key]}
                onChange={(e) => setDates({ ...range, [key]: e.target.value })}
              />
            </label>
          ))}
          <Button variant="ghost" onClick={() => setDates(undefined)}>
            School year
          </Button>
        </div>
      )}
      {!valid && year ? (
        <p>Choose a valid date range.</p>
      ) : data === undefined ? (
        <p>Gathering your scores…</p>
      ) : !data ? (
        <p>Student account unavailable.</p>
      ) : data.limited ? (
        <p>Choose a shorter date range to see every result.</p>
      ) : (
        book && (
          <>
            <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-cyan-400/10 p-4">
              <strong className="text-3xl text-cyan-200">
                {book.average === null
                  ? "No grades yet"
                  : grade(book.average) + " · " + book.average + "%"}
              </strong>
              <div className="text-sm">
                {book.count} graded assessments · {data.marks.length} attempts
                <br />
                {data.practice} practice activities completed
              </div>
            </div>
            <div className="divide-y divide-white/10">
              {book.subjects.map((s) => (
                <details key={s.name}>
                  <summary className="cursor-pointer py-3">
                    <span className="float-right font-bold text-cyan-200">
                      {s.pct}% · {grade(s.pct)}
                    </span>
                    {s.name}{" "}
                    <small className="text-slate-400">({s.items.length})</small>
                  </summary>
                  {s.items.map((m) => (
                    <div
                      key={m.key}
                      className="mb-2 flex justify-between gap-3 text-sm text-slate-300"
                    >
                      <span>
                        {new Date(m.at).toISOString().slice(0, 10)} · {m.title}
                      </span>
                      <b>{m.percentage}%</b>
                    </div>
                  ))}
                </details>
              ))}
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Each quiz, Friday challenge, weekly spelling quiz and lab test counts
              equally. Your best attempt in this period counts once. Practice
              and watching videos count towards progress only. A ≥ 90%, B ≥ 80%,
              C ≥ 70%, D ≥ 60%, F below 60%. Unattempted work is ungraded.
            </p>
            {book.review.length > 0 && (
              <div>
                <h3 className="font-semibold">Practise next</h3>
                {book.review.slice(0, 3).map((m) => (
                  <p key={m.key} className="mt-2 text-sm text-amber-200">
                    {parent ? (
                      m.title
                    ) : (
                      <Link className="underline" href={m.href}>
                        {m.title}
                      </Link>
                    )}{" "}
                    · {m.percentage}%
                  </p>
                ))}
              </div>
            )}
            {!!data.spellings.length && (
              <details className="print:hidden">
                <summary className="cursor-pointer">
                  Recent spelling feedback
                </summary>
                {data.spellings.map((s) => (
                  <p key={s.at} className="mt-2 text-sm">
                    {s.title} · {s.score}/{s.results.length}{" "}
                    <span className="text-cyan-200">
                      {s.results
                        .filter((r) => !r.correct)
                        .map((r) => r.answer + " → " + r.word)
                        .join(", ")}
                    </span>
                  </p>
                ))}
              </details>
            )}
          </>
        )
      )}
    </section>
  );
}
