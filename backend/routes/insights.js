const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const insightController = require('../controllers/insightController');

router.get('/dashboard', auth, insightController.getDashboardInsights);

module.exports = router;
