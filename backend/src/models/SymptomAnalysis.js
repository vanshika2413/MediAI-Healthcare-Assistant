const mongoose = require('mongoose');

const PossibleConditionSchema = new mongoose.Schema({
  condition: {
    type: String,
    required: true
  },
  probability: {
    type: String, // e.g. "High", "Moderate", "Low" or a percentage
    required: true
  },
  explanation: {
    type: String,
    required: true
  }
});

const SymptomAnalysisSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  age: {
    type: Number,
    required: true
  },
  gender: {
    type: String,
    required: true
  },
  symptoms: {
    type: String,
    required: true
  },
  duration: {
    type: String,
    required: true
  },
  notes: {
    type: String,
    default: ''
  },
  possibleConditions: [PossibleConditionSchema],
  riskLevel: {
    type: String,
    enum: ['low', 'medium', 'high'],
    required: true
  },
  recommendations: [String],
  isEmergency: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('SymptomAnalysis', SymptomAnalysisSchema);
