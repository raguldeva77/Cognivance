const axios = require('axios');
const WorkLog = require('../models/WorkLog');
const PYTHON_AI_URL = 'http://localhost:5001/api';

exports.generateSummary = async (req, res) => {
  try {
    // Fetch today's logs for the user
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const logs = await WorkLog.find({ user: req.user.id, dateLogged: { $gte: startOfDay } });

    if (logs.length === 0) {
      return res.status(400).json({ msg: 'No work logs found for today to summarize.' });
    }

    const logsText = logs.map(l => `${l.projectName}: ${l.taskType} - ${l.status}. Planned ${l.plannedHours}h, Actual ${l.actualHours}h.`).join(' ');

    // Send to local Python LLM
    const pythonRes = await axios.post(`${PYTHON_AI_URL}/summarize`, { logs_text: logsText });

    res.json({ summary: pythonRes.data.summary });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('AI Service Error');
  }
};

exports.analyzeBlocker = async (req, res) => {
  try {
    const { blockerText } = req.body;
    if (!blockerText) {
      return res.status(400).json({ msg: 'No blocker text provided.' });
    }

    const pythonRes = await axios.post(`${PYTHON_AI_URL}/analyze-blocker`, { blocker_text: blockerText });
    res.json({ resolution: pythonRes.data.resolution });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('AI Service Error');
  }
};
