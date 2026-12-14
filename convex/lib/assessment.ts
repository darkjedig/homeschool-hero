import type { Doc, Id } from "../_generated/dataModel";
type Choice = { questionId: Id<"quizQuestions">; selectedAnswer: string };
export function markTest(
  questions: Pick<Doc<"quizQuestions">, "_id" | "options" | "correctAnswer">[],
  choices: Choice[],
) {
  const byId = new Map(choices.map((a) => [a.questionId, a.selectedAnswer]));
  if (
    !questions.length ||
    questions.length !== choices.length ||
    byId.size !== choices.length
  ) {
    throw new Error(
      "Answer every question once. Refresh if this test changed.",
    );
  }
  const answers = questions.map((q) => {
    const selectedAnswer = byId.get(q._id);
    if (
      !selectedAnswer ||
      !q.options.includes(selectedAnswer) ||
      !q.options.includes(q.correctAnswer)
    ) {
      throw new Error("This question has changed. Reload the test.");
    }
    return {
      questionId: q._id,
      selectedAnswer,
      correct: selectedAnswer === q.correctAnswer,
    };
  });
  const correct = answers.filter((a) => a.correct).length;
  return {
    answers,
    correct,
    total: questions.length,
    percentage: Math.round((100 * correct) / questions.length),
  };
}
