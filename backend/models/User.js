const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    walletAddress: { type: String, unique: true, sparse: true },
    email: { type: String, required: false }, // Made optional for demo transition
    kyc: {
        status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
        idType: { type: String, default: null },
        idNumber: { type: String, default: null },
        verifiedAt: { type: Date, default: null }
    },
    credit: {
        score: { type: Number, default: 600 },
        tier: { type: String, enum: ['LOW_RISK', 'MEDIUM_RISK', 'HIGH_RISK'], default: 'MEDIUM_RISK' },
        totalExposure: { type: Number, default: 0 }
    },
    balances: {
        ETH: { type: Number, default: 0 },
        WBTC: { type: Number, default: 0 }
    },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);
