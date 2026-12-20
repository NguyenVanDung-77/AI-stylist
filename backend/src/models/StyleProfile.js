const mongoose = require('mongoose');

const styleProfileSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true },
    preferredStyles: [{ type: String }],
    avoidStyles: [{ type: String }],
    preferredColors: [{ type: String }],
    avoidColors: [{ type: String }],
    preferredFits: [{ type: String }],
    boldnessLevel: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    commonOccasions: [{ type: String }],
    notes: { type: String, maxlength: 1000 },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

styleProfileSchema.pre('save', function () {
    this.updatedAt = new Date();
});

module.exports = mongoose.model('StyleProfile', styleProfileSchema);
