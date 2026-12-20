const mongoose = require('mongoose');

const bodyProfileSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true },
    heightCm: { type: Number, min: 80, max: 240 },
    weightKg: { type: Number, min: 20, max: 250 },
    bodyShape: { type: String, default: '' },
    fitPreference: { type: String, enum: ['slim', 'regular', 'relaxed', 'oversized'], default: 'regular' },
    comfortNotes: { type: String, maxlength: 1000 },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

bodyProfileSchema.pre('save', function () {
    this.updatedAt = new Date();
});

module.exports = mongoose.model('BodyProfile', bodyProfileSchema);
