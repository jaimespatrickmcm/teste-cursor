import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { startOfWeek, endOfWeek, addDays } from "date-fns";

export async function GET() {
  try {
    const now = new Date();
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

    // Overdue tasks
    const overdueTasks = await prisma.task.findMany({
      where: {
        status: { not: "done" },
        dueDate: { lt: now },
      },
      orderBy: { dueDate: "asc" },
      include: {
        objective: {
          include: {
            area: true,
          },
        },
      },
    });

    // This week's tasks
    const thisWeekTasks = await prisma.task.findMany({
      where: {
        status: { not: "done" },
        dueDate: {
          gte: now,
          lte: weekEnd,
        },
      },
      orderBy: { dueDate: "asc" },
      include: {
        objective: {
          include: {
            area: true,
          },
        },
      },
    });

    // Completed this week
    const completedThisWeek = await prisma.task.findMany({
      where: {
        status: "done",
        updatedAt: {
          gte: weekStart,
          lte: weekEnd,
        },
      },
      orderBy: { updatedAt: "desc" },
      include: {
        objective: {
          include: {
            area: true,
          },
        },
      },
    });

    // Upcoming milestones (next 30 days)
    const milestoneProgress = await prisma.milestone.findMany({
      where: {
        status: "pending",
        targetDate: {
          gte: now,
          lte: addDays(now, 30),
        },
      },
      orderBy: { targetDate: "asc" },
      take: 5,
      include: {
        plan: {
          include: {
            objective: {
              select: {
                title: true,
              },
            },
          },
        },
      },
    });

    // Get review questions from all plans
    const plans = await prisma.plan.findMany({
      select: {
        weeklyRoutineJson: true,
      },
    });

    const reviewQuestions: string[] = [];
    plans.forEach((plan) => {
      try {
        const routine = JSON.parse(plan.weeklyRoutineJson);
        if (routine.weeklyReviewQuestions) {
          routine.weeklyReviewQuestions.forEach((q: string) => {
            if (!reviewQuestions.includes(q)) {
              reviewQuestions.push(q);
            }
          });
        }
      } catch {}
    });

    return NextResponse.json({
      overdueTasks,
      thisWeekTasks,
      completedThisWeek,
      milestoneProgress,
      reviewQuestions: reviewQuestions.slice(0, 7),
    });
  } catch (error) {
    console.error("Error fetching review data:", error);
    return NextResponse.json(
      { error: "Failed to fetch review data" },
      { status: 500 }
    );
  }
}
