import { AIPlanResponse } from "@/types";
import { generateMockPlan } from "./mock-planner";
import { generateClaudePlan } from "./claude-planner";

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
 * Main plan generator that routes to either Claude AI or mock planner
 * based on environment configuration
 */
export async function generatePlan(objective: ObjectiveInput): Promise<AIPlanResponse> {
  const aiMode = process.env.AI_MODE || "mock";
  const claudeApiKey = process.env.CLAUDE_API_KEY;

  // Use Claude if configured and API key is available
  if (aiMode === "claude" && claudeApiKey && claudeApiKey.trim() !== "") {
    try {
      console.log("[Plan Generator] Using Claude AI...");
      return await generateClaudePlan(objective, claudeApiKey);
    } catch (error) {
      console.error("[Plan Generator] Claude API failed, falling back to mock:", error);
      // Fall back to mock on error
      return generateMockPlan(objective);
    }
  }

  // Use mock planner
  console.log("[Plan Generator] Using mock planner...");
  return generateMockPlan(objective);
}
