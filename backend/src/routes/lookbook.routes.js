const express = require('express');
const router = express.Router();
const lookbookController = require('../controllers/lookbook.controller');

router.get('/', lookbookController.listCollections);
router.post('/', lookbookController.createCollection);
router.put('/:id', lookbookController.updateCollection);
router.post('/:id/outfits', lookbookController.addOutfit);
router.delete('/:id/outfits/:outfitId', lookbookController.removeOutfit);
router.delete('/:id', lookbookController.deleteCollection);

module.exports = router;
