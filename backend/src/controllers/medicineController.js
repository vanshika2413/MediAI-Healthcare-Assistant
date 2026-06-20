const { GoogleGenerativeAI } = require('@google/generative-ai');
const ActivityLog = require('../models/ActivityLog');

let genAI;
if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'YOUR_GEMINI_API_KEY') {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

// @desc    Get information about a specific medicine
// @route   POST /api/medicine/info
// @access  Private
const getMedicineInfo = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({ success: false, message: 'Please provide a medicine name' });
    }

    let parsedInfo;
    let usingFallback = false;

    const getMockMedicineInfo = (medName) => {
      const formattedName = medName.charAt(0).toUpperCase() + medName.slice(1).toLowerCase();
      return {
        name: formattedName,
        purpose: "Therapeutic agent classified for symptomatic management and treatment support (Simulated Summary)",
        uses: [
          `Primary indications associated with treatment regimens for ${formattedName}`,
          "Symptomatic relief of associated pain, inflammation, or metabolic dysfunction",
          "Adjuvant clinical support under registered practitioner supervision"
        ],
        sideEffects: [
          "Mild gastrointestinal discomfort or transient nausea",
          "Occasional drowsiness, lightheadedness, or dry mouth",
          "Possible hypersensitivity reaction in susceptible individuals"
        ],
        precautions: [
          "Administer with or after meals to minimize gastric lining irritation.",
          "Keep adequately hydrated throughout the duration of active dosage.",
          "Disclose current medication checklists to your physician to avoid drug-drug interactions."
        ],
        storage: "Store in a cool, dry place below 25°C. Keep out of direct sunlight and moisture. Ensure safety lid is secure.",
        warnings: [
          "Do not exceed recommended maximum daily limits.",
          "Consult with a physician if you are pregnant, planning to become pregnant, or lactating.",
          "Seek emergency care immediately if you experience hives, swelling, or difficulty breathing."
        ]
      };
    };

    if (!genAI) {
      console.warn("Google Gemini API Key is missing. Using simulated clinical database for drug lookup.");
      parsedInfo = getMockMedicineInfo(name);
      usingFallback = true;
    } else {
      try {
        // Configure model with structured JSON response
        const model = genAI.getGenerativeModel({
          model: 'gemini-1.5-flash',
          generationConfig: { responseMimeType: 'application/json' }
        });

        const prompt = `You are a clinical pharmacologist. Provide comprehensive, accurate, and patient-friendly information about the medicine "${name}" strictly as a JSON object matching the schema below.

JSON Output Schema:
{
  "name": "Correct Generic or Brand Name",
  "purpose": "A brief overview of what category this drug belongs to and its main indication",
  "uses": [
    "Indication 1",
    "Indication 2"
  ],
  "sideEffects": [
    "Common side effect 1",
    "Serious side effect to report"
  ],
  "precautions": [
    "Precaution 1 (e.g. avoid alcohol, take with food)",
    "Precaution 2"
  ],
  "storage": "Storage instructions (e.g. Keep at room temperature, keep dry)",
  "warnings": [
    "Black box warning or critical contraindication 1",
    "Critical warning 2"
  ]
}

Ensure your response is valid JSON only. Do not wrap in markdown blocks like \`\`\`json \`\`\`.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const jsonText = response.text().trim();
        
        let cleanText = jsonText;
        if (cleanText.startsWith("```")) {
          cleanText = cleanText.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
        }

        parsedInfo = JSON.parse(cleanText);
      } catch (geminiError) {
        console.error("Gemini API or PARSE ERROR in drug lookup, using simulated data:", geminiError);
        parsedInfo = getMockMedicineInfo(name);
        usingFallback = true;
      }
    }

    // Log user activity
    await ActivityLog.create({
      user: req.user.id,
      action: 'medicine_lookup'
    });

    res.json({
      success: true,
      medicine: parsedInfo,
      simulated: usingFallback
    });
  } catch (error) {
    console.error('Medicine Assistant Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getMedicineInfo
};
