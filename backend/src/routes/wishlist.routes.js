const express = require('express');
const router = express.Router();
const wishlistController = require('../controllers/wishlist.controller');

router.get('/', wishlistController.listWishlist);
router.get('/suggestions', wishlistController.getSuggestions);
router.post('/', wishlistController.createWishlistItem);
router.post('/suggestions/import', wishlistController.importSuggestions);
router.put('/:id', wishlistController.updateWishlistItem);
router.delete('/:id', wishlistController.deleteWishlistItem);

module.exports = router;
