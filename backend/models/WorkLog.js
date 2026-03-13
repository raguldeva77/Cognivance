const mongoose = require('mongoose');

const WorkLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  projectName: {
    type: String,
    required: true
  },
  taskType: {
    type: String,
    required: true
  },
  plannedHours: {
    type: Number,
    required: true
  },
  actualHours: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['Not Started', 'In Progress', 'Completed', 'Blocked'],
    default: 'Completed'
  },
  blockers: {
    type: String,
    default: ''
  },
  variancePercent: {
    type: Number,
    default: 0
  },
  effortAccuracy: {
    type: Number,
    default: 100
  },
  reworkCount: {
    type: Number,
    default: 0
  },
  delayFlags: {
    type: Number,
    default: 0
  },
  dateLogged: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('WorkLog', WorkLogSchema);
