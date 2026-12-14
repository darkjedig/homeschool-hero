/// <reference types="vite/client" />
import { labs, assessLab, fly } from "../lib/labs";
import { physics } from "../lib/physics";
import { validateCourse, validateLesson } from "../lib/draft-checks";
import videos from "../lib/winter-videos.json";
import { convexTest } from "convex-test";
import { test, expect, vi } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";
import { packs, markSpelling } from "../lib/spelling";
import { gradeBook, grade } from "../lib/grades";
import { markTest } from "./lib/assessment";
import { planRecovery } from "./lib/recovery";
import type { Doc, Id } from "./_generated/dataModel";

test("holiday recovery preserves completed work and never duplicates lessons", () => {
  const subjectId = "m" as Id<"subjects">;
  const year = {
    startDate: "2026-09-01",
    endDate: "2026-12-18",
    weekdays: [1, 2, 3, 4, 5],
    rotation: [{ dayOfWeek: 1, subjectIds: [subjectId] }],
    holidays: [{ start: "2026-12-21", end: "2027-01-03", name: "Winter" }],
  } as Doc<"schoolYear">;
  const dates = {
    start: "2026-11-05",
    end: "2026-12-05",
    resume: "2026-12-14",
  };
  const slots = [
    "11-04",
    "11-05",
    "11-09",
    "12-03",
    "12-14",
    "12-15",
    "12-16",
    "12-17",
    "12-18",
  ].map((d, i) => ({
    _id: "slot" + i,
    subjectId,
    weekIndex: 1,
    lessonId: "lesson" + i,
    date: "2026-" + d,
  })) as Doc<"calendarEntries">[];
  const done = new Set([slots[3].lessonId!, slots[4].lessonId!]);
  const plan = planRecovery(year, slots, done, dates);
  expect(plan.missed.length).toBe(2);
  expect(plan.updates[0].target.date).toBe("2026-12-15");
  expect(plan.extra.map((e) => e.date)).toEqual(["2027-01-04", "2027-01-11"]);
  expect([
    ...plan.updates.map((u) => u.source.lessonId),
    ...plan.extra.map((e) => e.lessonId),
  ]).toEqual([
    "lesson1",
    "lesson2",
    "lesson5",
    "lesson6",
    "lesson7",
    "lesson8",
  ]);
  slots[6].lessonId = slots[7].lessonId = slots[5].lessonId = undefined;
  const spare = planRecovery(year, slots, done, dates);
  expect(spare.updates.length).toBe(2);
  expect(spare.extra).toEqual([]);
  expect(
    planRecovery(
      year,
      slots.filter((e) => !spare.missed.includes(e)),
      done,
      dates,
    ).missed,
  ).toEqual([]);
});
test("rejects partial, foreign and duplicate answers and ignores claimed scores", () => {
  const qs = ["one", "two"].map((id) => ({
    _id: id as Id<"quizQuestions">,
    correctAnswer: "B",
    options: ["A", "B"],
  }));
  const choices = qs.map((q) => ({
    questionId: q._id,
    selectedAnswer: "A",
    correct: true,
  }));
  expect(markTest(qs, choices).percentage).toBe(0);
  expect(() => markTest(qs, choices.slice(0, 1))).toThrow();
  expect(() => markTest(qs, [choices[0], choices[0]])).toThrow();
  expect(() =>
    markTest(qs, [
      choices[0],
      { ...choices[1], questionId: "other" as Id<"quizQuestions"> },
    ]),
  ).toThrow();
});
test("report weights each assessment once and never assigns a missing grade", () => {
  const m = {
    subject: "Maths",
    title: "A",
    href: "/",
    kind: "Quiz" as const,
    at: 1,
    key: "a",
    percentage: 70,
  };
  expect(gradeBook([]).average).toBeNull();
  const book = gradeBook([
    m,
    { ...m, percentage: 100 },
    { ...m, key: "b", percentage: 60 },
  ]);
  expect(book.average).toBe(80);
  expect(grade(book.average!)).toBe("B");
  expect(book.review.length).toBe(1);
});
test("spelling is student-only, marked on the server and shared with the household parent", async () => {
  const t = convexTest(schema, import.meta.glob("./**/*.ts"));
  const actors = await t.run(async (ctx) => {
    const ids = [];
    for (const role of ["student", "parent"] as const) {
      const userId = await ctx.db.insert("users", {});
      await ctx.db.insert("familyAccounts", {
        role,
        userId,
        failures: 0,
        lockedUntil: 0,
      });
      await ctx.db.insert("userProfiles", {
        role,
        userId,
        displayName: role,
        updatedAt: 1,
        createdAt: 1,
      });
      ids.push(userId);
    }
    return ids;
  });
  const [student, parent] = actors.map((id) =>
    t.withIdentity({ subject: id + "|session" }),
  );
  const answers = packs[0][1].map(([w]) => w.toUpperCase());
  expect(markSpelling(0, answers).score).toBe(6);
  expect(() => markSpelling(0, [])).toThrow();
  answers[1] = "oops";
  await expect(
    parent.mutation(api.progress.submitSpelling, { pack: 0, answers }),
  ).rejects.toThrow();
  expect(
    (await student.mutation(api.progress.submitSpelling, { pack: 0, answers }))
      .score,
  ).toBe(5);
  const range = { start: "2020-01-01", end: "2099-01-01" };
  expect(await t.query(api.progress.report, range)).toBeNull();
  const report = await parent.query(api.progress.report, range);
  expect(report && !report.limited && report.marks[0].percentage).toBe(83);
});

test("winter media, experiments and quiz keys", () => {
  expect(videos).toHaveLength(149);
  expect(new Set(videos.map((v) => v.id)).size).toBe(videos.length);
  for (const v of videos) {
    expect(v.id).toMatch(/^[\w-]{11}$/);
    expect(Number(v.time.split(":")[0])).toBeLessThan(9);
  }
  for (const p of physics) {
    expect(videos.find((v) => v.lesson === p.title)).toBeTruthy();
    for (let i = p.min; i <= p.max; i++)
      expect(Number.isFinite(p.calculate(i))).toBe(true);
    for (const q of p.questions) expect(new Set(q.slice(1, 4)).size).toBe(3);
  }
});
test("every daily lab is solvable and rejects incomplete submissions", () => {
  const solutions = [
    "R 2\nU 3",
    "R 4\nU\nL 3",
    "REPEAT 2 R U\nR 3\nU 2",
    "R\nU 3\nR 4",
    "R 3\nU 5",
    "R 5\nU 3\nL 5",
    "R\nU 5\nR 3\nD 3",
    "R 4\nU 4\nL 2\nD 3",
    "REPEAT 5 U R",
  ];
  expect(Object.keys(labs)).toHaveLength(44);
  for (const l of Object.values(labs)) {
    const answers =
      l.kind === "code"
        ? [solutions.shift()!]
        : l.kind === "numbers"
          ? l.items.map((i) => String(i[1]))
          : l.kind === "logic"
            ? l.truth.map(String)
            : l.pieces;
    const result = assessLab(l, answers);
    expect(result.score).toBe(result.total);
    expect(() => assessLab(l, [])).toThrow();
  }
  expect(() => fly("R 6")).toThrow();
  expect(() => fly("REPEAT 99999 R U")).toThrow();
});
test("builder rejects search URLs, missing explanations, duplicate options and invalid topic assignments", () => {
  const lesson = {
    title: "Eclipses",
    topicIndex: 0,
    videoUrl: "",
    content: [
      { type: "text", text: "Light" },
      { type: "example", text: "Shadow" },
      { type: "keyPoints", items: ["A", "B", "C"] },
      {
        type: "interactive",
        variant: "ordering",
        data: ["One", "Two", "Three"].map((v) => ({ key: v, value: v })),
      },
    ],
    quizQuestions: ["A", "B", "C", "D"].map((q) => ({
      questionText: q,
      options: ["One", "Two", "Three", "Four"],
      correctAnswer: "Two",
      explanation: "Two steps.",
    })),
  };
  validateCourse([{ name: "Science" }], [lesson]);
  expect(() =>
    validateLesson({
      ...lesson,
      videoUrl: "https://www.youtube.com/results?search_query=eclipse",
    }),
  ).toThrow();
  expect(() =>
    validateCourse([{ name: "Science" }], [{ ...lesson, topicIndex: 1 }]),
  ).toThrow();
  lesson.quizQuestions[0].explanation = "";
  expect(() => validateLesson(lesson)).toThrow();
  lesson.quizQuestions[0].explanation = "Two steps.";
  lesson.quizQuestions[0].options[0] = "Two";
  expect(() => validateLesson(lesson)).toThrow();
});

test("AI builder checks the parent, stores the generated activity and prevents replay", async () => {
  const t = convexTest(schema, import.meta.glob("./**/*.ts"));
  const userId = await t.run(async (ctx) => {
    const userId = await ctx.db.insert("users", {});
    await ctx.db.insert("familyAccounts", {
      userId,
      role: "parent",
      failures: 0,
      lockedUntil: 0,
    });
    await ctx.db.insert("userProfiles", {
      userId,
      role: "parent",
      displayName: "Parent",
      createdAt: 1,
      updatedAt: 1,
    });
    await ctx.db.insert("settings", {
      openRouterKey: "mock",
      openRouterModel: "test",
      youtubeSearchEnabled: false,
      updatedAt: 1,
    });
    return userId;
  });
  const p = t.withIdentity({ subject: userId + "|session" });
  const prompt = "Teach decimal addition";
  const draftId = await p.mutation(api.aiDrafts.createLessonDraft, {
    prompt,
    difficultyLevel: "advanced",
  });
  const lesson = {
    title: "Adding & Subtracting Decimals",
    videoUrl: "https://invalid.example",
    content: [
      { type: "text", text: "Decimals" },
      { type: "example", text: "Align digits." },
      { type: "keyPoints", items: ["A", "B", "C"] },
      {
        type: "interactive",
        variant: "ordering",
        data: ["One", "Two", "Three"].map((v) => ({ key: v, value: v })),
      },
    ],
    quizQuestions: ["A", "B", "C", "D"].map((q) => ({
      questionText: q,
      questionType: "mcq",
      options: ["One", "Two", "Three", "Four"],
      correctAnswer: "Two",
      explanation: "Two steps.",
    })),
  };
  const fake = vi.fn(async () =>
    Response.json({
      choices: [{ message: { content: JSON.stringify(lesson) } }],
    }),
  );
  vi.stubGlobal("fetch", fake);
  try {
    const args = { type: "lesson" as const, prompt, draftId };
    await expect(
      t.action(api.aiCourseBuilder.generate, args),
    ).rejects.toThrow();
    await p.action(api.aiCourseBuilder.generate, args);
    const saved = await p.query(api.aiDrafts.getLessonDraft, { draftId });
    expect(saved?.status).toBe("pending");
    expect(saved?.proposedVideoUrl).toContain("youtube.com/watch");
    expect(saved?.proposedContent?.length).toBe(4);
    await expect(
      p.action(api.aiCourseBuilder.generate, args),
    ).rejects.toThrow();
    expect(fake).toHaveBeenCalledTimes(1);
  } finally {
    vi.unstubAllGlobals();
  }
});
