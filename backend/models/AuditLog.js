const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true }, // e.g., 'KYC_APPROVED', 'LOAN_DEFAULTED', 'CREDIT_SCORE_UPDATE'
    details: { type: mongoose.Schema.Types.Mixed, default: {} },
    
    // Optional Web3 Link for decentralized audit logging
    txHash: { type: String, default: null },
    
    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('AuditLog', AuditLogSchema);
