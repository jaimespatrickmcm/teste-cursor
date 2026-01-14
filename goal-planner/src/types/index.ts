import { z } from "zod";

// ============================================
// SMART Objective Schema
// ============================================
export const smartObjectiveSchema = z.object({
  title: z.string(),
  definition: z.string(),
  successMetric: z.string(),
  deadline: z.string(), // YYYY-MM-DD
  whyItMatters: z.string(),
});

// ============================================
// Milestone Schema
// ============================================
export const milestoneSchema = z.object({
  title: z.string(),
  description: z.string(),
  targetDate: z.string(), // YYYY-MM-DD
});

// ============================================
// Task Schema
// ============================================
export const taskSchema = z.object({
  title: z.string(),
  description: z.string(),
  dueDate: z.string(), // YYYY-MM-DD
  effort: z.number().min(1).max(5),
  category: z.enum(["planning", "execution", "review"]),
});

// ============================================
// Weekly Routine Schema
// ============================================
export const weeklyBlockSchema = z.object({
  label: z.string(),
  days: z.array(z.enum(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"])),
  minutes: z.number(),
  notes: z.string(),
});

export const weeklyRoutineSchema = z.object({
  timeBudgetHours: z.number(),
  blocks: z.array(weeklyBlockSchema),
  weeklyReviewQuestions: z.array(z.string()),
});

// ============================================
// Risk Schema
// ============================================
export const riskSchema = z.object({
  risk: z.string(),
  impact: z.string(),
  mitigation: z.string(),
});

// ============================================
// Full AI Plan Response Schema
// ============================================
export const aiPlanResponseSchema = z.object({
  smartObjective: smartObjectiveSchema,
  milestones: z.array(milestoneSchema),
  tasks: z.array(taskSchema),
  weeklyRoutine: weeklyRoutineSchema,
  risks: z.array(riskSchema),
});

// ============================================
// Types derived from schemas
// ============================================
export type SmartObjective = z.infer<typeof smartObjectiveSchema>;
export type MilestoneData = z.infer<typeof milestoneSchema>;
export type TaskData = z.infer<typeof taskSchema>;
export type WeeklyBlock = z.infer<typeof weeklyBlockSchema>;
export type WeeklyRoutine = z.infer<typeof weeklyRoutineSchema>;
export type Risk = z.infer<typeof riskSchema>;
export type AIPlanResponse = z.infer<typeof aiPlanResponseSchema>;

// ============================================
// Wizard Form Data
// ============================================
export interface WizardFormData {
  areaId: string;
  title: string;
  motivation: string;
  successMetric: string;
  constraints: string;
  resources: string;
  dueDate: string;
  difficulty: number;
  stylePreference: "intensive" | "balanced" | "sustainable";
}

// ============================================
// API Request/Response Types
// ============================================
export interface CreateObjectiveRequest {
  areaId: string;
  year: number;
  title: string;
  motivation: string;
  successMetric: string;
  constraints?: string;
  resources?: string;
  dueDate: string;
  difficulty: number;
  stylePreference: string;
}

export interface GeneratePlanRequest {
  objectiveId: string;
}

export interface UpdateTaskRequest {
  status?: "todo" | "doing" | "done";
  title?: string;
  description?: string;
  dueDate?: string;
}

export interface UpdateMilestoneRequest {
  status?: "pending" | "done";
  title?: string;
  description?: string;
  targetDate?: string;
}

// ============================================
// Dashboard Stats
// ============================================
export interface DashboardStats {
  totalObjectives: number;
  completedTasks: number;
  totalTasks: number;
  overdueTasks: number;
  upcomingTasks: number;
  overallProgress: number;
  progressByArea: {
    areaId: string;
    areaName: string;
    areaColor: string | null;
    completed: number;
    total: number;
    progress: number;
  }[];
}

// ============================================
// Weekly Review Types
// ============================================
export interface WeeklyReviewData {
  overdueTasks: TaskWithObjective[];
  thisWeekTasks: TaskWithObjective[];
  completedThisWeek: TaskWithObjective[];
  milestoneProgress: MilestoneProgress[];
  reviewQuestions: string[];
}

export interface TaskWithObjective {
  id: string;
  title: string;
  description: string | null;
  dueDate: Date;
  status: string;
  effort: number;
  category: string;
  objective: {
    id: string;
    title: string;
    area: {
      id: string;
      name: string;
      color: string | null;
    };
  };
}

export interface MilestoneProgress {
  id: string;
  title: string;
  targetDate: Date;
  status: string;
  plan: {
    objective: {
      title: string;
    };
  };
}
