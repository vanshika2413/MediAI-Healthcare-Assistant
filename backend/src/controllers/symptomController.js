const { GoogleGenerativeAI } = require("@google/generative-ai");
const SymptomAnalysis = require("../models/SymptomAnalysis");
const ActivityLog = require("../models/ActivityLog");

// ===============================
// GEMINI INIT
// ===============================
let genAI;

if (
  process.env.GEMINI_API_KEY &&
  process.env.GEMINI_API_KEY !== "YOUR_GEMINI_API_KEY"
) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

// ===============================
// SYMPTOM ANALYSIS
// ===============================
const analyzeSymptoms = async (req, res) => {
  try {
    console.log("BODY RECEIVED:", req.body);
    console.log("GEMINI API KEY:", process.env.GEMINI_API_KEY);

    if (!req.body) {
      return res.status(400).json({
        success: false,
        message: "No request body received"
      });
    }

    const { age, gender, symptoms, duration, notes } = req.body;

    if (!age || !gender || !symptoms || !duration) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields"
      });
    }

    if (!genAI) {
      return res.status(500).json({
        success: false,
        message: "Gemini API key missing"
      });
    }

    // ===============================
    // MODEL (FINAL FIXED)
    // ===============================
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash-latest",
      generationConfig: {
        responseMimeType: "application/json"
      }
    });

    // ===============================
    // PROMPT
    // ===============================
    const prompt = `
Return ONLY valid JSON.

Patient:
Age: ${age}
Gender: ${gender}
Symptoms: ${symptoms}
Duration: ${duration}
Notes: ${notes || "None"}

Schema:
{
  "possibleConditions": [
    {
      "condition": "string",
      "probability": "High | Moderate | Low",
      "explanation": "string"
    }
  ],
  "riskLevel": "low | medium | high",
  "recommendations": ["string"],
  "isEmergency": false
}
`;

    // ===============================
    // GEMINI CALL
    // ===============================
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    console.log("GEMINI RAW OUTPUT:", text);

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (err) {
      console.error("JSON PARSE ERROR:", text);

      return res.status(500).json({
        success: false,
        message: "AI returned invalid JSON format"
      });
    }

    // ===============================
    // SAVE TO DB
    // ===============================
    const analysis = await SymptomAnalysis.create({
      user: req.user?.id || null,
      age,
      gender,
      symptoms,
      duration,
      notes: notes || "",
      possibleConditions: parsed.possibleConditions,
      riskLevel: parsed.riskLevel,
      recommendations: parsed.recommendations,
      isEmergency: parsed.isEmergency
    });

    if (req.user?.id) {
      await ActivityLog.create({
        user: req.user.id,
        action: "symptom_check"
      });
    }

    return res.status(201).json({
      success: true,
      analysis
    });

  } catch (error) {
    console.error("SYMPTOM ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ===============================
// HISTORY API
// ===============================
const getSymptomHistory = async (req, res) => {
  try {
    const history = await SymptomAnalysis.find({
      user: req.user?.id || null
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      history
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  analyzeSymptoms,
  getSymptomHistory
};