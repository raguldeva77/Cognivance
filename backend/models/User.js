const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['Employee', 'Manager', 'Project Lead', 'Unit Head', 'Marketing'],
    default: 'Employee'
  },
  // Work Pattern DNA (Employee Analytics Profile)
  averageTaskTime: {
    type: Number,
    default: 0
  },
  peakProductivityDays: {
    type: [String],
    default: []
  },
  // Team Stability Index tracker
  teamStabilityIndex: {
    type: Number,
    default: 100
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', UserSchema);
