const express = require('express');
const router = express.Router();
const { analyzeUpload, upload, analyzeUploadImage, uploadImages } = require('../controllers/upload.controller');

router.post('/upload/analyze', analyzeUpload.single('image'), analyzeUploadImage);
router.post('/upload', upload.array('images', 3), uploadImages);

module.exports = router;
