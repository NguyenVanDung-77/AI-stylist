const express = require('express');
const router = express.Router();
const wardrobeController = require('../controllers/wardrobe.controller');

router.get('/', wardrobeController.listWardrobe);
router.get('/analytics', wardrobeController.getWardrobeAnalytics);
router.get('/report', wardrobeController.getWardrobeReport);
router.put('/:id/favorite', wardrobeController.toggleFavorite);
router.put('/:id', wardrobeController.updateWardrobeItem);
router.delete('/:id', wardrobeController.deleteWardrobeItem);

module.exports = router;
