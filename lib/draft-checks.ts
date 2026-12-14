import { isYouTubeVideoUrl } from "./youtube";
type Block = {
  type: string;
  text?: string;
  items?: string[];
  variant?: string;
  data?: { key: string; value: string }[];
};
export type ReviewLesson = {
  title: string;
  videoUrl: string;
  content?: Block[];
  quizQuestions: {
    questionText: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  }[];
};
const unique = (strings: string[]) =>
  new Set(strings.map((x) => x.trim().toLowerCase())).size === strings.length;
export function validateLesson(l: ReviewLesson) {
  if (!l.title?.trim()) throw new Error("Give each lesson a title.");
  if (l.videoUrl && !isYouTubeVideoUrl(l.videoUrl))
    throw new Error(
      "Paste a direct YouTube video link or leave the video blank.",
    );
  const blocks = l.content ?? [];
  if (
    !["text", "example"].every((type) =>
      blocks.some((b) => b.type === type && b.text?.trim()),
    ) ||
    !blocks.some(
      (b) =>
        b.type === "keyPoints" &&
        (b.items?.filter((i) => i.trim()).length ?? 0) >= 3,
    )
  )
    throw new Error(
      "Include teaching text, a worked example and three key points.",
    );
  const activities = blocks.filter((b) => b.type === "interactive");
  if (!activities.length) throw new Error("Add an interactive activity.");
  for (const b of activities) {
    const data = b.data ?? [];
    if (
      !["ordering", "timeline", "flashcards", "reveal"].includes(
        b.variant ?? "",
      ) ||
      data.length < 3 ||
      data.some((d) => !d.key.trim() || !d.value.trim()) ||
      !unique(data.map((d) => d.key))
    )
      throw new Error("Incomplete activity. Generate a fresh draft.");
    if (b.variant === "reveal") {
      const pairs = Object.fromEntries(data.map((d) => [d.key, d.value]));
      const options = [0, 1, 2, 3].map((i) => pairs["option_" + i]);
      if (
        !pairs.question ||
        !pairs.explanation ||
        !options.every(Boolean) ||
        !unique(options) ||
        !options.includes(pairs.answer)
      )
        throw new Error("Check the warm-up options and answer.");
    }
  }
  const quiz = l.quizQuestions;
  if (
    !Array.isArray(quiz) ||
    quiz.length < 4 ||
    quiz.length > 8 ||
    !unique(quiz.map((q) => q.questionText))
  )
    throw new Error("Include four to eight different questions.");
  for (const [i, q] of quiz.entries()) {
    if (
      !q.questionText.trim() ||
      !q.explanation?.trim() ||
      q.options?.length !== 4 ||
      !q.options.every((o) => o.trim()) ||
      !unique(q.options) ||
      !q.options.includes(q.correctAnswer)
    )
      throw new Error(
        "Question " +
          (i + 1) +
          " needs four distinct options, a matching answer and an explanation.",
      );
  }
}
export function validateCourse(
  topics: { name: string }[],
  lessons: (ReviewLesson & { topicIndex: number })[],
) {
  if (
    !topics.length ||
    !lessons.length ||
    topics.some((t) => !t.name.trim()) ||
    !unique(topics.map((t) => t.name)) ||
    !unique(lessons.map((l) => l.title))
  )
    throw new Error("Check for missing or duplicate topics and lessons.");
  for (const l of lessons) {
    if (!Number.isInteger(l.topicIndex) || !topics[l.topicIndex])
      throw new Error("Invalid topic for " + l.title);
    validateLesson(l);
  }
  if (topics.some((_, i) => !lessons.some((l) => l.topicIndex === i)))
    throw new Error("Each topic needs at least one lesson.");
}
