
import express from "express";
import { GoogleGenAI } from "@google/genai";

const app = express();
app.use(express.json({ limit: "20kb" }));

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.GEMINI_API_KEY;
const SERVER_TOKEN = process.env.SPARK_SERVER_TOKEN;

if (!API_KEY || !SERVER_TOKEN) {
  throw new Error("Missing required environment variables");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

app.get("/", (req, res) => {
  res.send("SPARK AI is online!");
});

app.post("/chat", async (req, res) => {
  try {
    if (req.get("x-spark-token") !== SERVER_TOKEN) {
      return res.status(401).json({
        error: "Unauthorized"
      });
    }

    const message = req.body.message;

    if (
      typeof message !== "string" ||
      message.trim().length === 0 ||
      message.length > 4000
    ) {
      return res.status(400).json({
        error: "Invalid message"
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: message,
      config: {
        systemInstruction:
          "You are SPARK AI, a helpful Roblox Studio assistant. Reply in Arabic, preferably Saudi dialect. Help with Roblox Lua scripts and game development. Never claim you changed a game when you only provided code."
      }
    });

    res.json({
      reply: response.text || "ما قدرت أجهز الرد."
    });

  } catch (error) {
    console.error("SPARK AI error:", error.message);

    res.status(500).json({
      error: "AI service error"
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("SPARK AI running on port " + PORT);
});
      
