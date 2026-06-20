const mongoose = require('mongoose');

const FindingSchema = new mongoose.Schema({
  parameter: { type: String, required: true },
  value: { type: String, required: true },
  referenceRange: { type: String, default: 'N/A' },
  status: { type: String, enum: ['normal', 'high', 'low', 'critical', 'unspecified'], default: 'unspecified' },
  explanation: { type: String, required: true }
});

const ExplanationSchema = new mongoose.Schema({
  term: { type: String, required: true },
  definition: { type: String, required: true }
});

const MedicalReportSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    required: true
  },
  summary: {
    type: String,
    required: true
  },
  findings: [FindingSchema],
  explanations: [ExplanationSchema],
  recommendations: [String],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('MedicalReport', MedicalReportSchema);
