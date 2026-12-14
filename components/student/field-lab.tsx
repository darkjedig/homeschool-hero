"use client";
import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { labs, fly, type Lab, assessLab } from "@/lib/labs";
import { physics, type Investigation } from "@/lib/physics";
import { Button } from "@/components/ui/button";
import { FlaskConical, Play } from "lucide-react";
import Link from "next/link";

export function FieldLab({
  title,
  lessonId,
}: {
  title: string;
  lessonId: Id<"lessons">;
}) {
  const sim = physics.find((s) => s.title === title);
  const lab = Object.prototype.hasOwnProperty.call(labs, title)
    ? labs[title]
    : null;
  if (!lab && !sim) return null;
  return (
    <section
      id="lab"
      className="scroll-mt-6 space-y-4 rounded-3xl border border-teal-300/25 bg-gradient-to-br from-teal-500/10 to-indigo-500/10 p-5"
    >
      <h2 className="flex items-center gap-2 font-bold text-teal-200">
        <FlaskConical size={18} />
        {lab?.title ?? "Physics lab"}
      </h2>
      {sim && <Experiment sim={sim} />}
      {lab && <Test lab={lab} lessonId={lessonId} />}
    </section>
  );
}
function Experiment({ sim }: { sim: Investigation }) {
  const [x, setX] = useState(sim.min);
  const [readings, setReadings] = useState<number[]>([]);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const { min, max, calculate } = sim;
  const y = calculate(x);
  const points = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  const top = Math.max(...points.map(calculate));
  const px = (n: number) => 25 + (430 * (n - min)) / (max - min);
  const py = (n: number) => 155 - (130 * calculate(n)) / top;
  return (
    <div className="space-y-4">
      <p className="text-sm">{sim.challenge}</p>
      <div className="rounded-2xl bg-slate-950 p-4">
        <div className="flex flex-wrap justify-between gap-2 text-sm text-slate-300">
          <span>
            {sim.variable} · {x} {sim.unit}
          </span>
          <b className="text-teal-200">
            {sim.result} · {Number(y.toFixed(2))} {sim.outputUnit}
          </b>
        </div>
        <svg
          viewBox="0 0 480 178"
          role="img"
          aria-label={sim.result + " against " + sim.variable}
          className="w-full"
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              d={"M25 " + (155 - 32.5 * i) + " H455"}
              stroke="#263552"
            />
          ))}
          <path d="M25 15 V155 H455" stroke="#7394ac" fill="none" />
          <polyline
            points={points.map((n) => px(n) + "," + py(n)).join(" ")}
            fill="none"
            stroke="#23e5c1"
            strokeWidth={3}
          />
          <path
            d={"M25 " + py(x) + " H" + px(x) + " V155"}
            stroke="#38bdf8"
            strokeDasharray="4 4"
            fill="none"
          />
          {readings.map((n) => (
            <circle key={n} cx={px(n)} cy={py(n)} r="4" fill="#fde68a" />
          ))}
          <circle cx={px(x)} cy={py(x)} r="6" fill="white" />
          <g fontSize="10" fill="#aac6de">
            <text x="24" y="170">
              {min}
            </text>
            <text x="455" y="170" textAnchor="end">
              {max}
            </text>
            <text x="25" y="12">
              {+top.toFixed(2)}
            </text>
            <text x="14" y="160">
              0
            </text>
          </g>
        </svg>
        <input
          type="range"
          className="w-full accent-teal-300"
          aria-label={sim.variable}
          min={min}
          max={max}
          value={x}
          onChange={(e) => setX(+e.target.value)}
        />
        {sim.title === "Pendulum clocks" && (
          <svg
            viewBox="0 0 300 135"
            className="mx-auto h-36"
            aria-label="A pendulum with an adjustable length"
          >
            <g
              className="pendulum"
              style={{
                transformOrigin: "150px 10px",
                animationDuration: y + "s",
              }}
            >
              <line
                x1="150"
                y1="10"
                x2="150"
                y2={10 + x * 0.72}
                stroke="white"
                strokeWidth="2"
              />
              <circle cx="150" cy={10 + x * 0.72} r="10" fill="#fbbf24" />
            </g>
            <circle cx="150" cy="10" r="4" fill="#5eead4" />
          </svg>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          onClick={() => setReadings([...new Set([...readings, x])].slice(-5))}
        >
          Record reading
        </Button>
        {readings.map((n) => (
          <span
            key={n}
            className="rounded-lg bg-slate-900 p-2 text-xs text-amber-200"
          >
            {n} {sim.unit} → {Number(calculate(n).toFixed(2))} {sim.outputUnit}
          </span>
        ))}
      </div>
      <label className="block text-sm">
        Predict {sim.result.toLowerCase()} at {sim.target} {sim.unit}. Round to
        two decimal places.
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <input
          aria-label="Prediction"
          className="w-32 rounded-xl bg-slate-950 p-3"
          type="number"
          step="any"
          value={answer}
          onChange={(e) => {
            setAnswer(e.target.value);
            setFeedback("");
          }}
        />
        {sim.outputUnit}
        <Button
          disabled={!answer}
          onClick={() =>
            setFeedback(
              Math.abs(+answer - calculate(sim.target)) < 0.0051
                ? "Correct! Now test your understanding in the quiz."
                : "Try placing the slider at " +
                    sim.target +
                    " and check the units.",
            )
          }
        >
          Check prediction
        </Button>
      </div>
      <p role="status">{feedback}</p>
    </div>
  );
}

function Test({ lab, lessonId }: { lab: Lab; lessonId: Id<"lessons"> }) {
  const [answers, setAnswers] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof assessLab>>();
  const preview = useQuery(api.userProfiles.getMine)?.role === "parent";
  const submit = useMutation(api.interactiveResults.submitLab);
  const total =
    lab.kind === "sequence"
      ? lab.pieces.length
      : lab.kind === "logic"
        ? 4
        : lab.kind === "numbers"
          ? 3
          : 1;
  function change(i: number, value: string) {
    setAnswers(
      Array.from({ length: total }, (_, j) =>
        i === j ? value : (answers[j] ?? ""),
      ),
    );
  }
  async function mark() {
    setBusy(true);
    setError("");
    try {
      if (lab.kind === "code") fly(answers[0]);
      setResult(
        preview ? assessLab(lab, answers) : await submit({ lessonId, answers }),
      );
    } catch {
      setError(
        "Check your work and your student sign-in, then retry. No grade was recorded here.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-4">
      {preview && (
        <p className="text-xs text-amber-200">
          Parent preview · Switch to the student account to save grades.
        </p>
      )}
      <p className="text-sm text-slate-200">{lab.hint}</p>
      <fieldset disabled={busy || !!result} className="space-y-3">
        {lab.kind === "numbers" &&
          lab.items.map(([q], i) => (
            <label
              key={q}
              className="flex items-center justify-between gap-2 rounded-xl bg-slate-950/50 p-3 text-sm"
            >
              {q}
              <input
                className="w-24 rounded-lg border border-sky-200/20 bg-slate-900 p-2"
                type="number"
                step="any"
                value={answers[i] ?? ""}
                onChange={(e) => change(i, e.target.value)}
              />
            </label>
          ))}
        {lab.kind === "logic" && (
          <>
            <div className="rounded-xl bg-slate-950 p-4 text-center font-mono text-xl text-teal-200">
              {lab.rule}
            </div>
            <p className="text-sm">
              Set the four outputs. 1 means on and 0 means off.
            </p>
            {lab.truth.map((_, i) => (
              <div key={i} className="flex items-center gap-3 font-mono">
                <span>
                  A {i >> 1} · B {i % 2}
                </span>
                <div
                  className={
                    "h-0.5 flex-1 " +
                    (answers[i] === "1" ? "bg-amber-300" : "bg-slate-600")
                  }
                />
                {["0", "1"].map((n) => (
                  <Button
                    key={n}
                    aria-label={
                      "A " + (i >> 1) + " B " + (i % 2) + " output " + n
                    }
                    aria-pressed={answers[i] === n}
                    variant={answers[i] === n ? "default" : "outline"}
                    onClick={() => change(i, n)}
                  >
                    {n}
                  </Button>
                ))}
              </div>
            ))}
          </>
        )}
        {lab.kind === "sequence" && (
          <>
            <div className="flex flex-wrap gap-2">
              {[...lab.pieces]
                .sort((a, b) => a.localeCompare(b))
                .map((piece) => (
                  <button
                    className="rounded-xl border border-white/20 bg-slate-900 px-3 py-2 text-left text-sm disabled:opacity-30"
                    key={piece}
                    disabled={answers.includes(piece)}
                    onClick={() => setAnswers([...answers, piece])}
                  >
                    {piece}
                  </button>
                ))}
            </div>
            <ol
              aria-live="polite"
              className="ml-3 min-h-16 space-y-2 border-l-2 border-teal-400/40 pl-4"
            >
              {answers.length === 0 && (
                <li className="text-sm text-slate-400">
                  Tap the tiles in order. Tap a placed tile to return it.
                </li>
              )}
              {answers.map((piece, i) => (
                <li
                  className="animate-in slide-in-from-left-3 fade-in duration-300"
                  key={piece}
                >
                  <button
                    className="rounded-lg bg-teal-300/10 p-2 text-left text-sm"
                    onClick={() =>
                      setAnswers(answers.filter((a) => a !== piece))
                    }
                  >
                    {i + 1} · {piece}
                  </button>
                </li>
              ))}
            </ol>
          </>
        )}
        {lab.kind === "code" && (
          <Courier lab={lab} update={(v) => change(0, v)} />
        )}
      </fieldset>
      {result ? (
        <div
          aria-live="polite"
          className="space-y-2 rounded-xl bg-black/30 p-4 text-sm"
        >
          <b>
            {preview ? "Preview" : "Saved"} · {result.score}/{result.total}
          </b>
          <p>{result.feedback.join("  ·  ")}</p>
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => {
                setAnswers(lab.kind === "code" ? answers : []);
                setResult(undefined);
              }}
            >
              Try again
            </Button>
            <Link href="/progress">Report card →</Link>
          </div>
        </div>
      ) : (
        <Button
          disabled={
            busy || answers.length !== total || answers.some((a) => !a.trim())
          }
          onClick={mark}
        >
          {busy ? "Saving…" : "Grade this lab"}
        </Button>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

function Courier({
  lab,
  update,
}: {
  lab: Extract<Lab, { kind: "code" }>;
  update: (v: string) => void;
}) {
  const [program, setProgram] = useState("R 1\nU 1");
  const [run, setRun] = useState({ path: [[0, 0]], id: 0 });
  const [message, setMessage] = useState("");
  const xy = ([x, y]: number[]) => [20 + x * 40, 220 - y * 40];
  const path = run.path.map((p) => xy(p).join(",")).join(" ");
  const [x, y] = xy(run.path[run.path.length - 1]);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="space-y-2 text-sm">
        <p>
          Start at (0,0). Collect ★ at ({lab.coin.join(",")}) then dock at (
          {lab.goal.join(",")}). Aim for {lab.limit} command
          {lab.limit === 1 ? "" : "s"} or fewer.
        </p>
        <p className="text-slate-300">
          R, L, U, D move right, left, up or down. Try U 2 or REPEAT 2 U R. Use
          one command per line.
        </p>
        <textarea
          className="w-full rounded-xl bg-slate-950 p-3 font-mono text-teal-200"
          rows={5}
          aria-label="Courier program"
          value={program}
          maxLength={240}
          spellCheck={false}
          onChange={(e) => {
            setProgram(e.target.value);
            update("");
            setMessage("");
          }}
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            onClick={() => {
              try {
                const motion = fly(program);
                setRun({ path: motion.path, id: run.id + 1 });
                update(program);
                setMessage(
                  "End position (" +
                    motion.path[motion.path.length - 1].join(", ") +
                    ")",
                );
              } catch (e) {
                setMessage((e as Error).message);
              }
            }}
          >
            <Play />
            Run
          </Button>
          <a
            className="text-sky-300 underline"
            href={
              "data:text/plain;charset=utf-8," + encodeURIComponent(program)
            }
            download="orbit-courier.txt"
          >
            Save code
          </a>
        </div>
        <p role="status">{message}</p>
      </div>
      <svg
        key={run.id}
        viewBox="0 0 240 240"
        className="w-full rounded-xl bg-slate-950"
        aria-label="Courier route on a six by six grid"
      >
        {Array.from({ length: 36 }, (_, i) => (
          <circle
            key={i}
            cx={20 + 40 * (i % 6)}
            cy={20 + 40 * Math.floor(i / 6)}
            r="2"
            fill="#537197"
          />
        ))}
        <circle
          cx={xy(lab.goal)[0]}
          cy={xy(lab.goal)[1]}
          r="14"
          fill="none"
          stroke="#2dd4bf"
          strokeWidth="3"
        />
        <text
          x={xy(lab.coin)[0]}
          y={xy(lab.coin)[1] + 7}
          fontSize={22}
          textAnchor="middle"
          fill="#fbbf24"
        >
          ★
        </text>
        <polyline
          points={path}
          fill="none"
          stroke="#38bdf8"
          strokeDasharray="4 3"
        />
        <circle key={run.id} cx={x} cy={y} r="8" fill="#e0f2fe">
          {run.path.length > 1 &&
            !window.matchMedia("(prefers-reduced-motion: reduce)").matches && (
              <animateMotion
                path={
                  "M" +
                  run.path
                    .map((p) => {
                      const [a, b] = xy(p);
                      return a - x + "," + (b - y);
                    })
                    .join(" L")
                }
                dur={Math.min(5, run.path.length * 0.18) + "s"}
                begin="0s"
                fill="freeze"
              />
            )}
        </circle>
      </svg>
    </div>
  );
}
