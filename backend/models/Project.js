const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  description: {
    type: String
  },
  // Health & Effort Tracking
  healthScore: {
    type: Number,
    default: 100 // 0-100
  },
  riskMomentum: {
    type: String,
    enum: ['Improving', 'Stable', 'Declining'],
    default: 'Stable'
  },
  deadlineConfidence: {
    type: Number,
    default: 100 // 0-100%
  },
  totalPlannedHours: {
    type: Number,
    default: 0
  },
  totalActualHours: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Project', ProjectSchema);
