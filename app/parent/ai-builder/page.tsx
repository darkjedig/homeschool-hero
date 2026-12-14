"use client";

import { useEffect, useState } from "react";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Loader2,
  Wand2,
  CheckCircle2,
  XCircle,
  BookOpen,
  Layers,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Doc } from "@/convex/_generated/dataModel";
import { YoutubeUrlField } from "@/components/shared/youtube-url-field";
import { toast } from "sonner";
import { validateLesson, validateCourse } from "@/lib/draft-checks";
import Link from "next/link";

type Mode = "course" | "lesson";

export default function AiBuilderPage() {
  const [mode, setMode] = useState<Mode>("course");
  const [prompt, setPrompt] = useState("");
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);

  const [difficulty, setDifficulty] = useState<
    "beginner" | "intermediate" | "advanced"
  >("intermediate");
  const [style, setStyle] = useState("Worked examples");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const previousCourses = useQuery(
    api.aiDrafts.listCourseDrafts,
    mode === "course" ? {} : "skip",
  );
  const previousLessons = useQuery(
    api.aiDrafts.listLessonDrafts,
    mode === "lesson" ? {} : "skip",
  );
  const config = useQuery(api.settings.getAiConfig);
  const courseDraft = useQuery(
    api.aiDrafts.getCourseDraft,
    activeDraftId && mode === "course"
      ? { draftId: activeDraftId as never }
      : "skip",
  );
  const lessonDraft = useQuery(
    api.aiDrafts.getLessonDraft,
    activeDraftId && mode === "lesson"
      ? { draftId: activeDraftId as never }
      : "skip",
  );

  const createCourse = useMutation(api.aiDrafts.createCourseDraft);
  const createLesson = useMutation(api.aiDrafts.createLessonDraft);
  const generate = useAction(api.aiCourseBuilder.generate);

  const startGenerate = async () => {
    if (!prompt.trim() || busy) return;
    const request =
      prompt.trim() +
      "\nLevel: " +
      difficulty +
      ". Teaching approach: " +
      style +
      ".";
    setBusy(true);
    setProblem("");
    try {
      const id =
        mode === "course"
          ? await createCourse({ prompt: request })
          : await createLesson({
              prompt: request,
              difficultyLevel: difficulty,
            });
      setActiveDraftId(id);
      await generate({ type: mode, draftId: id, prompt: request });
    } catch {
      setProblem(
        "Generation stopped. Your prompt is still here. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
          <Wand2 size={22} className="text-purple-300" /> AI Lesson Builder
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Describe what you want; the AI drafts it. You review and approve
          before anything reaches the student.
        </p>
      </header>

      {config && !config.keyIsSet && (
        <div className="rounded-xl border border-orange-500/40 bg-orange-500/10 p-4 text-sm text-orange-200">
          No OpenRouter API key set.{" "}
          <Link href="/parent/settings" className="font-semibold underline">
            Add one in Settings
          </Link>{" "}
          to generate lessons.
        </div>
      )}

      <p className="text-sm text-muted-foreground">
        Choose a mode: build a{" "}
        <span className="text-white">brand-new course</span> (a new subject with
        its own topics and lessons), or generate{" "}
        <span className="text-white">a single lesson</span> to drop into an
        existing subject. Either way, you review and approve before the student
        sees anything.
      </p>

      {/* Mode + prompt */}
      <section className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <ModeButton
            active={mode === "course"}
            onClick={() => {
              if (!busy) {
                setActiveDraftId(null);
                setMode("course");
                setProblem("");
              }
            }}
            icon={Layers}
            label="New course"
            desc="Creates a brand-new subject with topics + lessons."
          />
          <ModeButton
            active={mode === "lesson"}
            onClick={() => {
              if (!busy) {
                setActiveDraftId(null);
                setMode("lesson");
                setProblem("");
              }
            }}
            icon={BookOpen}
            label="Lesson into existing subject"
            desc="Adds one lesson + quiz to a subject you choose."
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Challenge level">
            <select
              className="w-full rounded-lg bg-slate-900 p-3"
              value={difficulty}
              onChange={(e) =>
                setDifficulty(e.target.value as typeof difficulty)
              }
            >
              {["beginner", "intermediate", "advanced"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </Field>
          <Field label="Teaching approach">
            <select
              className="w-full rounded-lg bg-slate-900 p-3"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
            >
              {[
                "Worked examples",
                "Predict and test",
                "Build a game on paper",
                "Argument and evidence",
                "Historical timeline",
                "Retrieval practice",
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            "Explore gravity using a Moon rover",
            "Design a game with loops and a score",
            "Investigate two accounts of a historical event",
          ].map((p) => (
            <button
              key={p}
              className="rounded-full border border-purple-300/30 px-3 py-1 text-xs text-purple-200"
              onClick={() => setPrompt(p)}
            >
              {p}
            </button>
          ))}
        </div>
        <div>
          <Label className="mb-2 block text-sm font-semibold text-white">
            Prompt
          </Label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            placeholder={
              mode === "course"
                ? "e.g. A beginner Game Development course covering game loops, sprites and collision, with simple Scratch-style examples."
                : "e.g. A lesson on the water cycle for Science, with a quiz."
            }
            className="w-full rounded-md border border-white/10 bg-card px-3 py-2 text-sm text-white"
          />
        </div>

        <Button
          onClick={startGenerate}
          disabled={busy || !config?.keyIsSet || !prompt.trim()}
          className="bg-purple-500 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)] hover:bg-purple-400"
        >
          <Sparkles size={16} /> {busy ? "Drafting…" : "Generate"}{" "}
          {mode === "course" ? "course" : "lesson"}
        </Button>
      </section>

      {problem && <p role="alert">{problem}</p>}
      <select
        aria-label="Reopen a draft"
        disabled={busy}
        className="w-full rounded-xl bg-slate-900 p-3 text-sm"
        value={activeDraftId ?? ""}
        onChange={(e) => {
          const previous = (previousCourses ?? previousLessons)?.find(
            (d) => d._id === e.target.value,
          );
          setActiveDraftId(previous?._id ?? null);
          if (previous) setPrompt(previous.prompt.split("\nLevel: ")[0]);
        }}
      >
        <option value="">Recent drafts</option>
        {(previousCourses ?? previousLessons)?.map((d) => (
          <option key={d._id} value={d._id}>
            {d.status} · {d.prompt.slice(0, 75)}
          </option>
        ))}
      </select>
      {mode === "course" && courseDraft !== undefined && (
        <CourseReview
          key={activeDraftId}
          draft={courseDraft}
          draftId={activeDraftId}
        />
      )}
      {mode === "lesson" && lessonDraft !== undefined && (
        <LessonReview
          key={activeDraftId}
          draft={lessonDraft}
          draftId={activeDraftId}
        />
      )}
    </div>
  );
}

function ModeButton({
  active,
  onClick,
  icon: Icon,
  label,
  desc,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Layers;
  label: string;
  desc: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "flex items-start gap-3 rounded-xl border p-4 text-left transition " +
        (active
          ? "border-purple-500/50 bg-purple-500/20 text-white shadow-[0_0_16px_rgba(168,85,247,0.25)]"
          : "border-white/10 bg-white/5 text-muted-foreground hover:text-white")
      }
    >
      <Icon size={18} className="mt-0.5 shrink-0" />
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        <span className="block text-xs opacity-80">{desc}</span>
      </span>
    </button>
  );
}

// ----------------- status banner -----------------
function StatusBanner({
  status,
  errorMessage,
}: {
  status: string;
  errorMessage?: string;
}) {
  if (status === "generating")
    return (
      <div className="flex items-center gap-2 rounded-xl border border-purple-500/30 bg-purple-500/10 p-4 text-sm text-purple-200">
        <Loader2 size={16} className="animate-spin" /> Generating… this can take
        up to a minute.
      </div>
    );
  if (status === "failed")
    return (
      <div className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
        <XCircle size={16} className="mt-0.5" />
        <span>
          {errorMessage ??
            "Generation failed. Check your key/model and try again."}
        </span>
      </div>
    );
  if (status === "approved")
    return (
      <div className="flex items-center gap-2 rounded-xl border border-green-500/40 bg-green-500/10 p-4 text-sm text-green-300">
        <CheckCircle2 size={16} /> Approved and published to the student portal.
      </div>
    );
  return null;
}

// ----------------- course review -----------------
function CourseReview({
  draft,
  draftId,
}: {
  draft: Doc<"aiCourseDrafts"> | null | undefined;
  draftId: string | null;
}) {
  const approve = useMutation(api.aiDrafts.approveCourseDraft);
  const [changes, setChanges] =
    useState<Doc<"aiCourseDrafts">["proposedLessons"]>();
  const lessons = changes ?? draft?.proposedLessons ?? [];
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const [edits, setEdits] = useState<{
    name: string;
    slug: string;
    description: string;
    icon: string;
    color: string;
  } | null>(null);

  useEffect(() => {
    if (draft?.status === "pending" && !edits) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEdits({
        name: draft.proposedSubject?.name ?? "",
        slug: (draft.proposedSubject?.name ?? "")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-"),
        description: draft.proposedSubject?.description ?? "",
        icon: draft.proposedSubject?.icon ?? "BookOpen",
        color: draft.proposedSubject?.color ?? "#3b82f6",
      });
    }
  }, [draft, edits]);

  if (!draft || !draftId) return null;

  return (
    <section className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">Draft</h2>
        <Badge variant="secondary">{draft.status}</Badge>
      </div>
      <StatusBanner status={draft.status} errorMessage={draft.errorMessage} />

      {draft.status === "pending" && draft.proposedSubject && edits && (
        <div className="space-y-5">
          <p className="text-xs text-muted-foreground">
            Review the draft, edit the details, then approve to publish.
          </p>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <Field label="Subject name">
              <Input
                value={edits.name}
                onChange={(e) =>
                  setEdits({
                    ...edits,
                    name: e.target.value,
                    slug: e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-"),
                  })
                }
              />
            </Field>
            <Field label="Slug">
              <Input
                value={edits.slug}
                onChange={(e) => setEdits({ ...edits, slug: e.target.value })}
              />
            </Field>
            <Field label="Description" full>
              <Input
                value={edits.description}
                onChange={(e) =>
                  setEdits({ ...edits, description: e.target.value })
                }
              />
            </Field>
            <Field label="Colour">
              <Input
                value={edits.color}
                onChange={(e) => setEdits({ ...edits, color: e.target.value })}
              />
            </Field>
            <Field label="Icon (Lucide)">
              <Input
                value={edits.icon}
                onChange={(e) => setEdits({ ...edits, icon: e.target.value })}
              />
            </Field>
          </div>

          {draft.proposedTopics?.length ? (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
                Topics ({draft.proposedTopics.length})
              </p>
              <ul className="space-y-1 text-sm text-white">
                {draft.proposedTopics.map((t, i) => (
                  <li
                    key={i}
                    className="rounded-lg border border-white/5 bg-black/20 px-3 py-2"
                  >
                    <span className="font-medium">{t.name}</span>{" "}
                    <span className="text-xs text-muted-foreground">
                      · {t.difficultyLevel}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {draft.proposedLessons?.length ? (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
                Lessons ({draft.proposedLessons.length})
              </p>
              <ul className="space-y-2 text-sm">
                {lessons.map((l, i) => (
                  <li
                    key={i}
                    className="rounded-lg border border-white/5 bg-black/20 px-3 py-2"
                  >
                    <p className="font-medium text-white">
                      {l.title}{" "}
                      <span className="text-xs text-muted-foreground">
                        · {l.quizQuestions.length} questions · {l.pointsAwarded}
                        pts
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {l.notes}
                    </p>
                    <p className="mt-1 text-[11px] text-blue-300">
                      {l.content?.length ?? 0} content blocks
                      {l.content?.some((b) => b.type === "interactive")
                        ? " · includes interactive"
                        : ""}
                    </p>
                    <details>
                      <summary className="my-2 cursor-pointer text-sky-200">
                        Edit lesson, video and answer key
                      </summary>
                      <DraftEditor
                        lesson={l}
                        change={(patch) =>
                          setChanges(
                            lessons.map((v, k) =>
                              k === i ? { ...v, ...patch } : v,
                            ),
                          )
                        }
                      />
                    </details>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <Button
            disabled={saving}
            onClick={async () => {
              try {
                validateCourse(draft.proposedTopics ?? [], lessons);
                setSaving(true);
                await approve({
                  draftId: draftId as never,
                  subject: {
                    name: edits.name,
                    description: edits.description,
                    icon: edits.icon,
                    color: edits.color,
                  },
                  topics: draft.proposedTopics ?? [],
                  lessons,
                  slug: edits.slug,
                });
                router.push("/parent/dashboard");
              } catch (e) {
                toast.error(
                  e instanceof Error
                    ? e.message
                    : "Check this course and retry.",
                );
                setSaving(false);
              }
            }}
            className="bg-green-600 text-white hover:bg-green-500"
          >
            <CheckCircle2 size={16} /> Approve &amp; publish course
          </Button>
        </div>
      )}
    </section>
  );
}

// ----------------- lesson review -----------------
function LessonReview({
  draft,
  draftId,
}: {
  draft: Doc<"aiLessonDrafts"> | null | undefined;
  draftId: string | null;
}) {
  const approve = useMutation(api.aiDrafts.approveLessonDraft);
  const createTopic = useMutation(api.topics.create);
  const subjects = useQuery(api.subjects.list);
  const [subjectId, setSubjectId] = useState("");
  const topics = useQuery(
    api.topics.listBySubject,
    subjectId ? { subjectId: subjectId as never } : "skip",
  );
  const [topicId, setTopicId] = useState("");
  // "new" topic mode lets the parent create a topic inline (handles subjects
  // that don't have any topics yet, like a freshly created one).
  const [newTopic, setNewTopic] = useState<{
    name: string;
    description: string;
    difficulty: "beginner" | "intermediate" | "advanced";
  }>({
    name: "",
    description: "",
    difficulty: draft?.difficultyLevel ?? "beginner",
  });
  const [creatingTopic, setCreatingTopic] = useState(false);
  const [edits, setEdits] = useState<Editable | null>(null);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (draft?.status === "pending" && !edits) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEdits({
        title: draft.proposedTitle ?? "",
        notes: draft.proposedNotes ?? "",
        videoUrl: draft.proposedVideoUrl ?? "",
        content: draft.proposedContent ?? [],
        quizQuestions: draft.proposedQuizQuestions ?? [],
      });
    }
  }, [draft, edits]);

  if (!draft || !draftId) return null;

  const topicSelectValue = creatingTopic ? "__new__" : topicId;
  const canApprove =
    !!subjectId &&
    !!edits &&
    (creatingTopic ? newTopic.name.trim().length > 0 : !!topicId);

  const approveLesson = async () => {
    if (!edits || !subjectId) return;
    validateLesson(edits);
    let resolvedTopicId = topicId;
    if (creatingTopic) {
      if (!newTopic.name.trim()) return;
      resolvedTopicId = await createTopic({
        subjectId: subjectId as never,
        name: newTopic.name.trim(),
        description: newTopic.description.trim() || newTopic.name.trim(),
        difficultyLevel: newTopic.difficulty,
      });
      setTopicId(resolvedTopicId);
      setCreatingTopic(false);
    }
    if (!resolvedTopicId) return;
    await approve({
      draftId: draftId as never,
      subjectId: subjectId as never,
      topicId: resolvedTopicId as never,
      title: edits.title,
      notes: edits.notes,
      videoUrl: edits.videoUrl,
      content: edits.content,
      difficultyLevel: draft.difficultyLevel,
      pointsAwarded: 100,
      quizQuestions: edits.quizQuestions,
    });
    router.push("/parent/dashboard");
  };

  return (
    <section className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">Draft</h2>
        <Badge variant="secondary">{draft.status}</Badge>
      </div>
      <StatusBanner status={draft.status} errorMessage={draft.errorMessage} />

      {draft.status === "pending" && edits && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <Field label="Place in subject">
              <select
                value={subjectId}
                onChange={(e) => {
                  setSubjectId(e.target.value);
                  setTopicId("");
                  setCreatingTopic(false);
                }}
                className="w-full rounded-md border border-white/10 bg-card px-3 py-2 text-sm text-white"
              >
                <option value="">Choose subject…</option>
                {(subjects ?? []).map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Topic">
              <select
                value={topicSelectValue}
                onChange={(e) => {
                  if (e.target.value === "__new__") {
                    setCreatingTopic(true);
                    setTopicId("");
                  } else {
                    setCreatingTopic(false);
                    setTopicId(e.target.value);
                  }
                }}
                className="w-full rounded-md border border-white/10 bg-card px-3 py-2 text-sm text-white"
              >
                <option value="">Choose topic…</option>
                <option value="__new__">+ Create new topic…</option>
                {(topics ?? []).map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </Field>

            {creatingTopic && (
              <>
                <Field label="New topic name">
                  <Input
                    value={newTopic.name}
                    onChange={(e) =>
                      setNewTopic({ ...newTopic, name: e.target.value })
                    }
                    placeholder="e.g. Maps and Globes"
                  />
                </Field>
                <Field label="New topic difficulty">
                  <select
                    value={newTopic.difficulty}
                    onChange={(e) =>
                      setNewTopic({
                        ...newTopic,
                        difficulty: e.target.value as
                          "beginner" | "intermediate" | "advanced",
                      })
                    }
                    className="w-full rounded-md border border-white/10 bg-card px-3 py-2 text-sm text-white"
                  >
                    <option value="beginner">beginner</option>
                    <option value="intermediate">intermediate</option>
                    <option value="advanced">advanced</option>
                  </select>
                </Field>
                <Field label="New topic description (optional)" full>
                  <Input
                    value={newTopic.description}
                    onChange={(e) =>
                      setNewTopic({ ...newTopic, description: e.target.value })
                    }
                    placeholder="One-line topic summary"
                  />
                </Field>
              </>
            )}
          </div>
          <DraftEditor
            lesson={edits}
            change={(patch) => setEdits({ ...edits, ...patch })}
          />
          <Button
            onClick={async () => {
              setSaving(true);
              try {
                await approveLesson();
              } catch (e) {
                toast.error(
                  e instanceof Error
                    ? e.message
                    : "Check the lesson and retry.",
                );
                setSaving(false);
              }
            }}
            disabled={!canApprove || saving}
            className="bg-green-600 text-white hover:bg-green-500"
          >
            <CheckCircle2 size={16} /> Approve &amp; publish lesson
          </Button>
        </div>
      )}
    </section>
  );
}

function Field({
  label,
  children,
  full,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <div className={full ? "md:col-span-2" : ""}>
      <Label className="mb-1 block text-xs text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  );
}

type Editable = {
  title: string;
  notes: string;
  videoUrl: string;
  content?: Doc<"aiLessonDrafts">["proposedContent"];
  quizQuestions: NonNullable<Doc<"aiLessonDrafts">["proposedQuizQuestions"]>;
};
function DraftEditor({
  lesson,
  change,
}: {
  lesson: Editable;
  change: (patch: Partial<Editable>) => void;
}) {
  const blocks = lesson.content ?? [];
  const area =
    "w-full rounded-lg border border-white/10 bg-slate-950 p-3 text-sm";
  return (
    <div className="space-y-3">
      <Field label="Title">
        <Input
          value={lesson.title}
          onChange={(e) => change({ title: e.target.value })}
        />
      </Field>
      <Field label="Lesson summary">
        <textarea
          className={area}
          value={lesson.notes}
          onChange={(e) => change({ notes: e.target.value })}
        />
      </Field>
      <YoutubeUrlField
        value={lesson.videoUrl}
        onChange={(videoUrl) => change({ videoUrl })}
        suggestion={
          "https://www.youtube.com/results?search_query=" +
          encodeURIComponent(lesson.title + " short lesson KS2")
        }
      />
      <h3 className="font-bold">Teaching material</h3>
      {blocks.map((b, i) => {
        const update = (patch: Partial<typeof b>) =>
          change({
            content: blocks.map((v, j) => (j === i ? { ...v, ...patch } : v)),
          });
        return (
          <Field key={i} label={b.variant ?? b.type}>
            {b.data ? (
              b.data.map((pair, k) => (
                <label key={k} className="mt-2 block text-xs">
                  {pair.key}
                  <Input
                    value={pair.value}
                    onChange={(e) =>
                      update({
                        data: b.data?.map((v, j) =>
                          j === k ? { ...v, value: e.target.value } : v,
                        ),
                      })
                    }
                  />
                </label>
              ))
            ) : (
              <textarea
                rows={b.type === "heading" ? 1 : 4}
                className={area}
                value={b.items?.join("\n") ?? b.text ?? ""}
                onChange={(e) =>
                  update(
                    b.items
                      ? { items: e.target.value.split("\n") }
                      : { text: e.target.value },
                  )
                }
              />
            )}
          </Field>
        );
      })}
      <h3 className="font-bold">Quiz and marking guide</h3>
      {lesson.quizQuestions.map((q, i) => {
        const update = (patch: Partial<typeof q>) =>
          change({
            quizQuestions: lesson.quizQuestions.map((v, j) =>
              j === i ? { ...v, ...patch } : v,
            ),
          });
        return (
          <div
            key={i}
            className="space-y-2 rounded-xl border border-white/10 p-3"
          >
            <Field label={"Question " + (i + 1)}>
              <Input
                value={q.questionText}
                onChange={(e) => update({ questionText: e.target.value })}
              />
            </Field>
            <p className="text-xs text-slate-300">Select the correct option</p>
            {q.options.map((option, k) => (
              <div className="flex gap-3" key={k}>
                <input
                  type="radio"
                  aria-label={"Correct option " + (k + 1)}
                  checked={option === q.correctAnswer}
                  onChange={() => update({ correctAnswer: option })}
                />
                <Input
                  aria-label={"Option " + (k + 1)}
                  value={option}
                  onChange={(e) =>
                    update({
                      options: q.options.map((v, j) =>
                        j === k ? e.target.value : v,
                      ),
                      correctAnswer:
                        q.correctAnswer === option
                          ? e.target.value
                          : q.correctAnswer,
                    })
                  }
                />
              </div>
            ))}
            <Field label="Explanation">
              <textarea
                className={area}
                value={q.explanation}
                onChange={(e) => update({ explanation: e.target.value })}
              />
            </Field>
          </div>
        );
      })}
    </div>
  );
}
