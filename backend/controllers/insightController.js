const WorkLog = require('../models/WorkLog');
const User = require('../models/User');

// @route   GET api/insights/dashboard
// @desc    Get dashboard analytics & AI Risk Prediction
// @access  Private
exports.getDashboardInsights = async (req, res) => {
  try {
    const role = req.user.role;
    let query = {};

    // If Employee, only see their own stats. Otherwise, managers see team or project specific stats.
    if (role === 'Employee') {
      query = { user: req.user.id };
    }

    const logs = await WorkLog.find(query).populate('user', ['name', 'role']).sort({ dateLogged: -1 });

    // Aggregate Analytics
    let totalPlanned = 0;
    let totalActual = 0;
    let blockedCount = 0;
    let activeProjects = new Set();
    
    logs.forEach(log => {
      totalPlanned += log.plannedHours;
      totalActual += log.actualHours;
      activeProjects.add(log.projectName);
      if (log.status === 'Blocked' || log.blockers.length > 0) {
        blockedCount++;
      }
    });

    const averageVariance = totalPlanned > 0 ? ((totalActual - totalPlanned) / totalPlanned) * 100 : 0;
    const overallAccuracy = Math.max(0, 100 - Math.abs(averageVariance));

    // Smart Process Prediction AI Engine
    let riskLevel = 'Healthy';
    let riskReasons = [];
    
    let totalDelayFlags = 0;
    logs.forEach(l => totalDelayFlags += (l.delayFlags || 0));
    const blockerRatio = logs.length > 0 ? blockedCount / logs.length : 0;

    try {
      const axios = require('axios');
      const PYTHON_AI_URL = 'http://127.0.0.1:5001/api';
      const pythonRes = await axios.post(`${PYTHON_AI_URL}/work-risk`, { 
          plannedHours: totalPlanned, 
          actualHours: totalActual, 
          delayDays: totalDelayFlags, 
          blockers: `${blockedCount} tasks blocked` 
      }, { timeout: 8000 });
      
      const riskAnalysis = pythonRes.data.risk_analysis || "";
      let levelText = riskAnalysis.split(/Reason:/i)[0] || "";
      let reasonText = riskAnalysis.split(/Reason:/i)[1] || "";
      
      if (levelText.toLowerCase().includes("high risk")) riskLevel = "High Risk";
      else if (levelText.toLowerCase().includes("moderate risk")) riskLevel = "Moderate Risk";
      else if (levelText.toLowerCase().includes("healthy")) riskLevel = "Healthy";
      
      if (reasonText.trim()) {
         riskReasons.push(reasonText.trim());
      } else if (levelText.trim() && levelText.trim() !== riskLevel) {
         riskReasons.push(levelText.replace(/Workflow Health:/i, '').trim());
      } else {
         riskReasons.push(`AI Analysis evaluated workflow as ${riskLevel}.`);
      }
    } catch(err) {
      console.log('AI Risk Prediction failed, falling back to rules:', err.message);
      // Rule 1: High variance
      if (averageVariance > 30) {
        riskLevel = 'High Risk';
        riskReasons.push('Effort variance consistently exceeds 30% thresholds.');
      } else if (averageVariance > 15) {
        riskLevel = riskLevel === 'High Risk' ? 'High Risk' : 'Moderate Risk';
        riskReasons.push('Effort variance is showing moderate deviation (>15%).');
      }

      // Rule 2: Blocker frequency & Delay flags
      if (blockerRatio > 0.3 || totalDelayFlags > 3) {
        riskLevel = 'High Risk';
        riskReasons.push('High frequency of blocked tasks or silent delays detected.');
      } else if (blockerRatio > 0.1 || totalDelayFlags > 0) {
        riskLevel = riskLevel === 'High Risk' ? 'High Risk' : 'Moderate Risk';
        riskReasons.push('Some tasks are experiencing blockers or delays.');
      }

      // Rule 3: Extreme delay (actual > 2x planned on recent tasks)
      const recentDelays = logs.slice(0, 5).filter(l => l.actualHours > (l.plannedHours * 2));
      if (recentDelays.length >= 2) {
        riskLevel = 'High Risk';
        riskReasons.push('Recent tasks are taking twice as long as planned.');
      }
    }

    // Calculate Project Health Score (0-100)
    let healthScore = 100;
    healthScore -= Math.min(50, Math.abs(averageVariance)); // Max penalty 50 for variance
    healthScore -= (blockerRatio * 50); // Max penalty 50 for blockers

    // Calculate Micro-Efficiency Score
    // Formula: Base 50 + (Overall Accuracy / 2) - (rework average penalty)
    let totalRework = 0;
    logs.forEach(l => totalRework += (l.reworkCount || 0));
    let microEfficiencyScore = 50 + (overallAccuracy / 2) - (totalRework * 5);
    microEfficiencyScore = Math.max(0, Math.min(100, microEfficiencyScore));

    // Get User profile for DNA
    const userProfile = await User.findById(req.user.id);

    // Calculate Resource Utilization
    const availableWorkHours = logs.length > 0 ? (logs.length * 8) : 8; // Assumes 8 hours a day per log
    const utilizationPercent = (totalActual / availableWorkHours) * 100;
    
    let hiringSignal = 'Optimal';
    if (utilizationPercent < 60) hiringSignal = 'Underutilized';
    else if (utilizationPercent > 90) hiringSignal = 'Overloaded';

    res.json({
      role,
      stats: {
        totalLogs: logs.length,
        totalPlanned,
        totalActual,
        averageVariance: parseFloat(averageVariance.toFixed(2)),
        overallAccuracy: parseFloat(overallAccuracy.toFixed(2)),
        activeProjects: activeProjects.size
      },
      workPatternDNA: {
        averageTaskTime: userProfile.averageTaskTime,
        peakProductivityDays: userProfile.peakProductivityDays,
        teamStabilityIndex: userProfile.teamStabilityIndex
      },
      microEfficiencyScore: parseFloat(microEfficiencyScore.toFixed(0)),
      capacityForecast: {
        nextTwoWeeksUtilization: Math.min(100, utilizationPercent).toFixed(0) + '%',
        hiringSignal: hiringSignal
      },
      workloadBalance: {
        status: (totalPlanned > 40 && totalActual > 50) ? 'Overloaded' : 'Balanced',
        recommendation: (totalPlanned > 40 && totalActual > 50) ? 'Suggest redistributing some tasks to underutilized team members.' : 'Load is evenly distributed.'
      },
      projectHealth: {
        deadlineConfidence: Math.max(0, 100 - (totalDelayFlags * 10)) + '%',
        riskMomentum: averageVariance > 10 ? 'Declining' : 'Improving'
      },
      aiPrediction: {
        healthScore: Math.max(0, parseFloat(healthScore.toFixed(0))),
        riskLevel,
        riskReasons: riskReasons.length > 0 ? riskReasons : ['Workflow is steady and healthy.']
      },
      recentLogs: logs.slice(0, 10) // Send recent 10 logs for UI display
    });

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
