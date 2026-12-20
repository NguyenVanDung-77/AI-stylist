const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profile.controller');

router.get('/', profileController.getProfile);
router.put('/style', profileController.updateStyleProfile);
router.put('/body', profileController.updateBodyProfile);

module.exports = router;
