const express = require('express');
const packingController = require('../controllers/packing.controller');

const router = express.Router();

router.post('/generate', packingController.generatePackingList);

module.exports = router;
