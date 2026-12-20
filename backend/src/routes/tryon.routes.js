const express = require('express');
const router = express.Router();
const tryOnController = require('../controllers/tryon.controller');

router.get('/', tryOnController.listTryOns);
router.post('/', (req, res, next) => {
    tryOnController.tryOnUpload.single('personImage')(req, res, (error) => {
        if (error) {
            return res.status(400).json({ error: error.message });
        }
        next();
    });
}, tryOnController.createTryOn);

module.exports = router;
