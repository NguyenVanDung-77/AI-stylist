const mongoose = require('mongoose');

const outfitPlanSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    title: {
        type: String,
        trim: true,
        default: ''
    },
    occasion: {
        type: String,
        default: 'Hang ngay'
    },
    customOccasion: {
        type: String,
        trim: true,
        default: ''
    },
    scheduledAt: {
        type: Date,
        required: true,
        index: true
    },
    location: {
        label: { type: String, default: 'Quy Nhơn' },
        city: { type: String, default: 'Quy Nhon,VN' },
        lat: Number,
        lon: Number
    },
    weather: {
        type: mongoose.Schema.Types.Mixed,
        default: null
    },
    outfitSnapshot: {
        type: mongoose.Schema.Types.Mixed,
        default: null
    },
    source: {
        type: String,
        default: 'scoring'
    },
    fengShui: {
        type: mongoose.Schema.Types.Mixed,
        default: null
    },
    lastWeatherRefreshAt: Date,
    nextWeatherRefreshAt: Date,
    status: {
        type: String,
        enum: ['active', 'completed', 'cancelled'],
        default: 'active',
        index: true
    }
}, { timestamps: true });

module.exports = mongoose.model('OutfitPlan', outfitPlanSchema);
