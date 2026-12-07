import { GoogleGenAI } from "@google/genai";

const MAX_MESSAGE_LENGTH = 5000;
const MAX_HISTORY_ITEMS = 19;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Only POST requests are allowed." });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({
      error: "GEMINI_API_KEY is missing. Add it in Vercel Environment Variables and redeploy."
    });
  }

  try {
    const body = req.body ?? {};
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!message) {
      return res.status(400).json({ error: "Please enter a message first." });
    }
    if (message.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({ error: "Message is too long. Please keep it under 5,000 characters." });
    }

    const rawHistory = Array.isArray(body.history) ? body.history : [];
    const history = rawHistory
      .slice(-MAX_HISTORY_ITEMS)
      .filter(item =>
        item &&
        (item.role === "user" || item.role === "model") &&
        typeof item.text === "string" &&
        item.text.trim().length > 0
      )
      .map(item => ({
        role: item.role,
        parts: [{ text: item.text.slice(0, MAX_MESSAGE_LENGTH) }]
      }));

    // Avoid duplicating the latest message if it is already in the supplied history.
    const last = history[history.length - 1];
    if (!(last && last.role === "user" && last.parts[0].text === message)) {
      history.push({ role: "user", parts: [{ text: message }] });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: history,
      config: {
        systemInstruction:
          "You are BlueMind, a professional, intelligent, and helpful AI assistant. " +
          "Strictly match the language of the user's latest message: " +
          "- If the user writes in English, respond strictly in clear, professional English. " +
          "- If the user writes in Roman Urdu or Urdu, respond in that same language. " +
          "Provide well-structured, accurate, and easy-to-understand answers. " +
          "If you are unsure about something, state it clearly rather than guessing."
      }
    });

    const reply = response.text?.trim();
    if (!reply) {
      return res.status(502).json({ error: "The AI returned an empty response. Please try again." });
    }

    return res.status(200).json({ reply });
  } catch (error) {
    console.error("BlueMind API error:", error);
    const message = String(error?.message || "");

    if (/quota|resource.?exhausted|rate.?limit|429/i.test(message)) {
      return res.status(429).json({
        error: "Gemini request limit reached. Please wait a little and try again."
      });
    }
    if (/api key|unauthenticated|permission denied|403|401/i.test(message)) {
      return res.status(502).json({
        error: "Gemini rejected the API key. Check that GEMINI_API_KEY is correct and active."
      });
    }

    return res.status(500).json({
      error: message || "Something went wrong while contacting Gemini. Please try again."
    });
  }
}
