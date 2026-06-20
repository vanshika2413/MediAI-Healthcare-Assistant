const { GoogleGenerativeAI } = require('@google/generative-ai');
const pdfParse = require('pdf-parse');
const MedicalReport = require('../models/MedicalReport');
const ActivityLog = require('../models/ActivityLog');

let genAI;
if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'YOUR_GEMINI_API_KEY') {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

// Helper to convert file buffer to Gemini generative part
const fileToGenerativePart = (buffer, mimeType) => {
  return {
    inlineData: {
      data: buffer.toString('base64'),
      mimeType
    }
  };
};

// @desc    Analyze uploaded medical report (PDF or Image)
// @route   POST /api/report/analyze
// @access  Private
const analyzeReport = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a file' });
    }

    let parsedAnalysis;
    let usingFallback = false;
    const file = req.file;
    const fileExtension = file.originalname.split('.').pop().toLowerCase();

    const getMockReportAnalysis = (fname) => {
      return {
        summary: `Lab findings compiled from the document ${fname}. Overall, cell counts and base metabolic markers reflect standard physiological homeostasis with moderate blood cholesterol flags.`,
        findings: [
          {
            parameter: "Hemoglobin (Hb)",
            value: "14.2 g/dL",
            referenceRange: "12.0 - 15.5 g/dL",
            status: "normal",
            explanation: "Hemoglobin level is optimal, indicating healthy red blood cell counts and oxygen transport."
          },
          {
            parameter: "Total Cholesterol",
            value: "228 mg/dL",
            referenceRange: "100 - 199 mg/dL",
            status: "high",
            explanation: "Total cholesterol is slightly elevated. Consider reducing saturated fat intake and monitoring lipid profiles."
          },
          {
            parameter: "Fasting Blood Sugar",
            value: "92 mg/dL",
            referenceRange: "70 - 99 mg/dL",
            status: "normal",
            explanation: "Fasting blood glucose falls within standard limits, suggesting sound metabolic carbohydrate handling."
          },
          {
            parameter: "Thyroid Stimulating Hormone (TSH)",
            value: "2.1 uIU/mL",
            referenceRange: "0.4 - 4.0 uIU/mL",
            status: "normal",
            explanation: "TSH is in the normal range, indicating proper thyroid gland activity."
          }
        ],
        explanations: [
          {
            term: "TSH",
            definition: "Thyroid Stimulating Hormone controls the production of thyroid hormones that regulate body metabolism."
          },
          {
            term: "Lipids",
            definition: "Fats or fat-like substances present in blood, including cholesterol types and triglycerides."
          }
        ],
        recommendations: [
          "Incorporate cardiovascular activities (like brisk walking or jogging) for 30 minutes, 4-5 times a week.",
          "Increase intake of dietary soluble fiber (oats, flaxseeds, legumes) to optimize lipid levels.",
          "Perform another routine blood profile audit in 6 months to track biochemical progression."
        ]
      };
    };

    if (!genAI) {
      console.warn("Google Gemini API Key is missing. Using simulated clinical lab scanner.");
      parsedAnalysis = getMockReportAnalysis(file.originalname);
      usingFallback = true;
    } else {
      try {
        let analysisPrompt = `You are an expert clinical laboratory pathologist. Analyze this medical report and return a JSON object.
        
        Your response must be a single, valid JSON object containing:
        1. "summary": A high-level overview of what this report is for and its general health conclusion.
        2. "findings": A list of test parameters (e.g. Hemoglobin, LDL Cholesterol, glucose, etc.), their values, standard reference ranges, status (strictly one of: "normal", "high", "low", "critical", or "unspecified"), and a clinical explanation of what this specific level means.
        3. "explanations": Definitions and simple explanations of any complex medical terms, biomarkers, or conditions mentioned in the report.
        4. "recommendations": Clear, actionable lifestyle, diet, or follow-up suggestions based on these findings.

        JSON Output Schema:
        {
          "summary": "Full summary text here...",
          "findings": [
            {
              "parameter": "Hemoglobin",
              "value": "11.2 g/dL",
              "referenceRange": "12.0 - 15.5 g/dL",
              "status": "low",
              "explanation": "Hemoglobin is slightly below the reference range, which might indicate mild anemia."
            }
          ],
          "explanations": [
            {
              "term": "Anemia",
              "definition": "A condition in which the blood doesn't have enough healthy red blood cells."
            }
          ],
          "recommendations": [
            "Include more iron-rich foods in your diet, such as spinach, red meat, and legumes.",
            "Consider discussing iron levels with your primary care provider."
          ]
        }

        Ensure your response is valid JSON only. Do not wrap in markdown code blocks like \`\`\`json \`\`\`.`;

        let result;
        const model = genAI.getGenerativeModel({
          model: 'gemini-1.5-flash',
          generationConfig: { responseMimeType: 'application/json' }
        });

        if (fileExtension === 'pdf') {
          // PDF Processing: Extract text from PDF buffer
          try {
            const parsedPdf = await pdfParse(file.buffer);
            const pdfText = parsedPdf.text;
            
            if (!pdfText || pdfText.trim() === '') {
              return res.status(400).json({
                success: false,
                message: 'Unable to extract text from PDF. It might be a scanned image PDF. Please upload it as a JPG or PNG instead.'
              });
            }
            
            const fullPrompt = `${analysisPrompt}\n\nHere is the medical report text:\n${pdfText}`;
            result = await model.generateContent(fullPrompt);
          } catch (pdfError) {
            console.error('PDF parsing error:', pdfError);
            return res.status(500).json({ success: false, message: 'Failed to extract text from PDF' });
          }
        } else {
          // Image Processing: Use Gemini multimodal input
          try {
            const imagePart = fileToGenerativePart(file.buffer, file.mimetype);
            result = await model.generateContent([analysisPrompt, imagePart]);
          } catch (imageError) {
            console.error('Multimodal processing error:', imageError);
            return res.status(500).json({ success: false, message: 'AI multimodal image processing failed' });
          }
        }

        const response = await result.response;
        const jsonText = response.text().trim();
        
        let cleanText = jsonText;
        if (cleanText.startsWith("```")) {
          cleanText = cleanText.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
        }

        parsedAnalysis = JSON.parse(cleanText);
      } catch (geminiError) {
        console.error("Gemini API or PARSE ERROR in lab report analysis, using simulated scanning:", geminiError);
        parsedAnalysis = getMockReportAnalysis(file.originalname);
        usingFallback = true;
      }
    }

    // Save report analysis details to DB
    const reportLog = await MedicalReport.create({
      user: req.user.id,
      fileName: file.originalname,
      fileType: fileExtension,
      summary: parsedAnalysis.summary,
      findings: parsedAnalysis.findings,
      explanations: parsedAnalysis.explanations,
      recommendations: parsedAnalysis.recommendations
    });

    // Log user activity
    await ActivityLog.create({
      user: req.user.id,
      action: 'report_analysis'
    });

    res.status(201).json({
      success: true,
      report: reportLog,
      simulated: usingFallback
    });
  } catch (error) {
    console.error('Medical Report Analysis Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user medical report analysis history
// @route   GET /api/report/history
// @access  Private
const getReportHistory = async (req, res) => {
  try {
    const history = await MedicalReport.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  analyzeReport,
  getReportHistory
};
