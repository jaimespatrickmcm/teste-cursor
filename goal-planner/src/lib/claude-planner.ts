import { AIPlanResponse, aiPlanResponseSchema } from "@/types";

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

const CLAUDE_API_URL = "https://api.anthropic.com/v1/messages";

export async function generateClaudePlan(
  objective: ObjectiveInput,
  apiKey: string
): Promise<AIPlanResponse> {
  const dueDateStr = objective.dueDate.toISOString().split("T")[0];
  const today = new Date().toISOString().split("T")[0];

  const prompt = `Você é um especialista em planejamento de metas e produtividade. Crie um plano de ação detalhado para o seguinte objetivo:

OBJETIVO: ${objective.title}

INFORMAÇÕES:
- Motivação: ${objective.motivation}
- Métrica de sucesso: ${objective.successMetric}
- Restrições: ${objective.constraints || "Nenhuma específica"}
- Recursos disponíveis: ${objective.resources || "Não especificado"}
- Data limite: ${dueDateStr}
- Data de hoje: ${today}
- Dificuldade (1-5): ${objective.difficulty}
- Estilo preferido: ${objective.stylePreference === "intensive" ? "Intensivo (mais esforço no início)" : objective.stylePreference === "sustainable" ? "Sustentável (ritmo constante)" : "Equilibrado"}

REGRAS IMPORTANTES:
1. Todas as datas devem estar entre ${today} e ${dueDateStr}
2. Distribua as tarefas ao longo do tempo (não todas no mesmo dia)
3. Crie entre ${12 + (objective.difficulty - 1) * 5} e ${20 + objective.difficulty * 5} tarefas
4. Crie entre 4 e 8 milestones mensais/trimestrais
5. Adapte a intensidade ao estilo preferido
6. Seja específico e acionável nas tarefas

Retorne APENAS um JSON válido (sem markdown, sem texto extra) no seguinte formato:

{
  "smartObjective": {
    "title": "string - título SMART reformulado",
    "definition": "string - definição clara e específica",
    "successMetric": "string - como medir o sucesso",
    "deadline": "YYYY-MM-DD",
    "whyItMatters": "string - por que isso é importante"
  },
  "milestones": [
    { "title": "string", "description": "string", "targetDate": "YYYY-MM-DD" }
  ],
  "tasks": [
    { "title": "string", "description": "string", "dueDate": "YYYY-MM-DD", "effort": 1-5, "category": "planning|execution|review" }
  ],
  "weeklyRoutine": {
    "timeBudgetHours": number,
    "blocks": [
      { "label": "string", "days": ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"], "minutes": number, "notes": "string" }
    ],
    "weeklyReviewQuestions": ["string"]
  },
  "risks": [
    { "risk": "string", "impact": "string", "mitigation": "string" }
  ]
}`;

  const response = await fetch(CLAUDE_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Claude API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  
  if (!data.content || !data.content[0] || !data.content[0].text) {
    throw new Error("Invalid response from Claude API");
  }

  const jsonText = data.content[0].text.trim();
  
  // Try to parse the JSON
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    // Try to extract JSON from markdown code blocks
    const jsonMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      parsed = JSON.parse(jsonMatch[1].trim());
    } else {
      throw new Error("Failed to parse Claude response as JSON");
    }
  }

  // Validate with zod
  const validated = aiPlanResponseSchema.parse(parsed);
  
  return validated;
}
