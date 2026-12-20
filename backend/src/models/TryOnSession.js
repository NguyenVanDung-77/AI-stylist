const mongoose = require('mongoose');

const tryOnSessionSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    personImageUrl: { type: String, required: true },
    resultImageUrl: { type: String },
    provider: { type: String, default: 'mock' },
    status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
    itemIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'WardrobeItem' }],
    prompt: { type: String },
    note: { type: String },
    error: { type: String },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

tryOnSessionSchema.pre('save', function () {
    this.updatedAt = new Date();
});

module.exports = mongoose.model('TryOnSession', tryOnSessionSchema);
