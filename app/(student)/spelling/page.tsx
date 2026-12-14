"use client";
import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useStableNow } from "@/lib/use-stable-now";
import {
  spellingIndex,
  spellingFridays,
  spellingSet,
  markSpelling,
} from "@/lib/spelling";
import { CosmoAvatar } from "@/components/shared/cosmo-avatar";
import { Button } from "@/components/ui/button";
import { Volume2, AudioLines, Rabbit, Turtle } from "lucide-react";
import { grade } from "@/lib/grades";

export default function SpellingPage() {
  return (
    <Suspense>
      <Spelling />
    </Suspense>
  );
}
function Spelling() {
  const params = useSearchParams();
  const year = useQuery(api.calendar.getSchoolYear);
  const now = new Date(useStableNow());
  const dates = spellingFridays(year ?? null);
  const requested = params.get("friday");
  if (year === undefined) return <p role="status">Loading Friday quizzes…</p>;
  if (!dates.length)
    return <p>No Friday quizzes scheduled this school year.</p>;
  if (requested && !dates.includes(requested))
    return (
      <p>
        This quiz is no longer scheduled.{" "}
        <Link className="underline" href="/spelling">
          Choose a Friday
        </Link>
      </p>
    );
  now.setUTCDate(now.getUTCDate() + 4 - ((now.getUTCDay() + 6) % 7));
  const friday =
    requested ??
    dates.find((d) => d >= now.toISOString().slice(0, 10)) ??
    dates[dates.length - 1];
  return <FridayQuiz key={friday} friday={friday} dates={dates} />;
}

function displayDate(date: string) {
  return new Date(date + "T12:00:00Z").toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function FridayQuiz({ friday, dates }: { friday: string; dates: string[] }) {
  const router = useRouter();
  const pack = spellingIndex(friday);
  const [answers, setAnswers] = useState<string[]>([]);
  const [guess, setGuess] = useState("");
  const [slow, setSlow] = useState(false);
  const [started, setStarted] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ReturnType<typeof markSpelling>>();
  const [busy, setBusy] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [peek, setPeek] = useState(false);
  const preview = useQuery(api.userProfiles.getMine)?.role === "parent";
  const submit = useMutation(api.progress.submitSpelling);
  const input = useRef<HTMLInputElement>(null);
  const [title, words] = spellingSet(pack);
  const index = answers.length;
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  function stop() {
    if (utterance.current) {
      utterance.current.onerror = null;
      window.speechSynthesis.cancel();
      utterance.current = null;
    }
  }
  useEffect(() => () => stop(), []);
  function speak(i: number, sentence = false, half = slow) {
    stop();
    setStarted(true);
    setPeek(false);
    if (!window.speechSynthesis) {
      setFallback(true);
      return;
    }
    const [word, line] = words[i];
    const u = new SpeechSynthesisUtterance(
      sentence ? line : "Please spell " + word + ". " + word + ".",
    );
    utterance.current = u;
    u.lang = "en-GB";
    u.rate = half ? 0.65 : 0.92;
    u.onerror = () => setFallback(true);
    window.speechSynthesis.speak(u);
    input.current?.focus();
  }
  function reset() {
    stop();
    setResult(undefined);
    setStarted(false);
    setGuess("");
    setAnswers([]);
    setError("");
    setPeek(false);
  }
  async function next() {
    if (!guess.trim() || busy) return;
    const all = [...answers, guess.trim()];
    if (all.length < words.length) {
      setAnswers(all);
      setGuess("");
      speak(all.length);
      return;
    }
    stop();
    setBusy(true);
    setError("");
    try {
      setResult(
        preview
          ? markSpelling(pack, all)
          : await submit({ friday, answers: all }),
      );
    } catch {
      setError(
        "Couldn’t save this test. Check your connection and make sure you are signed in as the student, then retry.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Spelling with Cosmo</h1>
        <Link className="text-sm text-sky-300" href="/progress">
          My report card →
        </Link>
      </header>
      <section className="space-y-6 rounded-3xl border border-cyan-300/20 bg-gradient-to-br from-sky-900/40 via-slate-900 to-indigo-950/60 p-5 sm:p-8">
        <div className="flex items-center gap-4">
          <CosmoAvatar className="size-20" />
          <div>
            <p className="text-xs uppercase tracking-widest text-cyan-200">
              {displayDate(friday)} · 10 words
            </p>
            <h2 className="text-2xl font-bold">{title}</h2>
          </div>
        </div>
        {preview && (
          <p className="text-sm text-amber-200">
            Parent preview · Switch to the student account to save grades.
          </p>
        )}
        {!started ? (
          <>
            <p>
              Listen to ten tricky words. Ask for a sentence or slow down my
              voice any time. Use British spelling. Capitals don’t affect your
              score.
            </p>
            <select
              aria-label="Choose a Friday spelling quiz"
              className="w-full rounded-xl bg-slate-800 p-3"
              value={friday}
              onChange={(e) =>
                router.push("/spelling?friday=" + e.target.value)
              }
            >
              {dates.map((date) => (
                <option key={date} value={date}>
                  {displayDate(date)} · {spellingSet(spellingIndex(date))[0]}
                </option>
              ))}
            </select>
            <Button className="w-full py-6" onClick={() => speak(0)}>
              <AudioLines />
              Start listening
            </Button>
          </>
        ) : result ? (
          <div className="space-y-4" aria-live="polite">
            <h3 className="text-3xl font-bold">
              {result.score}/{words.length} ·{" "}
              {grade(Math.round((result.score * 100) / words.length))}
            </h3>
            {result.results.map((r) => (
              <p
                key={r.word}
                className={r.correct ? "text-emerald-300" : "text-amber-200"}
              >
                {r.correct ? "✓ " : r.answer + " → "}
                <b>{r.word}</b>
              </p>
            ))}
            <div className="flex gap-3">
              <Button variant="outline" onClick={reset}>
                Try again
              </Button>
              <Button
                onClick={() =>
                  router.push(preview ? "/parent/calendar" : "/calendar")
                }
              >
                Back to calendar
              </Button>
            </div>
          </div>
        ) : (
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              void next();
            }}
          >
            <div className="flex gap-2">
              {words.map((_, i) => (
                <div
                  key={i}
                  className={
                    "h-2 flex-1 rounded " +
                    (i < index
                      ? "bg-emerald-400"
                      : i === index
                        ? "bg-sky-400"
                        : "bg-white/10")
                  }
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={() => speak(index)}>
                <Volume2 /> Repeat
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => speak(index, true)}
              >
                Use in a sentence
              </Button>
              <Button
                type="button"
                variant="outline"
                aria-pressed={slow}
                onClick={() => {
                  setSlow(!slow);
                  speak(index, false, !slow);
                }}
              >
                {slow ? <Rabbit /> : <Turtle />}
                {slow ? "Normal speed" : "Slow down"}
              </Button>
            </div>
            <label className="block" aria-live="polite">
              Word {index + 1} of {words.length}
              <input
                autoFocus
                ref={input}
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={48}
                className="mt-2 block w-full rounded-xl border border-white/20 bg-black/30 p-4 text-xl tracking-wide"
              />
            </label>
            {fallback && (
              <p role="alert">
                Speech unavailable. Ask an adult to read aloud.{" "}
                <button
                  type="button"
                  className="underline"
                  onClick={() => setPeek(!peek)}
                >
                  {peek
                    ? words[index].join(" · ") + " (hide)"
                    : "Show adult prompt"}
                </button>
              </p>
            )}
            {error && <p role="alert">{error}</p>}
            <Button className="w-full py-5" disabled={busy || !guess.trim()}>
              {busy
                ? "Saving…"
                : index === words.length - 1
                  ? "Mark my test"
                  : "Next word"}
            </Button>
            <button
              type="button"
              disabled={busy}
              onClick={reset}
              className="text-sm text-slate-400"
            >
              Restart set
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
