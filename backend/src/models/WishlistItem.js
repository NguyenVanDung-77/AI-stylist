const mongoose = require('mongoose');

const wishlistItemSchema = new mongoose.Schema({
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, default: 'Tops' },
    color_family: { type: String, default: 'Trung tinh' },
    season: { type: String, default: 'Bon mua' },
    priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
    reason: { type: String, default: '', maxlength: 1000 },
    source: {
        type: String,
        enum: ['manual', 'wardrobe_gap', 'cleanup', 'ai'],
        default: 'manual'
    },
    status: {
        type: String,
        enum: ['open', 'bought', 'dismissed'],
        default: 'open',
        index: true
    }
}, { timestamps: true });

wishlistItemSchema.index({ userId: 1, status: 1, priority: 1 });

module.exports = mongoose.model('WishlistItem', wishlistItemSchema);
