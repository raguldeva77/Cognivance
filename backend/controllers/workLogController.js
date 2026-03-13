const WorkLog = require('../models/WorkLog');

// @route   POST api/worklogs
// @desc    Create a work log and process variance
// @access  Private
exports.createWorkLog = async (req, res) => {
  const { projectName, taskType, plannedHours, actualHours, status, blockers } = req.body;

  try {
    // Processing Engine Logic: Variance & Accuracy
    let variancePercent = 0;
    if (plannedHours > 0) {
      variancePercent = ((actualHours - plannedHours) / plannedHours) * 100;
    }

    // Effort Accuracy calculation (100 - absolute variance, min 0)
    let effortAccuracy = Math.max(0, 100 - Math.abs(variancePercent));

    // Delay flag & Rework simulation
    let delayFlags = actualHours > (plannedHours * 1.5) ? 1 : 0;
    
    // Check for rework (same project and task type already logged recently)
    const existingLogs = await WorkLog.find({ user: req.user.id, projectName, taskType }).sort({ dateLogged: -1 }).limit(1);
    let reworkCount = 0;
    if (existingLogs.length > 0 && status === 'Completed') {
      reworkCount = existingLogs[0].reworkCount + 1;
    }

    const newLog = new WorkLog({
      user: req.user.id,
      projectName,
      taskType,
      plannedHours,
      actualHours,
      status,
      blockers,
      variancePercent: parseFloat(variancePercent.toFixed(2)),
      effortAccuracy: parseFloat(effortAccuracy.toFixed(2)),
      delayFlags,
      reworkCount
    });

    const workLog = await newLog.save();

    // Update Work Pattern DNA (Average Task Time)
    const User = require('../models/User');
    const allUserLogs = await WorkLog.find({ user: req.user.id });
    const totalTime = allUserLogs.reduce((acc, log) => acc + log.actualHours, 0);
    const avgTime = allUserLogs.length > 0 ? (totalTime / allUserLogs.length) : 0;
    await User.findByIdAndUpdate(req.user.id, { averageTaskTime: parseFloat(avgTime.toFixed(2)) });
    res.json(workLog);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @route   GET api/worklogs/me
// @desc    Get current user's work logs
// @access  Private
exports.getMyWorkLogs = async (req, res) => {
  try {
    const logs = await WorkLog.find({ user: req.user.id }).sort({ dateLogged: -1 });
    res.json(logs);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @route   GET api/worklogs
// @desc    Get all work logs (for Managers / Leaders)
// @access  Private (Role based check happens in route)
exports.getAllWorkLogs = async (req, res) => {
  try {
    const logs = await WorkLog.find().populate('user', ['name', 'role']).sort({ dateLogged: -1 });
    res.json(logs);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
