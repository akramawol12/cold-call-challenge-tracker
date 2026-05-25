import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry header
const geminiApiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (geminiApiKey) {
  ai = new GoogleGenAI({
    apiKey: geminiApiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Full-stack API endpoint for AI Sales Coach
app.post("/api/sales-coach", async (req, res) => {
  try {
    const { mode, input, context } = req.body;

    if (!ai) {
      return res.status(503).json({
        error: "AI service is not configured. Please ensure your GEMINI_API_KEY is set in Settings > Secrets.",
      });
    }

    if (!input || !input.trim()) {
      return res.status(400).json({ error: "Input prompt is required." });
    }

    let systemInstruction = "";
    if (mode === "objection") {
      systemInstruction = `You are an elite, world-class outbound sales coach and master of cold calling psychology. Your goal is to analyze the sales objection provided by the caller and generate exactly 3 highly realistic, high-converting objection handlers (tactics). 
Format your response as structured markdown:
- Brief analysis of the psychology behind this objection (why is the prospect saying this?)
- Handler 1: **"The Agree & Pivot"** (Highly consultative, acknowledging concern and redirecting) followed by a short explanation of why it works.
- Handler 2: **"The Pattern Interrupt / Bold"** (A highly engaging, conversational interrupt that stands out) followed by a short explanation.
- Handler 3: **"The Budget / Value Frame"** (Focusing purely on the outcome or ROI) followed by a short explanation.

Keep the advice highly practical, concise, and immediately dialer-ready. Ensure the tone is punchy, supportive, and business-focused.`;
    } else {
      // mode === 'script'
      systemInstruction = `You are a master copywriter specializing in high-converting cold call scripts. Assist the user in writing or refining their calling script. 
Based on their target product/service, audience, or goals, structure your response beautifully with markdown:
1. **The Hook** (First 5 seconds): Must grab attention, build instant credibility, and avoid sounding like a spammer.
2. **The Discovery / Leverage Offer**: How to transition into an interactive conversation by mentioning a relevant pain point and asking one powerful question.
3. **The Call-to-Action (CTA)**: Clear, simple, low-friction request to book a brief chat.
4. **Core Tips**: 2-3 psychological keys specific to this audience.

Make it sound human, conversational, and direct. Avoid generic corporate jargon. Ensure it adapts well to cold calls.`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Context/Product: ${context || "Not specified"}\n\nCaller Input: ${input}`,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const replyText = response.text || "No response generated from the AI model.";
    return res.json({ response: replyText });
  } catch (error: any) {
    console.error("Error in sales coach endpoint:", error);
    return res.status(500).json({ error: error.message || "An unexpected error occurred." });
  }
});

// Vite Middleware & static assets
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite dev server middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving production static assets...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

setupVite().catch((err) => {
  console.error("Vite server initialization failed:", err);
});
