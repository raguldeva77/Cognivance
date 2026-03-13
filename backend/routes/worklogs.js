const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const workLogController = require('../controllers/workLogController');

router.post('/', auth, workLogController.createWorkLog);
router.get('/me', auth, workLogController.getMyWorkLogs);
router.get('/', auth, workLogController.getAllWorkLogs);

module.exports = router;
