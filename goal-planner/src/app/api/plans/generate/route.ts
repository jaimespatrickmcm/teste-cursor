import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generatePlan } from "@/lib/plan-generator";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { objectiveId, regenerate } = body;

    if (!objectiveId) {
      return NextResponse.json(
        { error: "objectiveId is required" },
        { status: 400 }
      );
    }

    // Fetch objective
    const objective = await prisma.objective.findUnique({
      where: { id: objectiveId },
      include: { plan: true },
    });

    if (!objective) {
      return NextResponse.json(
        { error: "Objective not found" },
        { status: 404 }
      );
    }

    // Delete existing plan if regenerating
    if (regenerate && objective.plan) {
      await prisma.plan.delete({
        where: { id: objective.plan.id },
      });
      
      // Also delete existing tasks
      await prisma.task.deleteMany({
        where: { objectiveId },
      });
    }

    // Generate plan using AI or mock
    const planData = await generatePlan({
      title: objective.title,
      motivation: objective.motivation,
      successMetric: objective.successMetric,
      constraints: objective.constraints,
      resources: objective.resources,
      dueDate: objective.dueDate,
      difficulty: objective.difficulty,
      stylePreference: objective.stylePreference,
    });

    // Create plan in database
    const plan = await prisma.plan.create({
      data: {
        objectiveId,
        smartJson: JSON.stringify(planData.smartObjective),
        weeklyRoutineJson: JSON.stringify(planData.weeklyRoutine),
        risksJson: JSON.stringify(planData.risks),
        milestones: {
          create: planData.milestones.map((m) => ({
            title: m.title,
            description: m.description,
            targetDate: new Date(m.targetDate),
            status: "pending",
          })),
        },
      },
      include: {
        milestones: true,
      },
    });

    // Create tasks
    await prisma.task.createMany({
      data: planData.tasks.map((t) => ({
        objectiveId,
        planId: plan.id,
        title: t.title,
        description: t.description,
        dueDate: new Date(t.dueDate),
        effort: t.effort,
        category: t.category,
        status: "todo",
      })),
    });

    // Fetch complete plan with tasks
    const completePlan = await prisma.plan.findUnique({
      where: { id: plan.id },
      include: {
        milestones: true,
        objective: {
          include: {
            tasks: true,
          },
        },
      },
    });

    return NextResponse.json(completePlan, { status: 201 });
  } catch (error) {
    console.error("Error generating plan:", error);
    return NextResponse.json(
      { error: "Failed to generate plan" },
      { status: 500 }
    );
  }
}
