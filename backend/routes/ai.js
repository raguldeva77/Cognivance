const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const auth = require('../middleware/auth');

router.post('/summarize', auth, aiController.generateSummary);
router.post('/analyze-blocker', auth, aiController.analyzeBlocker);
router.post('/work-risk', auth, aiController.getWorkRisk);
router.post('/daily-report', auth, aiController.getManagerReport);

module.exports = router;
