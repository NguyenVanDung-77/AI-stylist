const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
    actorId: { type: String, required: true },
    actorRole: { type: String, default: 'admin' },
    action: { type: String, required: true },
    targetType: { type: String, required: true },
    targetId: { type: String },
    metadata: { type: Object, default: {} },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AuditLog', auditLogSchema);
