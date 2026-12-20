const mongoose = require('mongoose');

const wardrobeItemSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    originalName: { type: String },
    image_url: { type: String, required: true },
    image_hash: { type: String, index: true },
    category: { type: String, default: 'Tops' },
    hex_colors: [{ type: String }],
    detected_tags: [{ type: String }],
    pattern: { type: String, default: 'Tron' },
    season: { type: String, default: 'Bon mua' },
    occasion: { type: String, default: 'Hang ngay' },
    material: { type: String, default: 'Chua ro' },
    style: { type: String, default: 'Casual' },
    fit: { type: String, default: 'Regular' },
    length: { type: String, default: 'Vua' },
    warmth_level: { type: Number, default: 2 },
    color_family: { type: String, default: 'Trung tinh' },
    isFavorite: { type: Boolean, default: false },
    metadata_source: { type: String, enum: ['manual', 'imported'], default: 'manual' },
    last_worn_date: { type: Date },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('WardrobeItem', wardrobeItemSchema);
