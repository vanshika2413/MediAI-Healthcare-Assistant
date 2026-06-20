const mongoose = require('mongoose');

const HealthProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  age: {
    type: Number,
    required: [true, 'Please add age']
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
    required: [true, 'Please select gender']
  },
  height: {
    type: Number,
    required: [true, 'Please add height in cm']
  },
  weight: {
    type: Number,
    required: [true, 'Please add weight in kg']
  },
  activityLevel: {
    type: String,
    enum: ['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extra_active'],
    default: 'sedentary'
  },
  bmi: {
    type: Number
  },
  healthScore: {
    type: Number,
    default: 75,
    min: 0,
    max: 100
  },
  medicalNotes: {
    type: String,
    default: ''
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Calculate BMI before saving
HealthProfileSchema.pre('save', function (next) {
  if (this.height && this.weight) {
    const heightInMeters = this.height / 100;
    this.bmi = parseFloat((this.weight / (heightInMeters * heightInMeters)).toFixed(1));
    
    // Auto-calculate an approximate baseline health score based on BMI and Activity
    let score = 80;
    if (this.bmi < 18.5) score -= 10;
    else if (this.bmi > 25 && this.bmi <= 29.9) score -= 5;
    else if (this.bmi >= 30) score -= 15;
    
    if (this.activityLevel === 'sedentary') score -= 5;
    else if (this.activityLevel === 'moderately_active') score += 5;
    else if (this.activityLevel === 'very_active' || this.activityLevel === 'extra_active') score += 10;
    
    this.healthScore = Math.min(Math.max(score, 10), 100);
  }
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('HealthProfile', HealthProfileSchema);
