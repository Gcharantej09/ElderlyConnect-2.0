import { randomUUID } from "node:crypto";
import {
  type User,
  type InsertUser,
  type Conversation,
  type InsertConversation,
  type LearningProgress,
  type InsertLearningProgress,
  type HealthMetrics,
  type InsertHealthMetrics,
  type Reminder,
  type InsertReminder,
  type Achievement,
  type InsertAchievement,
  type Device,
  type InsertDevice,
  type AiTutorial,
  type InsertAiTutorial,
  type TutorialStepProgress,
  type Medication,
  type InsertMedication,
  type HealthReport,
  type InsertHealthReport,
  type VideoLink,
  type InsertVideoLink,
  users as usersTable,
  conversations as conversationsTable,
  learningProgress as learningProgressTable,
  healthMetrics as healthMetricsTable,
  reminders as remindersTable,
  achievements as achievementsTable,
  devices as devicesTable,
  aiTutorials as aiTutorialsTable,
  tutorialStepProgress as tutorialStepProgressTable,
  medications as medicationsTable,
  healthReports as healthReportsTable,
  videoLinks as videoLinksTable,
} from "@shared/schema";
import { db } from "./db";
import { and, desc, eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined>;

  getAllConversations(userId: string): Promise<Conversation[]>;
  getConversation(id: string): Promise<Conversation | undefined>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  updateConversation(
    id: string,
    conversation: Partial<InsertConversation>,
  ): Promise<Conversation | undefined>;
  deleteConversation(id: string): Promise<boolean>;

  getLearningProgress(userId: string, appName?: string): Promise<LearningProgress[]>;
  createLearningProgress(progress: InsertLearningProgress): Promise<LearningProgress>;
  updateLearningProgress(
    id: string,
    progress: Partial<InsertLearningProgress>,
  ): Promise<LearningProgress | undefined>;

  getLatestHealthMetrics(userId: string): Promise<HealthMetrics | undefined>;
  createHealthMetrics(metrics: InsertHealthMetrics): Promise<HealthMetrics>;

  getReminders(userId: string): Promise<Reminder[]>;
  createReminder(reminder: InsertReminder): Promise<Reminder>;
  updateReminder(
    id: string,
    reminder: Partial<InsertReminder>,
  ): Promise<Reminder | undefined>;

  getAchievements(userId: string): Promise<Achievement[]>;
  createAchievement(achievement: InsertAchievement): Promise<Achievement>;

  getDevices(userId: string): Promise<Device[]>;
  getDevice(id: string, userId: string): Promise<Device | undefined>;
  createDevice(device: InsertDevice): Promise<Device>;
  updateDevice(id: string, userId: string, updates: Partial<InsertDevice>): Promise<Device | undefined>;
  deleteDevice(id: string, userId: string): Promise<boolean>;

  getAiTutorials(userId: string): Promise<AiTutorial[]>;
  getAiTutorial(id: string, userId: string): Promise<AiTutorial | undefined>;
  createAiTutorial(tutorial: InsertAiTutorial): Promise<AiTutorial>;
  updateAiTutorial(id: string, userId: string, updates: Partial<AiTutorial>): Promise<AiTutorial | undefined>;
  deleteAiTutorial(id: string, userId: string): Promise<boolean>;

  getStepProgress(tutorialId: string, userId: string): Promise<TutorialStepProgress[]>;
  markStepComplete(tutorialId: string, userId: string, stepIndex: number): Promise<TutorialStepProgress>;

  getMedications(userId: string): Promise<Medication[]>;
  createMedication(med: InsertMedication): Promise<Medication>;
  updateMedication(id: string, userId: string, updates: Partial<InsertMedication>): Promise<Medication | undefined>;
  deleteMedication(id: string, userId: string): Promise<boolean>;

  getHealthReports(userId: string): Promise<HealthReport[]>;
  createHealthReport(report: InsertHealthReport): Promise<HealthReport>;
  deleteHealthReport(id: string, userId: string): Promise<boolean>;

  getVideoLinks(userId: string): Promise<VideoLink[]>;
  createVideoLink(link: InsertVideoLink): Promise<VideoLink>;
  deleteVideoLink(id: string, userId: string): Promise<boolean>;

  getLearningScore(userId: string): Promise<{
    today: number;
    daily: number;
    overall: number;
    streak: number;
    completedToday: number;
    totalCourses: number;
    completedCourses: number;
    alreadyRead: number;
    quizAverage: number;
    currentCourse: {
      id: string;
      title: string;
      source: "ai" | "builtin";
      completedSteps: number;
      totalSteps: number;
      percent: number;
    } | null;
    dailyTasksCompleted: number;
    dailyTasksGoal: number;
    components: {
      completion: { percent: number; points: number; max: number };
      current: { percent: number; points: number; max: number };
      reading: { percent: number; points: number; max: number };
      daily: { percent: number; points: number; max: number };
    };
    score: { points: number; max: number; percent: number };
  }>;
}

export class DbStorage implements IStorage {
  // ===== Users =====
  async getUser(id: string): Promise<User | undefined> {
    const rows = await db.select().from(usersTable).where(eq(usersTable.id, id));
    return rows[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const rows = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.username, username));
    return rows[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    await db.insert(usersTable).values({ id, ...insertUser });
    const rows = await db.select().from(usersTable).where(eq(usersTable.id, id));
    return rows[0];
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    await db.update(usersTable).set(updates).where(eq(usersTable.id, id));
    const rows = await db.select().from(usersTable).where(eq(usersTable.id, id));
    return rows[0];
  }

  // ===== Conversations =====
  async getAllConversations(userId: string): Promise<Conversation[]> {
    return await db
      .select()
      .from(conversationsTable)
      .where(eq(conversationsTable.userId, userId))
      .orderBy(desc(conversationsTable.createdAt));
  }

  async getConversation(id: string): Promise<Conversation | undefined> {
    const rows = await db
      .select()
      .from(conversationsTable)
      .where(eq(conversationsTable.id, id));
    return rows[0];
  }

  async createConversation(input: InsertConversation): Promise<Conversation> {
    const id = randomUUID();
    await db.insert(conversationsTable).values({
      id,
      userId: input.userId,
      title: input.title,
      topic: input.topic ?? null,
      messages: (input.messages ?? []) as any,
    });
    const rows = await db
      .select()
      .from(conversationsTable)
      .where(eq(conversationsTable.id, id));
    return rows[0];
  }

  async updateConversation(
    id: string,
    updates: Partial<InsertConversation>,
  ): Promise<Conversation | undefined> {
    await db.update(conversationsTable).set(updates as any).where(eq(conversationsTable.id, id));
    const rows = await db
      .select()
      .from(conversationsTable)
      .where(eq(conversationsTable.id, id));
    return rows[0];
  }

  async deleteConversation(id: string): Promise<boolean> {
    const result = await db
      .delete(conversationsTable)
      .where(eq(conversationsTable.id, id));
    return (result as any).affectedRows > 0;
  }

  // ===== Learning Progress =====
  async getLearningProgress(
    userId: string,
    appName?: string,
  ): Promise<LearningProgress[]> {
    if (appName) {
      return await db
        .select()
        .from(learningProgressTable)
        .where(
          and(
            eq(learningProgressTable.userId, userId),
            eq(learningProgressTable.appName, appName),
          ),
        );
    }
    return await db
      .select()
      .from(learningProgressTable)
      .where(eq(learningProgressTable.userId, userId));
  }

  async createLearningProgress(
    progress: InsertLearningProgress,
  ): Promise<LearningProgress> {
    const id = randomUUID();
    await db.insert(learningProgressTable).values({ id, ...progress });
    const rows = await db
      .select()
      .from(learningProgressTable)
      .where(eq(learningProgressTable.id, id));
    return rows[0];
  }

  async updateLearningProgress(
    id: string,
    updates: Partial<InsertLearningProgress>,
  ): Promise<LearningProgress | undefined> {
    await db
      .update(learningProgressTable)
      .set(updates as any)
      .where(eq(learningProgressTable.id, id));
    const rows = await db
      .select()
      .from(learningProgressTable)
      .where(eq(learningProgressTable.id, id));
    return rows[0];
  }

  // ===== Health Metrics =====
  async getLatestHealthMetrics(userId: string): Promise<HealthMetrics | undefined> {
    const rows = await db
      .select()
      .from(healthMetricsTable)
      .where(eq(healthMetricsTable.userId, userId))
      .orderBy(desc(healthMetricsTable.recordedAt))
      .limit(1);
    return rows[0];
  }

  async createHealthMetrics(
    metrics: InsertHealthMetrics,
  ): Promise<HealthMetrics> {
    const id = randomUUID();
    await db.insert(healthMetricsTable).values({ id, ...metrics });
    const rows = await db
      .select()
      .from(healthMetricsTable)
      .where(eq(healthMetricsTable.id, id));
    return rows[0];
  }

  // ===== Reminders =====
  async getReminders(userId: string): Promise<Reminder[]> {
    return await db
      .select()
      .from(remindersTable)
      .where(eq(remindersTable.userId, userId))
      .orderBy(desc(remindersTable.createdAt));
  }

  async createReminder(reminder: InsertReminder): Promise<Reminder> {
    const id = randomUUID();
    await db.insert(remindersTable).values({ id, ...reminder });
    const rows = await db
      .select()
      .from(remindersTable)
      .where(eq(remindersTable.id, id));
    return rows[0];
  }

  async updateReminder(
    id: string,
    updates: Partial<InsertReminder>,
  ): Promise<Reminder | undefined> {
    await db
      .update(remindersTable)
      .set(updates as any)
      .where(eq(remindersTable.id, id));
    const rows = await db
      .select()
      .from(remindersTable)
      .where(eq(remindersTable.id, id));
    return rows[0];
  }

  // ===== Achievements =====
  async getAchievements(userId: string): Promise<Achievement[]> {
    return await db
      .select()
      .from(achievementsTable)
      .where(eq(achievementsTable.userId, userId))
      .orderBy(desc(achievementsTable.earnedAt));
  }

  async createAchievement(achievement: InsertAchievement): Promise<Achievement> {
    const id = randomUUID();
    await db.insert(achievementsTable).values({ id, ...achievement });
    const rows = await db
      .select()
      .from(achievementsTable)
      .where(eq(achievementsTable.id, id));
    return rows[0];
  }

  // ===== Devices =====
  async getDevices(userId: string): Promise<Device[]> {
    return await db
      .select()
      .from(devicesTable)
      .where(eq(devicesTable.userId, userId))
      .orderBy(desc(devicesTable.pairedAt));
  }

  async getDevice(id: string, userId: string): Promise<Device | undefined> {
    const rows = await db
      .select()
      .from(devicesTable)
      .where(and(eq(devicesTable.id, id), eq(devicesTable.userId, userId)));
    return rows[0];
  }

  async createDevice(device: InsertDevice): Promise<Device> {
    const id = randomUUID();
    await db.insert(devicesTable).values({ id, ...device } as any);
    const rows = await db
      .select()
      .from(devicesTable)
      .where(eq(devicesTable.id, id));
    return rows[0];
  }

  async updateDevice(
    id: string,
    userId: string,
    updates: Partial<InsertDevice>,
  ): Promise<Device | undefined> {
    await db
      .update(devicesTable)
      .set({ ...updates, lastSeenAt: new Date() } as any)
      .where(and(eq(devicesTable.id, id), eq(devicesTable.userId, userId)));
    const rows = await db
      .select()
      .from(devicesTable)
      .where(and(eq(devicesTable.id, id), eq(devicesTable.userId, userId)));
    return rows[0];
  }

  async deleteDevice(id: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(devicesTable)
      .where(and(eq(devicesTable.id, id), eq(devicesTable.userId, userId)));
    return (result as any).affectedRows > 0;
  }

  // ===== AI Tutorials =====
  async getAiTutorials(userId: string): Promise<AiTutorial[]> {
    return await db
      .select()
      .from(aiTutorialsTable)
      .where(eq(aiTutorialsTable.userId, userId))
      .orderBy(desc(aiTutorialsTable.createdAt));
  }

  async getAiTutorial(id: string, userId: string): Promise<AiTutorial | undefined> {
    const rows = await db
      .select()
      .from(aiTutorialsTable)
      .where(and(eq(aiTutorialsTable.id, id), eq(aiTutorialsTable.userId, userId)));
    return rows[0];
  }

  async createAiTutorial(tutorial: InsertAiTutorial): Promise<AiTutorial> {
    const id = randomUUID();
    await db.insert(aiTutorialsTable).values({ id, ...tutorial } as any);
    const rows = await db
      .select()
      .from(aiTutorialsTable)
      .where(eq(aiTutorialsTable.id, id));
    return rows[0];
  }

  async updateAiTutorial(
    id: string,
    userId: string,
    updates: Partial<AiTutorial>,
  ): Promise<AiTutorial | undefined> {
    await db
      .update(aiTutorialsTable)
      .set(updates as any)
      .where(and(eq(aiTutorialsTable.id, id), eq(aiTutorialsTable.userId, userId)));
    const rows = await db
      .select()
      .from(aiTutorialsTable)
      .where(and(eq(aiTutorialsTable.id, id), eq(aiTutorialsTable.userId, userId)));
    return rows[0];
  }

  async deleteAiTutorial(id: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(aiTutorialsTable)
      .where(and(eq(aiTutorialsTable.id, id), eq(aiTutorialsTable.userId, userId)));
    return (result as any).affectedRows > 0;
  }

  // ===== Tutorial step progress =====
  async getStepProgress(tutorialId: string, userId: string): Promise<TutorialStepProgress[]> {
    return await db
      .select()
      .from(tutorialStepProgressTable)
      .where(
        and(
          eq(tutorialStepProgressTable.tutorialId, tutorialId),
          eq(tutorialStepProgressTable.userId, userId),
        ),
      )
      .orderBy(tutorialStepProgressTable.stepIndex);
  }

  async markStepComplete(
    tutorialId: string,
    userId: string,
    stepIndex: number,
  ): Promise<TutorialStepProgress> {
    const existing = await db
      .select()
      .from(tutorialStepProgressTable)
      .where(
        and(
          eq(tutorialStepProgressTable.tutorialId, tutorialId),
          eq(tutorialStepProgressTable.userId, userId),
          eq(tutorialStepProgressTable.stepIndex, stepIndex),
        ),
      );
    if (existing[0]) return existing[0];
    const id = randomUUID();
    await db.insert(tutorialStepProgressTable).values({ id, tutorialId, userId, stepIndex });
    const rows = await db
      .select()
      .from(tutorialStepProgressTable)
      .where(eq(tutorialStepProgressTable.id, id));
    return rows[0];
  }

  // ===== Medications =====
  async getMedications(userId: string): Promise<Medication[]> {
    return await db
      .select()
      .from(medicationsTable)
      .where(eq(medicationsTable.userId, userId))
      .orderBy(desc(medicationsTable.createdAt));
  }

  async createMedication(med: InsertMedication): Promise<Medication> {
    const id = randomUUID();
    await db.insert(medicationsTable).values({ id, ...med } as any);
    const rows = await db.select().from(medicationsTable).where(eq(medicationsTable.id, id));
    return rows[0];
  }

  async updateMedication(
    id: string,
    userId: string,
    updates: Partial<InsertMedication>,
  ): Promise<Medication | undefined> {
    await db
      .update(medicationsTable)
      .set(updates as any)
      .where(and(eq(medicationsTable.id, id), eq(medicationsTable.userId, userId)));
    const rows = await db
      .select()
      .from(medicationsTable)
      .where(and(eq(medicationsTable.id, id), eq(medicationsTable.userId, userId)));
    return rows[0];
  }

  async deleteMedication(id: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(medicationsTable)
      .where(and(eq(medicationsTable.id, id), eq(medicationsTable.userId, userId)));
    return (result as any).affectedRows > 0;
  }

  // ===== Health Reports =====
  async getHealthReports(userId: string): Promise<HealthReport[]> {
    return await db
      .select()
      .from(healthReportsTable)
      .where(eq(healthReportsTable.userId, userId))
      .orderBy(desc(healthReportsTable.recordedAt));
  }

  async createHealthReport(report: InsertHealthReport): Promise<HealthReport> {
    const id = randomUUID();
    await db.insert(healthReportsTable).values({ id, ...report } as any);
    const rows = await db.select().from(healthReportsTable).where(eq(healthReportsTable.id, id));
    return rows[0];
  }

  async deleteHealthReport(id: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(healthReportsTable)
      .where(and(eq(healthReportsTable.id, id), eq(healthReportsTable.userId, userId)));
    return (result as any).affectedRows > 0;
  }

  // ===== Video Links =====
  async getVideoLinks(userId: string): Promise<VideoLink[]> {
    return await db
      .select()
      .from(videoLinksTable)
      .where(eq(videoLinksTable.userId, userId))
      .orderBy(desc(videoLinksTable.createdAt));
  }

  async createVideoLink(link: InsertVideoLink): Promise<VideoLink> {
    const id = randomUUID();
    await db.insert(videoLinksTable).values({ id, ...link } as any);
    const rows = await db.select().from(videoLinksTable).where(eq(videoLinksTable.id, id));
    return rows[0];
  }

  async deleteVideoLink(id: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(videoLinksTable)
      .where(and(eq(videoLinksTable.id, id), eq(videoLinksTable.userId, userId)));
    return (result as any).affectedRows > 0;
  }

  // ===== Learning Score =====
  //   today  = courses finished today (AI tutorials + built-in courses)
  //   daily  = courses finished in the last 7 days
  //   overall = lifetime completed courses
  //   streak = consecutive days (up to today) with at least one completion
  //   score  = weighted points: completion 40 + current 20 + reading 20 + daily 20
  async getLearningScore(userId: string) {
    const BUILT_IN_COURSES = ["whatsapp", "youtube", "email", "facebook", "chrome"] as const;
    type BuiltInKey = (typeof BUILT_IN_COURSES)[number];

    const builtInKey = (name: string): BuiltInKey | null => {
      const value = name.trim().toLowerCase();
      if (value.includes("whatsapp")) return "whatsapp";
      if (value.includes("youtube")) return "youtube";
      if (value.includes("email") || value.includes("gmail")) return "email";
      if (value.includes("facebook")) return "facebook";
      if (value.includes("chrome")) return "chrome";
      return null;
    };

    const [tutorials, progressRows, stepRows] = await Promise.all([
      db.select().from(aiTutorialsTable).where(eq(aiTutorialsTable.userId, userId)),
      db.select().from(learningProgressTable).where(eq(learningProgressTable.userId, userId)),
      db
        .select()
        .from(tutorialStepProgressTable)
        .where(eq(tutorialStepProgressTable.userId, userId)),
    ]);

    const completedTutorials = tutorials.filter((t) => t.completedAt);
    const incompleteTutorials = tutorials
      .filter((t) => !t.completedAt)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const completedBuiltIns = new Set<BuiltInKey>();
    for (const row of progressRows) {
      if (!row.completed) continue;
      const key = builtInKey(row.appName);
      if (key) completedBuiltIns.add(key);
    }

    const totalCourses = BUILT_IN_COURSES.length + tutorials.length;
    const completedCourses = completedBuiltIns.size + completedTutorials.length;

    const stepCounts = new Map<string, number>();
    for (const row of stepRows) {
      stepCounts.set(row.tutorialId, (stepCounts.get(row.tutorialId) ?? 0) + 1);
    }

    let currentCourse: {
      id: string;
      title: string;
      source: "ai" | "builtin";
      completedSteps: number;
      totalSteps: number;
      percent: number;
    } | null = null;

    const activeTutorial = incompleteTutorials[0];
    if (activeTutorial) {
      const completedSteps = stepCounts.get(activeTutorial.id) ?? 0;
      const totalSteps = Array.isArray(activeTutorial.steps) ? activeTutorial.steps.length : 0;
      const percent =
        totalSteps > 0 ? Math.min(100, Math.round((completedSteps / totalSteps) * 100)) : 0;
      currentCourse = {
        id: activeTutorial.id,
        title: activeTutorial.topic,
        source: "ai",
        completedSteps,
        totalSteps,
        percent,
      };
    } else {
      const activeBuiltIn = progressRows.find(
        (row) => !row.completed && builtInKey(row.appName) !== null,
      );
      if (activeBuiltIn) {
        currentCourse = {
          id: activeBuiltIn.id,
          title: activeBuiltIn.appName,
          source: "builtin",
          completedSteps: 0,
          totalSteps: 0,
          percent: 0,
        };
      }
    }

    const scoredTutorials = completedTutorials.filter((t) => Number(t.total ?? 0) > 0);
    const quizAverage =
      scoredTutorials.length > 0
        ? Math.round(
            scoredTutorials.reduce(
              (sum, t) => sum + (Number(t.score ?? 0) / Number(t.total)) * 100,
              0,
            ) / scoredTutorials.length,
          )
        : completedCourses > 0
          ? 100
          : 0;

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const completedBuiltInToday = new Set<BuiltInKey>();
    const completedBuiltInsLast7 = new Set<BuiltInKey>();
    for (const row of progressRows) {
      if (!row.completed || !row.completedAt) continue;
      const key = builtInKey(row.appName);
      if (!key) continue;
      const at = new Date(row.completedAt);
      if (at >= startOfToday) completedBuiltInToday.add(key);
      if (at >= sevenDaysAgo) completedBuiltInsLast7.add(key);
    }

    const completedAiToday = completedTutorials.filter(
      (t) => new Date(t.completedAt!) >= startOfToday,
    ).length;
    const today = completedAiToday + completedBuiltInToday.size;
    const daily =
      completedTutorials.filter((t) => new Date(t.completedAt!) >= sevenDaysAgo).length +
      completedBuiltInsLast7.size;
    const overall = completedCourses;

    const daysWithCompletion = new Set<string>();
    const addCompletionDay = (value: Date | string | null) => {
      if (!value) return;
      const d = new Date(value);
      d.setHours(0, 0, 0, 0);
      daysWithCompletion.add(d.toISOString().slice(0, 10));
    };
    completedTutorials.forEach((t) => addCompletionDay(t.completedAt));
    progressRows.forEach((row) => {
      if (row.completed) addCompletionDay(row.completedAt);
    });

    let streak = 0;
    const cursor = new Date();
    cursor.setHours(0, 0, 0, 0);
    while (daysWithCompletion.has(cursor.toISOString().slice(0, 10))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    const completionPercent =
      totalCourses > 0 ? Math.round((completedCourses / totalCourses) * 100) : 0;
    const currentPercent = currentCourse
      ? currentCourse.percent
      : totalCourses > 0 && completedCourses >= totalCourses
        ? 100
        : 0;
    const readingPercent = quizAverage;
    const dailyTasksGoal = 1;
    const dailyTasksCompleted = today;
    const dailyPercent = Math.min(
      100,
      Math.round((dailyTasksCompleted / dailyTasksGoal) * 100),
    );

    const completionPoints = Math.round(completionPercent * 0.4);
    const currentPoints = Math.round(currentPercent * 0.2);
    const readingPoints = Math.round(readingPercent * 0.2);
    const dailyPoints = Math.round(dailyPercent * 0.2);
    const points = Math.min(
      100,
      completionPoints + currentPoints + readingPoints + dailyPoints,
    );

    return {
      today,
      daily,
      overall,
      streak,
      completedToday: today,
      totalCourses,
      completedCourses,
      alreadyRead: completedCourses,
      quizAverage,
      currentCourse,
      dailyTasksCompleted,
      dailyTasksGoal,
      components: {
        completion: { percent: completionPercent, points: completionPoints, max: 40 },
        current: { percent: currentPercent, points: currentPoints, max: 20 },
        reading: { percent: readingPercent, points: readingPoints, max: 20 },
        daily: { percent: dailyPercent, points: dailyPoints, max: 20 },
      },
      score: { points, max: 100, percent: points },
    };
  }
}

export const storage: IStorage = new DbStorage();
