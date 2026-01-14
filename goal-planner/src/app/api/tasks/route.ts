import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { startOfWeek, endOfWeek, addDays } from "date-fns";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const areaId = searchParams.get("areaId");
    const category = searchParams.get("category");
    const upcoming = searchParams.get("upcoming");
    const limit = searchParams.get("limit");

    const where: any = {};

    if (status && status !== "all") {
      where.status = status;
    }

    if (category && category !== "all") {
      where.category = category;
    }

    if (areaId && areaId !== "all") {
      where.objective = {
        areaId,
      };
    }

    if (upcoming === "true") {
      where.status = { not: "done" };
      where.dueDate = {
        gte: new Date(),
        lte: addDays(new Date(), 30),
      };
    }

    const tasks = await prisma.task.findMany({
      where,
      orderBy: { dueDate: "asc" },
      take: limit ? parseInt(limit, 10) : undefined,
      include: {
        objective: {
          include: {
            area: true,
          },
        },
      },
    });

    return NextResponse.json(tasks);
  } catch (error) {
    console.error("Error fetching tasks:", error);
    return NextResponse.json(
      { error: "Failed to fetch tasks" },
      { status: 500 }
    );
  }
}
