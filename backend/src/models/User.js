const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
    googleId: { type: String, unique: true, sparse: true },
    avatarUrl: { type: String },
    gender: { type: String, enum: ['Nam', 'Nữ', 'Khác', 'Nu', 'Khac'] },
    birthYear: { type: Number },
    birthDate: { type: Date },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    status: { type: String, enum: ['active', 'locked'], default: 'active' },
    language: { type: String, enum: ['vi', 'en'], default: 'vi' },
    lastLoginAt: { type: Date },
    onboardingCompleted: { type: Boolean, default: false },
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

userSchema.pre('save', function () {
    this.updatedAt = new Date();
});

module.exports = mongoose.model('User', userSchema);
