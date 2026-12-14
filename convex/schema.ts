import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

/**
 * Reusable content-block validator. Used for `lessons.content` and for the AI
 * draft tables so generated lessons can carry rich blocks + interactives.
 */
export const contentBlock = v.object({
  type: v.union(
    v.literal("heading"),
    v.literal("text"),
    v.literal("example"),
    v.literal("keyPoints"),
    v.literal("video"),
    v.literal("interactive"),
  ),
  text: v.optional(v.string()),
  items: v.optional(v.array(v.string())),
  url: v.optional(v.string()),
  caption: v.optional(v.string()),
  variant: v.optional(
    v.union(
      v.literal("reveal"),
      v.literal("flashcards"),
      v.literal("ordering"),
      v.literal("timeline"),
      v.literal("codeSandbox"),
      v.literal("mathArena"),
      v.literal("match"),
      v.literal("fillBlank"),
      v.literal("simulation"),
    ),
  ),
  // Generic interactive payload as {key,value} pairs (works for reveal/MCQ,
  // flashcards, timeline; ordering uses key = correct order).
  data: v.optional(v.array(v.object({ key: v.string(), value: v.string() }))),
});

export const contentBlocks = v.array(contentBlock);

/**
 * HomeschoolHero schema.
 *
 * Auth accounts live in `authTables` (from @convex-dev/auth). Application
 * role/profile data lives in `userProfiles` (keyed by the auth user id).
 * All ownership is derived server-side via getAuthUserId(ctx) — never from
 * client-supplied args.
 *
 * System fields `_id` and `_creationTime` are added automatically.
 */
export default defineSchema({
  ...authTables,

  familyAccounts: defineTable({
    role: v.union(v.literal("student"), v.literal("parent")),
    userId: v.optional(v.id("users")),
    failures: v.number(),
    lockedUntil: v.number(),
  }).index("by_role", ["role"]),

  // Application profile + role, keyed by the auth user id.
  userProfiles: defineTable({
    userId: v.id("users"),
    role: v.union(v.literal("parent"), v.literal("student")),
    displayName: v.string(),
    reducedMotion: v.optional(v.boolean()),
    avatarId: v.optional(v.id("_storage")),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),

  subjects: defineTable({
    name: v.string(),
    slug: v.string(),
    description: v.string(),
    icon: v.string(),
    color: v.string(),
    order: v.number(),
    active: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_active_order", ["active", "order"]),

  topics: defineTable({
    subjectId: v.id("subjects"),
    name: v.string(),
    description: v.string(),
    order: v.number(),
    difficultyLevel: v.union(
      v.literal("beginner"),
      v.literal("intermediate"),
      v.literal("advanced"),
    ),
  })
    .index("by_subject", ["subjectId"])
    .index("by_subject_and_order", ["subjectId", "order"]),

  lessons: defineTable({
    subjectId: v.id("subjects"),
    topicId: v.id("topics"),
    title: v.string(),
    slug: v.string(),
    description: v.string(),
    // Deprecated on the lesson row. Bodies live in `lessonBodies` so list
    // queries do not pay for full curriculum documents. Kept optional so
    // existing fat rows can be stripped in a follow-up migration.
    lessonNotes: v.optional(v.string()),
    content: v.optional(contentBlocks),
    // Distinguishes a normal teaching lesson from an interactive activity/game
    // lesson (drives the "Activity" badge in the UI). Absent = teaching lesson.
    kind: v.optional(v.union(v.literal("lesson"), v.literal("activity"))),
    videoUrl: v.string(),
    videoProvider: v.literal("youtube"),
    difficultyLevel: v.union(
      v.literal("beginner"),
      v.literal("intermediate"),
      v.literal("advanced"),
    ),
    estimatedMinutes: v.number(),
    pointsAwarded: v.number(),
    status: v.union(v.literal("draft"), v.literal("published")),
    createdBy: v.optional(v.id("users")),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_topic", ["topicId"])
    .index("by_topic_and_status", ["topicId", "status"])
    .index("by_subject", ["subjectId"])
    .index("by_subject_and_status", ["subjectId", "status"])
    .index("by_status", ["status"])
    .index("by_slug", ["slug"])
    .searchIndex("search_title", { searchField: "title" })
    .searchIndex("published_title", { searchField: "title", filterFields: ["status", "subjectId"] }),

  // Fat lesson payload (blocks + notes). List/calendar/dashboard queries must
  // never scan this table — only `lessons.get` / the editor hydrate it.
  lessonBodies: defineTable({
    lessonId: v.id("lessons"),
    content: v.optional(contentBlocks),
    lessonNotes: v.string(),
    updatedAt: v.number(),
  }).index("by_lesson", ["lessonId"]),

  quizzes: defineTable({
    lessonId: v.id("lessons"),
    subjectId: v.id("subjects"),
    topicId: v.id("topics"),
    title: v.string(),
    type: v.union(v.literal("lesson"), v.literal("friday")),
    difficultyLevel: v.union(
      v.literal("beginner"),
      v.literal("intermediate"),
      v.literal("advanced"),
    ),
    pointsAwarded: v.number(),
    questionCount: v.optional(v.number()),
  })
    .index("by_lesson", ["lessonId"])
    .index("by_subject", ["subjectId"])
    .index("by_type", ["type"]),

  quizQuestions: defineTable({
    quizId: v.id("quizzes"),
    questionText: v.string(),
    questionType: v.union(
      v.literal("mcq"),
      v.literal("truefalse"),
      v.literal("ordering"),
    ),
    options: v.array(v.string()),
    correctAnswer: v.string(),
    explanation: v.string(),
    difficultyLevel: v.union(
      v.literal("beginner"),
      v.literal("intermediate"),
      v.literal("advanced"),
    ),
    order: v.number(),
  }).index("by_quiz_and_order", ["quizId", "order"]),

  spellingAttempts: defineTable({
    userId: v.id("users"),
    pack: v.number(),
    friday: v.optional(v.string()),
    answers: v.array(v.string()),
    score: v.number(),
    total: v.number(),
    completedAt: v.number(),
  }).index("by_user_and_completedAt", ["userId","completedAt"])
   .index("by_user_friday_score", ["userId", "friday", "score"]),

  quizAttempts: defineTable({
    userId: v.id("users"),
    quizId: v.optional(v.id("quizzes")),
    fridayQuizId: v.optional(v.id("fridayQuizzes")),
    score: v.number(),
    totalQuestions: v.number(),
    correctAnswers: v.number(),
    percentage: v.number(),
    pointsEarned: v.number(),
    completedAt: v.number(),
    answers: v.array(
      v.object({
        questionId: v.id("quizQuestions"),
        selectedAnswer: v.string(),
        correct: v.boolean(),
      }),
    ),
  })
    .index("by_user", ["userId"])
    .index("by_quiz", ["quizId"])
    .index("by_friday_quiz", ["fridayQuizId"])
    .index("by_user_and_completedAt", ["userId", "completedAt"])
    .index("by_user_and_quiz", ["userId", "quizId"]),

  fridayQuizzes: defineTable({
    weekStartDate: v.string(),
    weekEndDate: v.string(),
    title: v.string(),
    questionIds: v.array(v.id("quizQuestions")),
    subjectsIncluded: v.array(v.id("subjects")),
    doublePoints: v.boolean(),
    status: v.union(
      v.literal("scheduled"),
      v.literal("active"),
      v.literal("completed"),
    ),
  })
    .index("by_week", ["weekStartDate"])
    .index("by_status", ["status"]),

  videoProgress: defineTable({
    userId: v.id("users"),
    lessonId: v.id("lessons"),
    videoUrl: v.string(),
    secondsWatched: v.number(),
    lastTimestamp: v.number(),
    percentageWatched: v.number(),
    // YouTube duration in seconds (set once the player reports it).
    durationSeconds: v.optional(v.number()),
    completed: v.boolean(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_lesson", ["lessonId"])
    .index("by_user_and_lesson", ["userId", "lessonId"]),

  // Results from interactive lesson activities (quick-checks, arenas, code labs,
  // simulations, matching, etc). One row per completed activity attempt so a
  // parent can see exactly what a student did and how they scored.
  interactiveResults: defineTable({
    userId: v.id("users"),
    lessonId: v.id("lessons"),
    subjectId: v.id("subjects"),
    blockIndex: v.number(),
    variant: v.string(),
    title: v.string(),
    score: v.optional(v.number()),
    total: v.optional(v.number()),
    percentage: v.optional(v.number()),
    detail: v.string(),
    completed: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_createdAt", ["userId", "createdAt"])
    .index("by_lesson", ["lessonId"])
    .index("by_user_and_lesson", ["userId", "lessonId"])
    .index("by_created_at", ["createdAt"]),

  // Explicit lesson completion (parent mark, or a day closed out). Video /
  // quiz / interactive still count as complete on their own; this row lets a
  // parent record "Hudson finished today's lessons" when a piece has no log.
  lessonCompletions: defineTable({
    userId: v.id("users"),
    lessonId: v.id("lessons"),
    completedAt: v.number(),
    via: v.union(v.literal("parent"), v.literal("student")),
    date: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_lesson", ["userId", "lessonId"])
    .index("by_lesson", ["lessonId"]),

  // One row per student. Sidebar streak reads this instead of scanning
  // videoProgress (which is written throughout a lesson).
  studentActivity: defineTable({
    userId: v.id("users"),
    days: v.array(v.string()),
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),

  pointsLedger: defineTable({
    userId: v.id("users"),
    sourceType: v.string(),
    sourceId: v.optional(v.string()),
    points: v.number(),
    description: v.string(),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_source", ["userId", "sourceType"]),

  rewards: defineTable({
    title: v.string(),
    description: v.string(),
    pointsCost: v.number(),
    rewardType: v.string(),
    active: v.boolean(),
    createdBy: v.id("users"),
    createdAt: v.number(),
  })
    .index("by_active", ["active"])
    .index("by_cost", ["pointsCost"]),

  rewardRedemptions: defineTable({
    userId: v.id("users"),
    rewardId: v.id("rewards"),
    pointsSpent: v.number(),
    status: v.union(
      v.literal("requested"),
      v.literal("approved"),
      v.literal("redeemed"),
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_reward", ["rewardId"])
    .index("by_status", ["status"]),

  badges: defineTable({
    key: v.optional(v.string()),
    title: v.string(),
    description: v.string(),
    icon: v.string(),
    criteria: v.string(),
    pointsBonus: v.number(),
    active: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_active", ["active"])
    .index("by_key", ["key"]),

  studentBadges: defineTable({
    userId: v.id("users"),
    badgeId: v.id("badges"),
    awardedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_badge", ["badgeId"])
    .index("by_user_and_badge", ["userId", "badgeId"]),

  aiLessonDrafts: defineTable({
    requestedBy: v.id("users"),
    prompt: v.string(),
    model: v.optional(v.string()),
    subjectId: v.optional(v.id("subjects")),
    topicId: v.optional(v.id("topics")),
    proposedTitle: v.optional(v.string()),
    proposedNotes: v.optional(v.string()),
    proposedVideoUrl: v.optional(v.string()),
    proposedContent: v.optional(contentBlocks),
    proposedQuizQuestions: v.optional(
      v.array(
        v.object({
          questionText: v.string(),
          questionType: v.union(
            v.literal("mcq"),
            v.literal("truefalse"),
            v.literal("ordering"),
          ),
          options: v.array(v.string()),
          correctAnswer: v.string(),
          explanation: v.string(),
        }),
      ),
    ),
    difficultyLevel: v.union(
      v.literal("beginner"),
      v.literal("intermediate"),
      v.literal("advanced"),
    ),
    status: v.union(
      v.literal("generating"),
      v.literal("pending"),
      v.literal("approved"),
      v.literal("rejected"),
      v.literal("failed"),
    ),
    errorMessage: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_status", ["status"])
    .index("by_requester", ["requestedBy"]),

  aiCourseDrafts: defineTable({
    requestedBy: v.id("users"),
    prompt: v.string(),
    model: v.optional(v.string()),
    proposedSubject: v.optional(
      v.object({
        name: v.string(),
        description: v.string(),
        icon: v.string(),
        color: v.string(),
      }),
    ),
    proposedTopics: v.optional(
      v.array(
        v.object({
          name: v.string(),
          description: v.string(),
          difficultyLevel: v.union(
            v.literal("beginner"),
            v.literal("intermediate"),
            v.literal("advanced"),
          ),
        }),
      ),
    ),
    proposedLessons: v.optional(
      v.array(
        v.object({
          topicIndex: v.number(),
          title: v.string(),
          notes: v.string(),
          content: v.optional(contentBlocks),
          videoUrl: v.string(),
          difficultyLevel: v.union(
            v.literal("beginner"),
            v.literal("intermediate"),
            v.literal("advanced"),
          ),
          pointsAwarded: v.number(),
          quizQuestions: v.array(
            v.object({
              questionText: v.string(),
              questionType: v.union(
                v.literal("mcq"),
                v.literal("truefalse"),
                v.literal("ordering"),
              ),
              options: v.array(v.string()),
              correctAnswer: v.string(),
              explanation: v.string(),
            }),
          ),
        }),
      ),
    ),
    status: v.union(
      v.literal("generating"),
      v.literal("pending"),
      v.literal("approved"),
      v.literal("rejected"),
      v.literal("failed"),
    ),
    errorMessage: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_status", ["status"])
    .index("by_requester", ["requestedBy"]),

  // School-year definition (single doc). The calendar generator walks the
  // weekdays between start/end, skipping weekends + holidays, assigning
  // lessons per the rotation.
  schoolYear: defineTable({
    name: v.string(),
    startDate: v.string(), // yyyy-mm-dd
    endDate: v.string(),
    weekdays: v.array(v.number()), // 0 Sun .. 6 Sat
    holidays: v.array(
      v.object({ name: v.string(), start: v.string(), end: v.string() }),
    ),
    rotation: v.array(
      v.object({ dayOfWeek: v.number(), subjectIds: v.array(v.id("subjects")) }),
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  }),

  // A planned lesson on a school day (generated, parent-editable).
  calendarEntries: defineTable({
    date: v.string(), // yyyy-mm-dd
    slotOrder: v.number(),
    subjectId: v.id("subjects"),
    lessonId: v.optional(v.id("lessons")),
    label: v.optional(v.string()),
    // Denormalized so month/week grids never `get` fat lesson documents.
    lessonTitle: v.optional(v.string()),
    pointsAwarded: v.optional(v.number()),
    weekIndex: v.number(),
  })
    .index("by_date", ["date"])
    .index("by_subject", ["subjectId"])
    .index("by_date_and_slot", ["date", "slotOrder"])
    .index("by_lesson", ["lessonId"]),

  // Single parent-scoped settings doc. openRouterKey is write-only from the
  // client's perspective (queries return keyIsSet only); the raw key is read
  // exclusively inside Convex actions via an internal query.
  settings: defineTable({
    openRouterModel: v.string(),
    openRouterKey: v.optional(v.string()),
    youtubeSearchEnabled: v.boolean(),
    updatedAt: v.number(),
    teacherEnabled: v.optional(v.boolean()),
    teacherChatModel: v.optional(v.string()),
    teacherFallbackModel: v.optional(v.string()),
    speechToTextModel: v.optional(v.string()),
    textToSpeechModel: v.optional(v.string()),
    ttsVoice: v.optional(v.string()),
    voiceInputEnabled: v.optional(v.boolean()),
    spokenRepliesEnabled: v.optional(v.boolean()),
    maxResponseTokens: v.optional(v.number()),
    dailyRequestCap: v.optional(v.number()),
  }),
});
