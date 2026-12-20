const mongoose = require('mongoose');

const taxonomySchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['category', 'style', 'occasion', 'color_family', 'season', 'fit', 'pattern'],
        required: true
    },
    code: { type: String, required: true, trim: true },
    label: {
        vi: { type: String, required: true, trim: true },
        en: { type: String, required: true, trim: true }
    },
    description: {
        vi: { type: String, default: '' },
        en: { type: String, default: '' }
    },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    createdBy: { type: String },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

taxonomySchema.index({ type: 1, code: 1 }, { unique: true });

taxonomySchema.pre('save', function () {
    this.updatedAt = new Date();
});

module.exports = mongoose.model('Taxonomy', taxonomySchema);
