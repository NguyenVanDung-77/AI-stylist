const express = require('express');
const router = express.Router();
const wearlogController = require('../controllers/wearlog.controller');

router.get('/', wearlogController.listWearLogs);
router.get('/stats', wearlogController.getWearLogStats);
router.post('/', wearlogController.createWearLog);
router.delete('/:id', wearlogController.deleteWearLog);

module.exports = router;
