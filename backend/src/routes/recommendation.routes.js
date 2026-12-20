const express = require('express');
const router = express.Router();
const recommendationController = require('../controllers/recommendation.controller');
const outfitPlanController = require('../controllers/outfitPlan.controller');

router.post('/generate', recommendationController.generateRecommendation);
router.post('/replace', recommendationController.replaceRecommendationItem);
router.post('/feedback', recommendationController.recordRecommendationFeedback);
router.post('/save', recommendationController.saveRecommendation);
router.get('/plans', outfitPlanController.getPlans);
router.post('/plans', outfitPlanController.createPlan);
router.post('/plans/:id/refresh', outfitPlanController.refreshPlan);
router.delete('/plans/:id', outfitPlanController.deletePlan);
router.get('/history', recommendationController.getRecommendationHistory);
router.put('/history/:id/favorite', recommendationController.toggleHistoryFavorite);
router.put('/history/:id/worn', recommendationController.markHistoryWorn);
router.delete('/history/:id', recommendationController.deleteHistoryItem);

module.exports = router;
