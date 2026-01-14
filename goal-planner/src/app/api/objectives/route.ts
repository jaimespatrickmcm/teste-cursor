import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const objectives = await prisma.objective.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        area: true,
        plan: {
          select: { id: true },
        },
        _count: {
          select: { tasks: true },
        },
      },
    });

    // Add completed tasks count
    const objectivesWithProgress = await Promise.all(
      objectives.map(async (obj) => {
        const completedTasks = await prisma.task.count({
          where: {
            objectiveId: obj.id,
            status: "done",
          },
        });
        return {
          ...obj,
          completedTasks,
        };
      })
    );

    return NextResponse.json(objectivesWithProgress);
  } catch (error) {
    console.error("Error fetching objectives:", error);
    return NextResponse.json(
      { error: "Failed to fetch objectives" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      areaId,
      year,
      title,
      motivation,
      successMetric,
      constraints,
      resources,
      dueDate,
      difficulty,
      stylePreference,
    } = body;

    if (!areaId || !title || !motivation || !successMetric || !dueDate) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const objective = await prisma.objective.create({
      data: {
        areaId,
        year: year || new Date().getFullYear(),
        title,
        motivation,
        successMetric,
        constraints,
        resources,
        dueDate: new Date(dueDate),
        difficulty: difficulty || 3,
        stylePreference: stylePreference || "balanced",
      },
    });

    return NextResponse.json(objective, { status: 201 });
  } catch (error) {
    console.error("Error creating objective:", error);
    return NextResponse.json(
      { error: "Failed to create objective" },
      { status: 500 }
    );
  }
}
