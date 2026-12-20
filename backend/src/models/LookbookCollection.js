const mongoose = require('mongoose');

const lookbookCollectionSchema = new mongoose.Schema({
    userId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    coverColor: { type: String, default: '#ec4899' },
    outfitIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Outfit' }]
}, {
    timestamps: true
});

lookbookCollectionSchema.index({ userId: 1, slug: 1 }, { unique: true });

module.exports = mongoose.model('LookbookCollection', lookbookCollectionSchema);
