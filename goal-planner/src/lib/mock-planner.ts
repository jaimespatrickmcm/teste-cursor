import { AIPlanResponse, MilestoneData, TaskData, WeeklyRoutine } from "@/types";
import { addDays, addWeeks, differenceInWeeks, format, startOfWeek } from "date-fns";

interface ObjectiveInput {
  title: string;
  motivation: string;
  successMetric: string;
  constraints: string | null;
  resources: string | null;
  dueDate: Date;
  difficulty: number;
  stylePreference: string;
}

/**
 * Mock planner that generates deterministic plans without AI
 * Used as fallback when AI_MODE !== 'claude' or CLAUDE_API_KEY is not set
 */
export function generateMockPlan(objective: ObjectiveInput): AIPlanResponse {
  const now = new Date();
  const dueDate = new Date(objective.dueDate);
  const totalWeeks = Math.max(1, differenceInWeeks(dueDate, now));
  
  // Calculate number of milestones based on duration
  const numMilestones = Math.min(8, Math.max(4, Math.ceil(totalWeeks / 6)));
  
  // Calculate number of tasks based on difficulty and duration
  const baseTasks = 12 + (objective.difficulty - 1) * 7;
  const numTasks = Math.min(40, Math.max(12, Math.round(baseTasks * (totalWeeks / 26))));
  
  // Generate SMART objective
  const smartObjective = {
    title: `Meta SMART: ${objective.title}`,
    definition: `Alcançar "${objective.title}" de forma mensurável e realista, seguindo um plano estruturado de ${totalWeeks} semanas.`,
    successMetric: objective.successMetric,
    deadline: format(dueDate, "yyyy-MM-dd"),
    whyItMatters: objective.motivation,
  };

  // Generate milestones distributed over time
  const milestones = generateMilestones(
    objective.title,
    now,
    dueDate,
    numMilestones
  );

  // Generate tasks distributed over time
  const tasks = generateTasks(
    objective.title,
    now,
    dueDate,
    numTasks,
    objective.difficulty,
    objective.stylePreference
  );

  // Generate weekly routine
  const weeklyRoutine = generateWeeklyRoutine(
    objective.resources,
    objective.stylePreference
  );

  // Generate risks
  const risks = generateRisks(objective.constraints);

  return {
    smartObjective,
    milestones,
    tasks,
    weeklyRoutine,
    risks,
  };
}

function generateMilestones(
  objectiveTitle: string,
  startDate: Date,
  endDate: Date,
  count: number
): MilestoneData[] {
  const milestones: MilestoneData[] = [];
  const totalDays = Math.max(1, Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
  const interval = Math.floor(totalDays / count);

  const milestoneTemplates = [
    { title: "Planejamento Inicial", desc: "Definir plano detalhado e recursos necessários" },
    { title: "Preparação e Setup", desc: "Configurar ambiente e ferramentas necessárias" },
    { title: "Primeiros Passos", desc: "Executar as primeiras ações concretas" },
    { title: "Revisão de Progresso", desc: "Avaliar avanços e ajustar estratégia" },
    { title: "Consolidação", desc: "Solidificar ganhos e corrigir desvios" },
    { title: "Aceleração", desc: "Intensificar esforços com base nos aprendizados" },
    { title: "Preparação Final", desc: "Últimos ajustes antes da conclusão" },
    { title: "Conclusão e Celebração", desc: "Finalizar objetivo e celebrar conquista" },
  ];

  for (let i = 0; i < count; i++) {
    const targetDate = addDays(startDate, interval * (i + 1));
    const template = milestoneTemplates[i % milestoneTemplates.length];
    
    milestones.push({
      title: `${template.title} - ${objectiveTitle}`,
      description: template.desc,
      targetDate: format(targetDate > endDate ? endDate : targetDate, "yyyy-MM-dd"),
    });
  }

  return milestones;
}

function generateTasks(
  objectiveTitle: string,
  startDate: Date,
  endDate: Date,
  count: number,
  difficulty: number,
  style: string
): TaskData[] {
  const tasks: TaskData[] = [];
  const weekStart = startOfWeek(startDate, { weekStartsOn: 1 });
  const totalWeeks = Math.max(1, differenceInWeeks(endDate, weekStart));
  
  // Distribute tasks based on style
  let distribution: number[];
  switch (style) {
    case "intensive":
      // Front-loaded
      distribution = [0.4, 0.35, 0.25];
      break;
    case "sustainable":
      // Even distribution
      distribution = [0.33, 0.34, 0.33];
      break;
    default: // balanced
      distribution = [0.35, 0.35, 0.3];
  }

  const phases = [
    Math.round(count * distribution[0]),
    Math.round(count * distribution[1]),
    count - Math.round(count * distribution[0]) - Math.round(count * distribution[1]),
  ];

  const taskTemplates = {
    planning: [
      "Pesquisar melhores práticas para",
      "Definir métricas de acompanhamento",
      "Criar cronograma detalhado",
      "Identificar recursos necessários",
      "Mapear possíveis obstáculos",
      "Estabelecer rotina semanal",
    ],
    execution: [
      "Executar ação principal",
      "Praticar habilidade específica",
      "Completar etapa do plano",
      "Implementar melhoria",
      "Avançar no objetivo",
      "Consolidar progresso",
      "Trabalhar na meta",
      "Desenvolver competência",
    ],
    review: [
      "Revisar progresso semanal",
      "Ajustar estratégia conforme resultados",
      "Documentar aprendizados",
      "Celebrar pequenas vitórias",
      "Replanejar próximos passos",
    ],
  };

  let taskIndex = 0;

  // Phase 1: Planning heavy
  for (let i = 0; i < phases[0]; i++) {
    const weekOffset = Math.floor((i / phases[0]) * (totalWeeks / 3));
    const dueDate = addWeeks(weekStart, weekOffset);
    const category = i < phases[0] * 0.6 ? "planning" : "execution";
    const templates = taskTemplates[category];
    const template = templates[taskIndex % templates.length];
    
    tasks.push({
      title: `${template} ${objectiveTitle.toLowerCase()}`,
      description: `Tarefa ${i + 1} da fase de planejamento`,
      dueDate: format(dueDate > endDate ? endDate : dueDate, "yyyy-MM-dd"),
      effort: Math.min(5, Math.max(1, difficulty - 1 + Math.floor(Math.random() * 3))),
      category,
    });
    taskIndex++;
  }

  // Phase 2: Execution heavy
  for (let i = 0; i < phases[1]; i++) {
    const weekOffset = Math.floor(totalWeeks / 3) + Math.floor((i / phases[1]) * (totalWeeks / 3));
    const dueDate = addWeeks(weekStart, weekOffset);
    const category = i % 5 === 0 ? "review" : "execution";
    const templates = taskTemplates[category];
    const template = templates[taskIndex % templates.length];
    
    tasks.push({
      title: `${template} ${objectiveTitle.toLowerCase()}`,
      description: `Tarefa ${phases[0] + i + 1} da fase de execução`,
      dueDate: format(dueDate > endDate ? endDate : dueDate, "yyyy-MM-dd"),
      effort: Math.min(5, Math.max(1, difficulty + Math.floor(Math.random() * 2))),
      category,
    });
    taskIndex++;
  }

  // Phase 3: Review and finalization
  for (let i = 0; i < phases[2]; i++) {
    const weekOffset = Math.floor((2 * totalWeeks) / 3) + Math.floor((i / phases[2]) * (totalWeeks / 3));
    const dueDate = addWeeks(weekStart, weekOffset);
    const category = i < phases[2] * 0.3 ? "review" : "execution";
    const templates = taskTemplates[category];
    const template = templates[taskIndex % templates.length];
    
    tasks.push({
      title: `${template} ${objectiveTitle.toLowerCase()}`,
      description: `Tarefa ${phases[0] + phases[1] + i + 1} da fase final`,
      dueDate: format(dueDate > endDate ? endDate : dueDate, "yyyy-MM-dd"),
      effort: Math.min(5, Math.max(1, difficulty - 1 + Math.floor(Math.random() * 2))),
      category,
    });
    taskIndex++;
  }

  return tasks;
}

function generateWeeklyRoutine(
  resources: string | null,
  style: string
): WeeklyRoutine {
  // Parse time from resources or use defaults
  let hoursPerWeek = 5;
  if (resources) {
    const timeMatch = resources.match(/(\d+)\s*(h|hora)/i);
    if (timeMatch) {
      hoursPerWeek = parseInt(timeMatch[1], 10);
    }
  }

  // Adjust based on style
  if (style === "intensive") hoursPerWeek = Math.round(hoursPerWeek * 1.3);
  if (style === "sustainable") hoursPerWeek = Math.round(hoursPerWeek * 0.8);

  const blocks = [];
  const daysOfWeek: ("Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun")[] = 
    ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // Main work block
  const mainBlockDays = style === "intensive" 
    ? ["Mon", "Tue", "Wed", "Thu", "Fri"] as const
    : ["Mon", "Wed", "Fri"] as const;
  
  blocks.push({
    label: "Sessão Principal de Trabalho",
    days: [...mainBlockDays],
    minutes: Math.round((hoursPerWeek * 60 * 0.7) / mainBlockDays.length),
    notes: "Foco total na execução das tarefas principais",
  });

  // Review block
  blocks.push({
    label: "Revisão e Planejamento",
    days: ["Sun"] as ("Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun")[],
    minutes: Math.round(hoursPerWeek * 60 * 0.15),
    notes: "Revisar progresso da semana e planejar próxima",
  });

  // Learning/prep block
  blocks.push({
    label: "Estudo e Preparação",
    days: ["Sat"] as ("Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun")[],
    minutes: Math.round(hoursPerWeek * 60 * 0.15),
    notes: "Aprender e se preparar para próximas etapas",
  });

  const reviewQuestions = [
    "Quais foram as 3 principais conquistas desta semana?",
    "O que poderia ter sido feito melhor?",
    "Quais obstáculos encontrei e como os superei?",
    "Estou no caminho certo para atingir minha meta?",
    "O que preciso ajustar para a próxima semana?",
    "Como estou me sentindo em relação ao progresso?",
    "Preciso de algum recurso ou ajuda adicional?",
  ];

  return {
    timeBudgetHours: hoursPerWeek,
    blocks,
    weeklyReviewQuestions: reviewQuestions,
  };
}

function generateRisks(constraints: string | null): { risk: string; impact: string; mitigation: string }[] {
  const defaultRisks = [
    {
      risk: "Falta de tempo disponível",
      impact: "Atraso no cronograma e acúmulo de tarefas",
      mitigation: "Priorizar tarefas críticas e ajustar expectativas semanais",
    },
    {
      risk: "Perda de motivação",
      impact: "Abandono do objetivo ou progresso inconsistente",
      mitigation: "Celebrar pequenas vitórias e revisar motivação original regularmente",
    },
    {
      risk: "Imprevistos pessoais ou profissionais",
      impact: "Interrupção temporária do progresso",
      mitigation: "Manter buffer de tempo e ter plano de contingência",
    },
    {
      risk: "Dificuldade maior que o esperado",
      impact: "Frustração e possível desistência",
      mitigation: "Buscar ajuda externa e dividir tarefas em partes menores",
    },
  ];

  // Add constraint-specific risks if provided
  if (constraints) {
    if (constraints.toLowerCase().includes("dinheiro") || constraints.toLowerCase().includes("orçamento")) {
      defaultRisks.push({
        risk: "Limitações financeiras",
        impact: "Impossibilidade de acessar recursos necessários",
        mitigation: "Buscar alternativas gratuitas ou de baixo custo",
      });
    }
    if (constraints.toLowerCase().includes("tempo")) {
      defaultRisks.push({
        risk: "Agenda muito apertada",
        impact: "Burnout ou qualidade comprometida",
        mitigation: "Focar em eficiência e eliminar atividades não essenciais",
      });
    }
  }

  return defaultRisks.slice(0, 5);
}
