const router = require('express').Router();
const { GoogleGenerativeAI } = require("@google/generative-ai");
const dotenv = require('dotenv');

dotenv.config();

// --- CRITICAL CHECK ---
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("❌ FATAL ERROR: GEMINI_API_KEY is missing in backend/.env");
} else {
  console.log(`✅ AI Service Initialized (Key length: ${apiKey.length})`);
}

const genAI = new GoogleGenerativeAI(apiKey || "missing_key");

// Helper: Try to generate content with fallback models
async function generateWithFallback(prompt) {
  // List of models to try in order of preference
  const modelsToTry = ["gemini-flash-latest"];
  
  let lastError = null;

  for (const modelName of modelsToTry) {
    try {
      console.log(`🤖 Attempting to generate with model: ${modelName}`);
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (err) {
      console.warn(`⚠️ Failed with ${modelName}: ${err.message}`);
      lastError = err;
      // Continue to next model
    }
  }
  throw lastError; // If all failed, throw the last error
}

// Helper to safely extract JSON from AI response
const cleanAndParseJSON = (text) => {
  if (!text) throw new Error("AI returned empty response (likely blocked by safety filters).");
  try {
    return JSON.parse(text);
  } catch (e) {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end !== -1) {
      const jsonStr = text.substring(start, end + 1);
      return JSON.parse(jsonStr);
    }
    throw new Error("Could not extract valid JSON from AI response: " + text.substring(0, 50));
  }
};

// 1. Generate a New Idea (Curate)
router.get('/generate', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY is not set in backend environment variables.");
    }

    const prompt = `Generate a unique, modern, and practical startup idea or feature request for a tech community. 
    Use simple, clear words. Do not use jargon or extraordinary terms.
    Return ONLY a JSON object with this format (no markdown, no backticks):
    {
      "title": "Short catchy title",
      "description": "2-3 sentences explaining the value proposition clearly in simple words.",
      "category": "Tech",
      "tags": "comma, separated, tags"
    }`;

    // Use the fallback logic
    const text = await generateWithFallback(prompt);
    
    console.log("AI Raw Output (Generate):", text); 
    
    const data = cleanAndParseJSON(text);
    res.json(data);
  } catch (err) {
    console.error("❌ AI Generate Fatal Error:", err);
    res.status(500).json({ 
        message: "AI Generation Failed", 
        error: err.message, 
        hint: "Check backend console logs for exact error." 
    });
  }
});

// 2. Rewrite Existing Idea
router.post('/rewrite', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY is not set in backend environment variables.");
    }

    const { title, description } = req.body;
    
    const prompt = `Rewrite the description below to be professional and clear using simple words.
    Do NOT change the content, meaning, or context of the description. Just improve the clarity.
    Keep the title exactly as provided.
    
    Original Title: ${title}
    Original Description: ${description}
    
    Return ONLY a JSON object with this format (no markdown):
    {
      "title": "The exact original title provided above",
      "description": "The rewritten description in simple professional words (HTML formatted is okay)"
    }`;

    const text = await generateWithFallback(prompt);

    console.log("AI Raw Output (Rewrite):", text);

    const data = cleanAndParseJSON(text);
    res.json(data);
  } catch (err) {
    console.error("❌ AI Rewrite Fatal Error:", err);
    res.status(500).json({ 
        message: "AI Rewrite Failed", 
        error: err.message, 
        hint: "Check backend console logs for exact error."
    });
  }
});

module.exports = router;