import { DecisionModel } from "../types";

export interface ParseScenarioResponse {
  success: boolean;
  model?: DecisionModel;
  error?: string;
}

/**
 * Calls server-side Gemini endpoint to extract structured decision model from natural language prompt.
 * This is called ONCE per scenario input.
 * All subsequent simulations and slider updates run purely in deterministic client-side JavaScript.
 */
export async function parseScenarioWithGemini(prompt: string): Promise<ParseScenarioResponse> {
  try {
    const response = await fetch("/api/parse-scenario", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt }),
    });

    const data = await response.json();

    if (!response.ok || !data.success || !data.model) {
      return {
        success: false,
        error: data.error || `Server responded with status ${response.status}`,
      };
    }

    return {
      success: true,
      model: data.model,
    };
  } catch (err: any) {
    console.error("Network error during Gemini scenario parse:", err);
    return {
      success: false,
      error: err?.message || "Failed to reach server to parse scenario.",
    };
  }
}
