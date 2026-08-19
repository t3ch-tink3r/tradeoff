import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "2mb" }));

// Server-side Gemini client
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
  });
});

// Single-shot scenario extraction endpoint
// NOTE: Gemini is ONLY called here to structure user text into the initial model.
// All subsequent simulations, slider adjustments, scoring, and explanations are 100% deterministic local JavaScript.
app.post("/api/parse-scenario", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({ error: "Scenario description is required." });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: "Gemini API key is not configured. Please use the demo presets or set GEMINI_API_KEY in Settings.",
      });
    }

    const systemInstruction = `You are the Structured Model Extractor for Tradeoff, a deterministic decision simulation engine.
Your single responsibility is converting natural-language decision scenarios into a strict, structured decision model schema.

CRITICAL CONSTRAINTS:
1. Do NOT generate floating numerical weights (e.g. 0.83). Only assign categorical importance: "high", "medium", or "low".
2. Do NOT generate utility scores or rank results. The deterministic JavaScript engine will calculate all scores.
3. Extract all explicit or implied resources (e.g. budget, timeline, team size, servers, storage, hours).
4. For each resource, specify realistic numerical min, max, default value, and unit (e.g. $, ₦, days, devs, hours, GB).
5. For each option, specify exact requirement values for each criterion/resource.
6. Clearly mark whether a criterion/requirement is a hard_constraint (boolean true if exceeding/violating it invalidates the option) or a soft criterion (e.g. risk level, quality rating, experience, speed).
7. Ensure all IDs are clean snake_case strings (e.g. "budget", "timeline", "team_size", "project_a", "low_risk").`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `Extract the decision model from the following scenario description:
"""
${prompt}
"""`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            decision: {
              type: Type.OBJECT,
              properties: {
                goal: { type: Type.STRING, description: "Clear statement of what decision is being made" },
                options: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      name: { type: Type.STRING },
                      description: { type: Type.STRING },
                    },
                    required: ["id", "name"],
                  },
                },
              },
              required: ["goal", "options"],
            },
            resources: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  value: { type: Type.NUMBER, description: "Current available amount" },
                  unit: { type: Type.STRING },
                  min: { type: Type.NUMBER, description: "Realistic lower bound for slider" },
                  max: { type: Type.NUMBER, description: "Realistic upper bound for slider" },
                  step: { type: Type.NUMBER, description: "Slider step" },
                  is_hard_constraint: { type: Type.BOOLEAN, description: "Whether this resource enforces a hard ceiling or floor" },
                },
                required: ["id", "name", "value", "unit", "min", "max"],
              },
            },
            criteria: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  importance: { type: Type.STRING, enum: ["high", "medium", "low"] },
                  hard_constraint: { type: Type.BOOLEAN },
                  resource_id: { type: Type.STRING, description: "Associated resource ID if applicable" },
                  direction: {
                    type: Type.STRING,
                    enum: ["max", "min", "target"],
                    description: "max = cannot exceed limit (or lower cost is better); min = must achieve minimum; target = closest to target is best",
                  },
                  unit: { type: Type.STRING },
                },
                required: ["id", "name", "importance", "hard_constraint", "direction"],
              },
            },
            requirements: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  option_id: { type: Type.STRING },
                  criterion_id: { type: Type.STRING },
                  required_value: { type: Type.NUMBER },
                  direction: { type: Type.STRING, enum: ["max", "min", "target"] },
                  hard_constraint: { type: Type.BOOLEAN },
                  explanation: { type: Type.STRING, description: "Short human label like 'Requires ₦450,000' or 'Needs 25 days'" },
                },
                required: ["option_id", "criterion_id", "required_value", "direction", "hard_constraint"],
              },
            },
          },
          required: ["decision", "resources", "criteria", "requirements"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No model structure returned from Gemini.");
    }

    const structuredModel = JSON.parse(text);
    return res.json({ success: true, model: structuredModel });
  } catch (error: any) {
    console.error("Error extracting scenario:", error);
    return res.status(500).json({
      error: error?.message || "Failed to extract structured decision model.",
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Tradeoff engine server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
