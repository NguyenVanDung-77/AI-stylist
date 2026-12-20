const mongoose = require('mongoose');

const outfitSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    items: [{ type: mongoose.Schema.Types.ObjectId, ref: 'WardrobeItem' }],
    occasion: { type: String, default: 'Hang ngay' },
    source: { type: String, enum: ['groq', 'fallback', 'scoring'], default: 'scoring' },
    explanation: { type: String },
    scores: {
        colorScore: { type: Number, default: 50 },
        occasionScore: { type: Number, default: 50 },
        weatherScore: { type: Number, default: 50 },
        recencyScore: { type: Number, default: 50 },
        fengShuiScore: { type: Number, default: 50 },
        personalizationAdjustment: { type: Number, default: 0 },
        personalizationNotes: [{ type: String }],
        totalScore: { type: Number, default: 50 }
    },
    isFavorite: { type: Boolean, default: false },
    wornDate: { type: Date },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

outfitSchema.pre('save', function () {
    this.updatedAt = new Date();
});

module.exports = mongoose.model('Outfit', outfitSchema);
