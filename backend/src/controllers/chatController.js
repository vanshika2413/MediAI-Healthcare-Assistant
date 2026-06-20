const { GoogleGenerativeAI } = require("@google/generative-ai");
const ChatHistory = require("../models/ChatHistory");
const ActivityLog = require("../models/ActivityLog");

// ==============================
// INIT GEMINI
// ==============================
let genAI = null;

if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "YOUR_GEMINI_API_KEY") {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

// ==============================
// SYSTEM PROMPT
// ==============================
const SYSTEM_INSTRUCTION = `
You are MediAI, an advanced healthcare assistant.

RULES:
1. Do NOT diagnose or prescribe.
2. Always suggest consulting a doctor.
3. In emergencies, ask user to contact emergency services.
4. Keep responses simple, structured, and safe.
`;

// ==============================
// GET SESSIONS
// ==============================
const getSessions = async (req, res) => {
  try {
    const sessions = await ChatHistory.find({ user: req.user.id })
      .select("title createdAt")
      .sort({ createdAt: -1 });

    res.json({ success: true, sessions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==============================
// GET SESSION MESSAGES
// ==============================
const getSessionMessages = async (req, res) => {
  try {
    const session = await ChatHistory.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!session) {
      return res
        .status(404)
        .json({ success: false, message: "Chat session not found" });
    }

    res.json({ success: true, session });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==============================
// CREATE SESSION
// ==============================
const startNewSession = async (req, res) => {
  try {
    const session = await ChatHistory.create({
      user: req.user.id,
      title: "New Consultation",
      messages: [],
    });

    res.status(201).json({ success: true, session });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==============================
// SEND MESSAGE TO AI
// ==============================
const sendMessageToAI = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || message.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    const session = await ChatHistory.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Chat session not found",
      });
    }

    // Save user message
    session.messages.push({
      sender: "user",
      content: message,
      timestamp: new Date(),
    });

    // ==============================
    // IF GEMINI NOT CONFIGURED
    // ==============================
    if (!genAI) {
      const fallback =
        "⚠️ AI is not configured. Please add GEMINI_API_KEY in backend .env file.";

      session.messages.push({
        sender: "ai",
        content: fallback,
        timestamp: new Date(),
      });

      await session.save();
      return res.json({ success: true, session });
    }

    // ==============================
    // SAFE MODEL SELECTION (FIX)
    // ==============================
    let model;
    try {
      model = genAI.getGenerativeModel({
        model: "gemini-1.5-flash", // ✅ safest working option
        systemInstruction: SYSTEM_INSTRUCTION,
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: "Gemini model initialization failed",
      });
    }

    // ==============================
    // FORMAT CHAT HISTORY
    // ==============================
    const historyMessages = session.messages.slice(-10);

    const contents = historyMessages.map((msg) => ({
      role: msg.sender === "user" ? "user" : "model",
      parts: [{ text: msg.content }],
    }));

    // ==============================
    // CALL GEMINI WITH SAFE TRY-CATCH
    // ==============================
    let aiText = "AI response failed.";

    try {
      const result = await model.generateContent({ contents });
      const response = await result.response;
      aiText = response.text();
    } catch (apiError) {
      console.error("Gemini API Error:", apiError);

      aiText =
        "⚠️ AI service temporarily unavailable. Please try again later.";
    }

    // ==============================
    // SAVE AI RESPONSE
    // ==============================
    session.messages.push({
      sender: "ai",
      content: aiText,
      timestamp: new Date(),
    });

    // Auto title update
    if (session.title === "New Consultation") {
      session.title =
        message.length > 30 ? message.substring(0, 30) + "..." : message;
    }

    await session.save();

    await ActivityLog.create({
      user: req.user.id,
      action: "chat",
    });

    res.json({ success: true, session });
  } catch (error) {
    console.error("Controller Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==============================
// DELETE SESSION
// ==============================
const deleteSession = async (req, res) => {
  try {
    const session = await ChatHistory.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Chat session not found",
      });
    }

    res.json({
      success: true,
      message: "Chat session deleted",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getSessions,
  getSessionMessages,
  startNewSession,
  sendMessageToAI,
  deleteSession,
};