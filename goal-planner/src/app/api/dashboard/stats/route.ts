import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Get total objectives
    const totalObjectives = await prisma.objective.count();

    // Get tasks stats
    const tasks = await prisma.task.findMany({
      include: {
        objective: {
          include: {
            area: true,
          },
        },
      },
    });

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === "done").length;
    const overdueTasks = tasks.filter(
      (t) => t.status !== "done" && new Date(t.dueDate) < new Date()
    ).length;
    const upcomingTasks = tasks.filter(
      (t) => t.status !== "done" && new Date(t.dueDate) >= new Date()
    ).length;

    const overallProgress =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Get progress by area
    const areas = await prisma.area.findMany({
      include: {
        objectives: {
          include: {
            tasks: true,
          },
        },
      },
    });

    const progressByArea = areas
      .map((area) => {
        const areaTasks = area.objectives.flatMap((o) => o.tasks);
        const total = areaTasks.length;
        const completed = areaTasks.filter((t) => t.status === "done").length;
        const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

        return {
          areaId: area.id,
          areaName: area.name,
          areaColor: area.color,
          completed,
          total,
          progress,
        };
      })
      .filter((a) => a.total > 0);

    return NextResponse.json({
      totalObjectives,
      completedTasks,
      totalTasks,
      overdueTasks,
      upcomingTasks,
      overallProgress,
      progressByArea,
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard stats" },
      { status: 500 }
    );
  }
}
