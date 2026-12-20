const mongoose = require('mongoose');

const recommendationFeedbackSchema = new mongoose.Schema({
    userId: { type: String, required: true, index: true },
    itemIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'WardrobeItem', required: true }],
    occasion: { type: String, default: 'Hang ngay' },
    feedbackType: { type: String, enum: ['like', 'dislike', 'rating', 'replace'], required: true },
    reason: { type: String, enum: ['', 'too_hot', 'wrong_occasion', 'not_my_style', 'color_not_preferred', 'other'], default: '' },
    rating: { type: Number, min: 1, max: 5 },
    target: { type: String, enum: ['', 'top', 'bottom', 'shoes', 'similar'], default: '' },
    createdAt: { type: Date, default: Date.now }
});

recommendationFeedbackSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('RecommendationFeedback', recommendationFeedbackSchema);
