import { internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { physics } from "../lib/physics";
import videos from "../lib/winter-videos.json";
import { isYouTubeVideoUrl } from "../lib/youtube";
import { insertLessonWithBody } from "./lib/lessonBodies";
import type { Id } from "./_generated/dataModel";

const extensions: Record<string, string[][]> = {
  "Rules and If-Statements": [
    [
      "IF coins ≥ 5, open the gate. You have 4. What happens?",
      "Gate stays shut",
      "Gate opens",
      "Coins reset",
      "Four does not meet the threshold.",
    ],
    [
      "Which part is a condition?",
      "Player touches star",
      "Add one point",
      "Show victory screen",
      "The game checks whether the player touches the star.",
    ],
    [
      "IF raining, show clouds, ELSE show sun. It is dry. What appears?",
      "Sun",
      "Clouds",
      "Both",
      "The else branch runs when the condition is false.",
    ],
  ],
  "Measure Twice, Cut Once": [
    [
      "Which measurements agree?",
      "20 cm and 200 mm",
      "20 cm and 2 mm",
      "20 cm and 200 m",
      "One centimetre equals ten millimetres.",
    ],
    [
      "Your two readings differ. What comes next?",
      "Check the starting point and measure again",
      "Use the larger reading",
      "Guess",
      "Resolve the disagreement before committing to a measurement.",
    ],
    [
      "A line runs from 2 cm to 16 cm. How long is it?",
      "14 cm",
      "16 cm",
      "18 cm",
      "Subtract the start from the end.",
    ],
  ],
  "AND, OR and NOT Gates": [
    ["1 OR 0 gives…", "1", "0", "2", "One true input is enough."],
    ["NOT (1 AND 0) gives…", "1", "0", "10", "AND gives zero. NOT flips it."],
    [
      "Which rule needs both switches on?",
      "A AND B",
      "A OR B",
      "NOT A",
      "AND checks both inputs.",
    ],
  ],
  "The War of 1812": [
    [
      "Which issue increased tension before the war?",
      "Restrictions on American trade",
      "A dispute about the moon",
      "A railway strike",
      "Britain restricted trade during the Napoleonic Wars.",
    ],
    [
      "What was impressment?",
      "Forcing sailors into naval service",
      "Printing news",
      "Choosing a president",
      "The seizure of sailors was a major source of anger.",
    ],
    [
      "Which agreement ended the war?",
      "Treaty of Ghent",
      "Treaty of Versailles",
      "Magna Carta",
      "The Treaty of Ghent was signed in December 1814.",
    ],
  ],
  "Reading a Recipe": [
    [
      "Prep takes 15 minutes, then cooking takes 25. Total?",
      "40 minutes",
      "25 minutes",
      "10 minutes",
      "Add the two stages.",
    ],
    [
      "Where would you look for the flour quantity?",
      "Ingredients list",
      "Serving suggestion",
      "Title",
      "Ingredient amounts are listed before the method.",
    ],
    [
      "A recipe uses 80 g for four people. For two?",
      "40 g",
      "160 g",
      "20 g",
      "Halve each quantity.",
    ],
  ],
  "A Nation Divided": [
    [
      "What issue was central to secession?",
      "Slavery and its expansion",
      "The location of the Olympics",
      "The price of electricity",
      "Seceding states sought to preserve slavery.",
    ],
    [
      "What was the name of the seceding states’ government?",
      "Confederacy",
      "Union",
      "Parliament",
      "The Confederate States of America formed in 1861.",
    ],
    [
      "When did the US Civil War end?",
      "1865",
      "1812",
      "1776",
      "The war lasted from 1861 to 1865.",
    ],
  ],
  "Variables Remember Things": [
    [
      "Score starts at 3 and increases by 2 twice. Result?",
      "7",
      "5",
      "6",
      "Add 2 on each of two turns.",
    ],
    [
      "What resets a score for a fresh game?",
      "score = 0",
      "score = score + 1",
      "score = score",
      "An assignment replaces the old value.",
    ],
    [
      "Which name best stores remaining attempts?",
      "livesLeft",
      "xPosition",
      "musicVolume",
      "A clear name explains what a variable remembers.",
    ],
  ],
  "Foundations Hold Everything Up": [
    [
      "Where does the building’s weight ultimately go?",
      "Ground",
      "Windows",
      "Air",
      "Foundations transfer the load to the ground.",
    ],
    [
      "The same weight acts over twice the area. Pressure is…",
      "Halved",
      "Doubled",
      "Unchanged",
      "Pressure is force divided by area.",
    ],
    [
      "Which model best shows spreading a load?",
      "A snowshoe on snow",
      "A pointed heel",
      "A pin tip",
      "Snowshoes spread weight over a wider area.",
    ],
  ],
  "Counting in 1s and 0s": [
    ["What is binary 110 in decimal?", "6", "3", "110", "Add four and two."],
    [
      "Which is decimal eight in binary?",
      "1000",
      "100",
      "111",
      "The fourth place from the right is worth eight.",
    ],
    [
      "What is a single binary digit called?",
      "Bit",
      "Byte",
      "Kilogram",
      "Bit is short for binary digit.",
    ],
  ],
};
const exits: Record<string, string[][]> = {
  "Activity: Kitchen Safety Match-Up": [
    [
      "Water spills on the kitchen floor. What hazard does it create?",
      "Slipping",
      "Freezing",
      "Sunburn",
      "A wet floor reduces grip.",
    ],
    [
      "Why keep a clear kitchen walkway?",
      "To prevent trips",
      "To improve flavour",
      "To cool food",
      "Obstacles can make someone lose balance.",
    ],
    [
      "You notice a damaged electrical appliance. What should you do?",
      "Stay away and tell an adult",
      "Test it yourself",
      "Ignore it",
      "An adult needs to manage the hazard.",
    ],
  ],
  "Activity: Percentages Face-Off": [
    ["What is 25% of 84?", "21", "42", "24", "Divide 84 by four."],
    [
      "A £50 ticket is reduced by 10%. New price?",
      "£45",
      "£5",
      "£40",
      "Subtract one tenth, or £5.",
    ],
    [
      "What fraction is 60%?",
      "3/5",
      "3/4",
      "1/6",
      "Simplify 60/100 by dividing by 20.",
    ],
  ],
  "Activity: Punctuation Fix-It": [
    [
      "Which sentence asks a question correctly?",
      "Are we there?",
      "Are we there.",
      "are we there?",
      "Use a capital and a question mark.",
    ],
    [
      "Which form means it is?",
      "It’s",
      "Its",
      "Its’",
      "The apostrophe replaces a missing letter.",
    ],
    [
      "Which list needs no repairs?",
      "red, blue and gold",
      "red blue and gold",
      "red, blue and, gold",
      "Separate the first two items with a comma.",
    ],
  ],
  "Activity: Times-Tables Sprint": [
    ["7 × 8 = ?", "56", "54", "63", "Seven groups of eight make 56."],
    ["96 ÷ 12 = ?", "8", "9", "7", "12 × 8 = 96."],
    [
      "Nine packs of six pencils cost £1 per pencil. Total cost?",
      "£54",
      "£15",
      "£56",
      "Multiply nine by six.",
    ],
  ],
  "Activity: Landform Match-Up": [
    [
      "Which landform is surrounded by water?",
      "Island",
      "Valley",
      "Plain",
      "Water surrounds all sides of an island.",
    ],
    [
      "What can a river carve between hills?",
      "Valley",
      "Plateau",
      "Volcano",
      "Moving water wears away the land.",
    ],
    [
      "What can form at a river mouth as sediment settles?",
      "Delta",
      "Glacier",
      "Mountain",
      "Deposited sediment can build new land.",
    ],
  ],
};

function clip(slug: string, title: string) {
  const video = videos.find((v) => v.subject === slug && v.lesson === title);
  return video ? "https://www.youtube.com/watch?v=" + video.id : "";
}

// Run after calendar recovery. A second run is a read-only audit if no
// assignments changed. Do not overwrite a parent's choice of video.
export const install = internalMutation({
  args: { preview: v.boolean() },
  handler: async (ctx, { preview }) => {
    const slots = await ctx.db
      .query("calendarEntries")
      .withIndex("by_date", (q) =>
        q.gte("date", "2026-12-01").lte("date", "2027-02-28"),
      )
      .take(300);
    const subjects = await ctx.db.query("subjects").take(100);
    const slugs = new Map(subjects.map((s) => [s._id, s.slug]));
    const science = subjects.find((s) => s.slug === "science");
    if (!science) throw new Error("Science subject missing");
    const subjectId = science._id;
    let added = 0,
      kept = 0,
      assigned = 0;
    const missing: string[] = [],
      unassessed: string[] = [];
    const seen = new Set<Id<"lessons">>();
    for (const slot of slots) {
      if (!slot.lessonId || seen.has(slot.lessonId)) continue;
      seen.add(slot.lessonId);
      const lesson = await ctx.db.get(slot.lessonId);
      if (!lesson || lesson.status !== "published")
        throw new Error("Invalid calendar lesson");
      const quizzes = await ctx.db
        .query("quizzes")
        .withIndex("by_lesson", (q) => q.eq("lessonId", lesson._id))
        .take(10);
      const quiz = quizzes.find((q) => q.type === "lesson");
      if (quiz && extensions[lesson.title]) {
        const prior = await ctx.db
          .query("quizQuestions")
          .withIndex("by_quiz_and_order", (q) => q.eq("quizId", quiz._id))
          .take(50);
        const questions = extensions[lesson.title].filter(
          ([text]) => !prior.some((q) => q.questionText === text),
        );
        if (!preview && questions.length) {
          let order = Math.max(-1, ...prior.map((q) => q.order));
          for (const [
            questionText,
            correctAnswer,
            b,
            c,
            explanation,
          ] of questions) {
            const options = [b, c];
            options.splice(++order % 3, 0, correctAnswer);
            await ctx.db.insert("quizQuestions", {
              quizId: quiz._id,
              questionText,
              questionType: "mcq",
              correctAnswer,
              options,
              explanation,
              difficultyLevel: lesson.difficultyLevel,
              order,
            });
          }
          await ctx.db.patch(quiz._id, {
            questionCount: prior.length + questions.length,
          });
        }
      }
      if (!quiz) {
        unassessed.push(lesson.title);
        const questions = exits[lesson.title];
        if (!preview && questions) {
          const { subjectId, topicId, difficultyLevel, pointsAwarded } = lesson;
          const quizId = await ctx.db.insert("quizzes", {
            subjectId,
            topicId,
            lessonId: lesson._id,
            title: lesson.title + " · Exit quiz",
            type: "lesson",
            difficultyLevel,
            pointsAwarded,
            questionCount: questions.length,
          });
          for (const [
            order,
            [questionText, correctAnswer, b, c, explanation],
          ] of questions.entries()) {
            const options = [b, c];
            options.splice((order + 1) % 3, 0, correctAnswer);
            await ctx.db.insert("quizQuestions", {
              quizId,
              questionText,
              questionType: "mcq",
              correctAnswer,
              options,
              explanation,
              difficultyLevel,
              order,
            });
          }
        }
      }
      if (isYouTubeVideoUrl(lesson.videoUrl)) {
        kept++;
        continue;
      }
      const videoUrl = clip(slugs.get(lesson.subjectId) ?? "", lesson.title);
      if (!videoUrl) {
        missing.push(lesson.title);
        continue;
      }
      if (!preview)
        await ctx.db.patch(lesson._id, { videoUrl, updatedAt: Date.now() });
      added++;
    }
    const topics = await ctx.db
      .query("topics")
      .withIndex("by_subject", (q) => q.eq("subjectId", subjectId))
      .take(100);
    const name = "Physics investigations";
    let topicId = topics.find((t) => t.name === name)?._id;
    const labs = slots
      .filter((s) => s.subjectId === subjectId && s.date >= "2027-02-08")
      .sort((a, b) => a.date.localeCompare(b.date));
    if (labs.length !== physics.length)
      throw new Error("Check February science rotation before installing.");
    for (const [i, lesson] of physics.entries()) {
      const slot = labs[i];
      if (slot.lessonId) continue;
      const slug = "science-physics-investigation-" + (i + 1);
      const videoUrl = clip("science", lesson.title);
      if (!videoUrl) throw new Error("Missing investigation video");
      assigned++;
      if (preview) continue;
      if (!topicId)
        topicId = await ctx.db.insert("topics", {
          subjectId,
          name,
          description: "Model, measure and predict.",
          difficultyLevel: "intermediate",
          order: 1 + Math.max(0, ...topics.map((t) => t.order)),
        });
      const existing = await ctx.db
        .query("lessons")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .unique();
      if (existing)
        throw new Error(
          "Investigation already exists outside its expected slot.",
        );
      const now = Date.now();
      const difficultyLevel = "intermediate";
      const lessonId = await insertLessonWithBody(
        ctx,
        {
          subjectId,
          topicId,
          slug,
          title: lesson.title,
          kind: "lesson",
          description: lesson.challenge,
          videoUrl,
          videoProvider: "youtube",
          difficultyLevel,
          estimatedMinutes: 15,
          pointsAwarded: 90,
          status: "published",
          createdAt: now,
          updatedAt: now,
        },
        {
          lessonNotes: lesson.idea + "\n\n" + lesson.challenge,
          content: [
            { type: "heading", text: "Build a model" },
            { type: "text", text: lesson.idea },
            {
              type: "example",
              text:
                lesson.variable +
                " = " +
                lesson.max +
                " " +
                lesson.unit +
                " → " +
                lesson.result +
                " = " +
                Number(lesson.calculate(lesson.max).toFixed(2)) +
                " " +
                lesson.outputUnit,
            },
            {
              type: "keyPoints",
              items: [
                "Predict a result first.",
                lesson.challenge,
                "Record two readings and explain the difference.",
              ],
            },
          ],
        },
      );
      const quizId = await ctx.db.insert("quizzes", {
        subjectId,
        topicId,
        lessonId,
        title: lesson.title + " · Exit quiz",
        type: "lesson",
        difficultyLevel,
        pointsAwarded: 90,
        questionCount: lesson.questions.length,
      });
      for (const [
        order,
        [questionText, correctAnswer, b, c, explanation],
      ] of lesson.questions.entries()) {
        const options = [b, c];
        options.splice((i + order) % 3, 0, correctAnswer);
        await ctx.db.insert("quizQuestions", {
          quizId,
          questionText,
          questionType: "mcq",
          correctAnswer,
          options,
          explanation,
          difficultyLevel,
          order,
        });
      }
      await ctx.db.patch(slot._id, {
        lessonId,
        lessonTitle: lesson.title,
        label: undefined,
        pointsAwarded: 90,
      });
    }
    return {
      added,
      kept,
      assigned,
      missing,
      unassessed,
      lessons: seen.size,
      days: new Set(
        slots.filter((s) => s.date >= "2026-12-14").map((s) => s.date),
      ).size,
    };
  },
});
