import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, Type } from "@google/genai";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3000;
const isProduction = process.env.NODE_ENV === "production";

interface FinancialSnapshotPayload {
  currency: string;
  monthLabel: string;
  dayOfMonth: number;
  daysInMonth: number;
  totalBankBalance: number;
  cashBalance: number;
  monthlyIncome: number;
  monthlySpentTotal: number;
  cardSpentTotal: number;
  cashSpentTotal: number;
  atmWithdrawnTotal: number;
  fixedExpensesMonthlyTotal: number;
  dailyRecurringProjectedMonthly: number;
  fixedSavingsTargetMonthly: number;
  actualSavedThisMonth: number;
  banks: Array<{
    name: string;
    accountType: string;
    balance: number;
    hasFixedMonthlySavings: boolean;
    fixedMonthlySavingsAmount: number;
    savedThisMonth: number;
  }>;
  categoryBreakdown: Array<{
    category: string;
    amount: number;
  }>;
  thresholds: Array<{
    name: string;
    metric: string;
    limitAmount: number;
    currentAmount: number;
    percentUsed: number;
  }>;
  userQuestion?: string;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY_MISSING");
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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post("/api/ai/predict", async (req: Request, res: Response) => {
    try {
      const payload = req.body as FinancialSnapshotPayload | undefined;
      if (!payload || typeof payload.monthlySpentTotal !== "number") {
        res.status(400).json({ error: "Invalid financial summary payload." });
        return;
      }

      const ai = getGeminiClient();

      const promptLines = [
        "Analyze this personal finance snapshot for a mobile budget & savings user and generate predictive analytics and personalized advice.",
        `Current date context: Day ${payload.dayOfMonth} of ${payload.daysInMonth} (${payload.monthLabel}). Currency: ${payload.currency}.`,
        `Note on ATM Withdrawals: ${payload.atmWithdrawnTotal.toFixed(2)} withdrawn from ATMs is a transfer to Cash Wallet and is ALREADY excluded from monthlySpentTotal to avoid double counting cash payments.`,
        "",
        "Financial Snapshot:",
        JSON.stringify(payload, null, 2),
      ];

      if (payload.userQuestion && payload.userQuestion.trim().length > 0) {
        promptLines.push(
          "",
          `User's specific question: "${payload.userQuestion.trim()}"`,
          "Answer this question directly in the questionAnswer field using exact numbers from the snapshot."
        );
      }

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: promptLines.join("\n"),
        config: {
          systemInstruction:
            "You are a concise, practical personal financial analyst for a mobile budgeting app. Give concrete, numerical, non-judgmental predictions and actionable recommendations tailored to the user's actual bank accounts, fixed bills, daily recurring costs, cash vs card spending, and overspending thresholds. Keep text crisp and readable on a mobile screen.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              projectedMonthEndSpend: {
                type: Type.NUMBER,
                description:
                  "Projected total spending by the end of the current month based on current spend, unpaid fixed expenses, and daily recurring pace.",
              },
              projectedNetSavings: {
                type: Type.NUMBER,
                description:
                  "Projected net savings at month end (monthlyIncome minus projectedMonthEndSpend).",
              },
              riskLevel: {
                type: Type.STRING,
                description: "One of: on_track, watch, high_risk",
              },
              headline: {
                type: Type.STRING,
                description: "Short 6-12 word headline summarizing the monthly outlook.",
              },
              summary: {
                type: Type.STRING,
                description:
                  "2 to 3 clear sentences explaining spending velocity, cash vs card habits, and savings target feasibility.",
              },
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    impactAmountMonthly: {
                      type: Type.NUMBER,
                      description: "Estimated monthly dollar savings or improvement.",
                    },
                    actionDetail: { type: Type.STRING },
                    priority: {
                      type: Type.STRING,
                      description: "One of: high, medium, low",
                    },
                  },
                  required: ["title", "impactAmountMonthly", "actionDetail", "priority"],
                },
              },
              questionAnswer: {
                type: Type.STRING,
                description:
                  "Direct answer to userQuestion if provided, otherwise a brief tip on maintaining budget momentum.",
              },
            },
            required: [
              "projectedMonthEndSpend",
              "projectedNetSavings",
              "riskLevel",
              "headline",
              "summary",
              "recommendations",
              "questionAnswer",
            ],
          },
        },
      });

      const rawText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unknown error";
      if (message === "GEMINI_API_KEY_MISSING") {
        res.status(503).json({
          error:
            "Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets to enable predictive AI analytics.",
        });
        return;
      }
      if (message.includes("403") || message.includes("PERMISSION_DENIED") || message.includes("API_KEY_INVALID")) {
        res.status(403).json({
          error:
            "Gemini API key could not be authenticated. Please check GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }
      if (message.includes("429") || message.includes("RESOURCE_EXHAUSTED")) {
        res.status(429).json({
          error: "Gemini API rate limit reached. Please wait a moment and try again.",
        });
        return;
      }
      console.error("AI prediction error:", err);
      res.status(500).json({
        error: "Unable to generate AI financial forecast right now. Please try again.",
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*splat}", (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build output not found. Run npm run build first.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`PocketLedger server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
