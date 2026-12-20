const mongoose = require('mongoose');

const wearLogSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    outfitId: { type: String },
    itemIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'WardrobeItem' }],
    wornDate: { type: Date, default: Date.now },
    occasion: { type: String, default: 'Hang ngay' },
    rating: { type: Number, min: 1, max: 5 },
    notes: { type: String, maxlength: 1000 },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('WearLog', wearLogSchema);
