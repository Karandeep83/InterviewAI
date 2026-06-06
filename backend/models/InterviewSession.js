const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  category: { type: String, default: 'general' },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  userAnswer: { type: String, default: '' },
  aiFeedback: { type: String, default: '' },
  score: { type: Number, min: 0, max: 10, default: 0 },
  timeSpent: { type: Number, default: 0 }, // in seconds
  answered: { type: Boolean, default: false },
  keywords: [String],
  idealAnswer: { type: String, default: '' }
});

const interviewSessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  jobRole: {
    type: String,
    required: true,
    trim: true
  },
  techStack: [{
    type: String,
    trim: true
  }],
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard', 'mixed'],
    default: 'mixed'
  },
  sessionType: {
    type: String,
    enum: ['technical', 'behavioral', 'system-design', 'mixed'],
    default: 'mixed'
  },
  questions: [questionSchema],
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed', 'abandoned'],
    default: 'pending'
  },
  overallScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  totalTime: {
    type: Number,
    default: 0 // in seconds
  },
  aiFeedbackSummary: {
    type: String,
    default: ''
  },
  strengths: [String],
  improvements: [String],
  startedAt: Date,
  completedAt: Date,
}, {
  timestamps: true
});

// Calculate overall score before saving
interviewSessionSchema.pre('save', function(next) {
  if (this.questions && this.questions.length > 0) {
    const answeredQuestions = this.questions.filter(q => q.answered);
    if (answeredQuestions.length > 0) {
      const totalScore = answeredQuestions.reduce((acc, q) => acc + q.score, 0);
      this.overallScore = Math.round((totalScore / (answeredQuestions.length * 10)) * 100);
    }
  }
  next();
});

module.exports = mongoose.model('InterviewSession', interviewSessionSchema);
