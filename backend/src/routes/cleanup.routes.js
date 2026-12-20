const express = require('express');
const router = express.Router();
const cleanupController = require('../controllers/cleanup.controller');

router.get('/', cleanupController.getCleanup);
router.post('/ai-scan', cleanupController.scanWithAi);
router.delete('/items/bulk', cleanupController.deleteItemsBulk);

module.exports = router;
