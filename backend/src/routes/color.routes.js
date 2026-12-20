const express = require('express');
const router = express.Router();
const colorController = require('../controllers/color.controller');

router.post('/harmony', colorController.scoreHarmony);

module.exports = router;
