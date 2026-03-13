const axios = require('axios');
const WorkLog = require('../models/WorkLog');
const PYTHON_AI_URL = 'http://localhost:5001/api';

// TTL Cache — entries expire after 10 minutes to prevent stale AI responses
const aiCache = new Map();
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

const cacheGet = (key) => {
  const entry = aiCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > CACHE_TTL_MS) { aiCache.delete(key); return null; }
  return entry.value;
};
const cacheSet = (key, value) => aiCache.set(key, { value, ts: Date.now() });

exports.generateSummary = async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const logs = await WorkLog.find({ user: req.user.id, dateLogged: { $gte: startOfDay } });

    if (logs.length === 0) {
      return res.status(400).json({ msg: 'No work logs found for today to summarize.' });
    }

    const logsText = logs.map(l => `${l.projectName}: ${l.taskType} - ${l.status}. Planned ${l.plannedHours}h, Actual ${l.actualHours}h.`).join(' ');

    const cacheKey = `summary_${logsText.slice(0, 150)}`;
    const cached = cacheGet(cacheKey);
    if (cached) return res.json({ summary: cached });

    const pythonRes = await axios.post(`${PYTHON_AI_URL}/summarize`, { logs_text: logsText });
    cacheSet(cacheKey, pythonRes.data.summary);
    res.json({ summary: pythonRes.data.summary });
  } catch (err) {
    console.error(err.message);
    res.json({ summary: 'AI service temporarily unavailable. Make sure Python AI is running.' });
  }
};

exports.analyzeBlocker = async (req, res) => {
  try {
    const { blockerText } = req.body;
    if (!blockerText) {
      return res.status(400).json({ msg: 'No blocker text provided.' });
    }

    const cacheKey = `blocker_${blockerText.slice(0, 100)}`;
    const cached = cacheGet(cacheKey);
    if (cached) return res.json({ resolution: cached });

    const pythonRes = await axios.post(`${PYTHON_AI_URL}/analyze-blocker`, { blocker_text: blockerText, blockerText });
    cacheSet(cacheKey, pythonRes.data.resolution);
    res.json({ resolution: pythonRes.data.resolution });
  } catch (err) {
    console.error(err.message);
    res.json({ resolution: 'AI service temporarily unavailable.' });
  }
};

exports.getWorkRisk = async (req, res) => {
  try {
    const { plannedHours, actualHours, delayDays, blockers } = req.body;
    
    const cacheKey = `workrisk_${plannedHours}_${actualHours}_${delayDays}_${blockers}`;
    const cached = cacheGet(cacheKey);
    if (cached) return res.json({ risk_analysis: cached });

    const pythonRes = await axios.post(`${PYTHON_AI_URL}/work-risk`, { plannedHours, actualHours, delayDays, blockers });
    cacheSet(cacheKey, pythonRes.data.risk_analysis);
    res.json({ risk_analysis: pythonRes.data.risk_analysis });
  } catch (err) {
    console.error(err.message);
    res.json({ risk_analysis: 'Workflow Health: Unknown\nReason: AI service temporarily unavailable' });
  }
};

exports.getManagerReport = async (req, res) => {
    try {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        sevenDaysAgo.setHours(0, 0, 0, 0);

        const logs = await WorkLog.find({ dateLogged: { $gte: sevenDaysAgo } }).populate('user', 'name');
        
        if (logs.length === 0) {
            return res.status(400).json({ msg: 'No work logs found in the last 7 days. Ask team to log work first.' });
        }

        const teamLogsText = logs.map(l => `${l.user?.name || 'Unknown'} - ${l.projectName}: ${l.taskType} - ${l.status}. Blockers: ${l.blockers || 'None'}. Planned ${l.plannedHours}h, Actual ${l.actualHours}h.`).join(' | ');

        const cacheKey = `report_${teamLogsText.slice(0, 200)}`;
        const cached = cacheGet(cacheKey);
        if (cached) return res.json({ report: cached });

        const pythonRes = await axios.post(`${PYTHON_AI_URL}/daily-report`, { team_logs: teamLogsText });
        cacheSet(cacheKey, pythonRes.data.report);
        res.json({ report: pythonRes.data.report });
    } catch (err) {
        console.error(err.message);
        res.json({ report: 'AI service temporarily unavailable. Make sure Python AI is running on port 5001.' });
    }
};

