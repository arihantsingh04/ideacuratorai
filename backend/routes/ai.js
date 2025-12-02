const router = require('express').Router();
const { GoogleGenerativeAI } = require("@google/generative-ai");
const dotenv = require('dotenv');

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey || "missing_key");

// Helper: Try to generate content with fallback models
async function generateWithFallback(prompt) {
  const modelsToTry = ["gemini-flash-latest"];
  let lastError = null;

  for (const modelName of modelsToTry) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (err) {
      console.warn(`⚠️ Failed with ${modelName}: ${err.message}`);
      lastError = err;
    }
  }
  throw lastError;
}

// Helper to safely extract JSON
const cleanAndParseJSON = (text) => {
  if (!text) throw new Error("AI returned empty response.");
  try {
    return JSON.parse(text);
  } catch (e) {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end !== -1) {
      const jsonStr = text.substring(start, end + 1);
      return JSON.parse(jsonStr);
    }
    // Try array parsing if object parsing fails (for tags)
    const startArr = text.indexOf('[');
    const endArr = text.lastIndexOf(']');
    if (startArr !== -1 && endArr !== -1) {
      const jsonStr = text.substring(startArr, endArr + 1);
      return JSON.parse(jsonStr);
    }
    throw new Error("Could not extract valid JSON from AI response");
  }
};

// 1. Generate New Idea
router.get('/generate', async (req, res) => {
  try {
    const prompt = `Generate a unique, modern startup idea. 
    Return ONLY a JSON object: { "title": "...", "description": "...", "category": "...", "tags": "tag1, tag2" }`;
    const text = await generateWithFallback(prompt);
    res.json(cleanAndParseJSON(text));
  } catch (err) {
    res.status(500).json({ message: "AI Generation Failed", error: err.message });
  }
});

// 2. Rewrite Existing Idea
router.post('/rewrite', async (req, res) => {
  try {
    const { title, description } = req.body;
    const prompt = `Rewrite this description to be professional and clear. Keep HTML formatting if present.
    Original: ${description}
    Return ONLY a JSON object: { "title": "${title}", "description": "..." }`;
    const text = await generateWithFallback(prompt);
    res.json(cleanAndParseJSON(text));
  } catch (err) {
    res.status(500).json({ message: "AI Rewrite Failed", error: err.message });
  }
});

// 3. Auto-Tagging (NEW)
router.post('/suggest-tags', async (req, res) => {
  try {
    const { description } = req.body;
    if (!description) return res.status(400).json({ message: "Description required" });

    const prompt = `Analyze the following startup idea description and suggest 3-5 relevant, short, one-word tags (e.g., "SaaS", "EdTech", "AI").
    Description: ${description.substring(0, 1000)}
    Return ONLY a JSON array of strings. Example: ["Tech", "Mobile", "Social"]`;

    const text = await generateWithFallback(prompt);
    const tags = cleanAndParseJSON(text);
    
    // Ensure we send back a comma-separated string if the frontend expects it, or just the array
    // Let's send the array, frontend can join it.
    res.json({ tags });
  } catch (err) {
    res.status(500).json({ message: "AI Tagging Failed", error: err.message });
  }
});

module.exports = router;