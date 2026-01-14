import { PrismaClient } from "@prisma/client";
import { generateMockPlan } from "../src/lib/mock-planner";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting seed...");

  // Create default areas
  const areas = [
    { name: "Finanças", icon: "💰", color: "#10B981" },
    { name: "Saúde", icon: "❤️", color: "#EF4444" },
    { name: "Família", icon: "👨‍👩‍👧‍👦", color: "#8B5CF6" },
    { name: "Carreira", icon: "💼", color: "#2F6FED" },
    { name: "Educação", icon: "🎓", color: "#F59E0B" },
    { name: "Bem-estar", icon: "🧘", color: "#06B6D4" },
  ];

  console.log("📁 Creating areas...");
  
  const createdAreas = await Promise.all(
    areas.map((area) =>
      prisma.area.upsert({
        where: { id: area.name.toLowerCase() },
        update: area,
        create: {
          id: area.name.toLowerCase(),
          ...area,
        },
      })
    )
  );

  console.log(`✅ Created ${createdAreas.length} areas`);

  // Create example objective
  const financeArea = createdAreas.find((a) => a.name === "Finanças");
  
  if (financeArea) {
    console.log("🎯 Creating example objective...");

    const existingObjective = await prisma.objective.findFirst({
      where: { title: "Economizar R$ 30.000 para reserva de emergência" },
    });

    if (!existingObjective) {
      const dueDate = new Date();
      dueDate.setMonth(11); // December
      dueDate.setDate(31);

      const objective = await prisma.objective.create({
        data: {
          areaId: financeArea.id,
          year: new Date().getFullYear(),
          title: "Economizar R$ 30.000 para reserva de emergência",
          motivation:
            "Quero ter tranquilidade financeira e não depender de empréstimos em emergências",
          successMetric: "R$ 30.000 na conta poupança/investimentos de baixo risco",
          constraints: "Orçamento mensal limitado, não posso comprometer mais de 20% da renda",
          resources: "5 horas por mês para estudar finanças, R$ 2.500/mês disponível para guardar",
          dueDate,
          difficulty: 3,
          stylePreference: "balanced",
        },
      });

      console.log(`✅ Created objective: ${objective.title}`);

      // Generate mock plan
      console.log("📋 Generating plan...");

      const planData = generateMockPlan({
        title: objective.title,
        motivation: objective.motivation,
        successMetric: objective.successMetric,
        constraints: objective.constraints,
        resources: objective.resources,
        dueDate: objective.dueDate,
        difficulty: objective.difficulty,
        stylePreference: objective.stylePreference,
      });

      const plan = await prisma.plan.create({
        data: {
          objectiveId: objective.id,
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
      });

      console.log(`✅ Created plan with ${planData.milestones.length} milestones`);

      // Create tasks
      await prisma.task.createMany({
        data: planData.tasks.map((t) => ({
          objectiveId: objective.id,
          planId: plan.id,
          title: t.title,
          description: t.description,
          dueDate: new Date(t.dueDate),
          effort: t.effort,
          category: t.category,
          status: "todo",
        })),
      });

      console.log(`✅ Created ${planData.tasks.length} tasks`);
    } else {
      console.log("⏭️ Example objective already exists, skipping...");
    }
  }

  console.log("🎉 Seed completed!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
