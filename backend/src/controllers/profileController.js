const { GoogleGenerativeAI } = require('@google/generative-ai');
const HealthProfile = require('../models/HealthProfile');
const ActivityLog = require('../models/ActivityLog');

let genAI;
if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'YOUR_GEMINI_API_KEY') {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

// @desc    Get user health profile
// @route   GET /api/profile
// @access  Private
const getHealthProfile = async (req, res) => {
  try {
    let profile = await HealthProfile.findOne({ user: req.user.id });

    // If no profile exists, create a default baseline profile
    if (!profile) {
      profile = await HealthProfile.create({
        user: req.user.id,
        age: 30,
        gender: 'male',
        height: 170,
        weight: 70,
        activityLevel: 'sedentary',
        medicalNotes: 'No chronic illness reported.'
      });
    }

    res.json({
      success: true,
      profile
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create or update health profile
// @route   PUT /api/profile
// @access  Private
const updateHealthProfile = async (req, res) => {
  try {
    const { age, gender, height, weight, activityLevel, medicalNotes } = req.body;

    let profile = await HealthProfile.findOne({ user: req.user.id });

    if (profile) {
      // Update
      profile.age = age !== undefined ? age : profile.age;
      profile.gender = gender !== undefined ? gender : profile.gender;
      profile.height = height !== undefined ? height : profile.height;
      profile.weight = weight !== undefined ? weight : profile.weight;
      profile.activityLevel = activityLevel !== undefined ? activityLevel : profile.activityLevel;
      profile.medicalNotes = medicalNotes !== undefined ? medicalNotes : profile.medicalNotes;
      
      await profile.save();
    } else {
      // Create new
      profile = await HealthProfile.create({
        user: req.user.id,
        age,
        gender,
        height,
        weight,
        activityLevel,
        medicalNotes
      });
    }

    // Log update activity
    await ActivityLog.create({
      user: req.user.id,
      action: 'profile_update'
    });

    res.json({
      success: true,
      profile
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Generate personalized wellness plan using Gemini
// @route   GET /api/profile/advisor
// @access  Private
const getPersonalizedAdvisorPlan = async (req, res) => {
  try {
    const profile = await HealthProfile.findOne({ user: req.user.id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Please update your health profile first to generate a plan' });
    }

    let parsedPlan;
    let usingFallback = false;

    const getMockAdvisorPlan = (prof) => {
      const isSedentary = prof.activityLevel === 'sedentary';
      return {
        diet: [
          `Prioritize clean macronutrients matching your age profile (${prof.age} years).`,
          "Ensure healthy fats from avocados, nuts, and clean oils are included.",
          "Target balanced protein (e.g. 1.2g to 1.5g per kg of bodyweight) to support muscle tone."
        ],
        exercise: isSedentary
          ? [
              "Begin with 15-20 minutes of daily low-impact brisk walking.",
              "Incorporate light active stretching twice a day to reduce sedentary stiff joint markers."
            ]
          : [
              "Incorporate 30-45 minutes of moderate cardiovascular workout or aerobic drills 3-4 times a week.",
              "Incorporate progressive strength sessions prioritizing major muscle groups."
            ],
        sleep: "Aim for 7 to 8 hours of uninterrupted sleep. Establish a screens-free cooling period 45 minutes before sleep.",
        hydration: `Target daily liquid intake of approximately ${(prof.weight * 0.035).toFixed(1)} Liters, evenly spaced throughout daylight hours.`,
        lifestyle: [
          "Avoid sitting for longer than 60 consecutive minutes; incorporate posture adjustments.",
          "Practice deep breathing or structured mindfulness exercises for 5 minutes daily to moderate stress indicators."
        ]
      };
    };

    if (!genAI) {
      console.warn("Google Gemini API Key is missing. Using simulated clinical database for wellness plan.");
      parsedPlan = getMockAdvisorPlan(profile);
      usingFallback = true;
    } else {
      try {
        // Configure model with structured JSON response
        const model = genAI.getGenerativeModel({
          model: 'gemini-1.5-flash',
          generationConfig: { responseMimeType: 'application/json' }
        });

        const prompt = `You are a clinical nutritionist and athletic trainer. Generate a personalized health and wellness plan for a patient based strictly on their physical biometrics.

Patient Biometrics:
- Age: ${profile.age}
- Gender: ${profile.gender}
- Height: ${profile.height} cm
- Weight: ${profile.weight} kg
- BMI: ${profile.bmi}
- Activity Level: ${profile.activityLevel}
- Medical History/Notes: ${profile.medicalNotes || 'None'}

Return strictly a JSON object matching the schema below. Keep advice actionable, medically sound, and easy to read.

JSON Output Schema:
{
  "diet": [
    "Diet tip 1 (e.g. prioritize protein intake of 80g/day)",
    "Diet tip 2 (e.g. increase fiber intake with leafy greens)"
  ],
  "exercise": [
    "Exercise recommendation 1 (e.g. 30 minutes of Zone 2 cardio, 3x/week)",
    "Exercise recommendation 2 (e.g. bodyweight strength training focusing on core)"
  ],
  "sleep": "Sleep duration goal and primary sleep hygiene tip",
  "hydration": "Target hydration intake in liters (e.g. 2.7 Liters) and daily scheduling strategy",
  "lifestyle": [
    "Lifestyle suggestion 1 (e.g. limit blue light exposure 1 hour before bed)",
    "Lifestyle suggestion 2"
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

        parsedPlan = JSON.parse(cleanText);
      } catch (geminiError) {
        console.error("Gemini API or PARSE ERROR in advisor, using simulated plan:", geminiError);
        parsedPlan = getMockAdvisorPlan(profile);
        usingFallback = true;
      }
    }

    res.json({
      success: true,
      plan: parsedPlan,
      simulated: usingFallback
    });
  } catch (error) {
    console.error('Health Advisor Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getHealthProfile,
  updateHealthProfile,
  getPersonalizedAdvisorPlan
};
