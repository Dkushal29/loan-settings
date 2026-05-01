const mongoose = require('mongoose');

const AmortizationSchema = new mongoose.Schema({
    month: Number,
    dueDate: Date,
    principalComponent: Number,
    interestComponent: Number,
    status: { type: String, enum: ['PENDING', 'PAID', 'OVERDUE'], default: 'PENDING' }
}, { _id: false });

const LoanSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['PERSONAL', 'CRYPTO_BACKED', 'MICRO', 'REVOLVING'], required: true },
    status: { type: String, enum: ['PENDING_APPROVAL', 'ACTIVE', 'DEFAULTED', 'CLOSED'], default: 'PENDING_APPROVAL' },
    principal: { type: Number, required: true },
    interestRate: { type: Number, required: true }, // Dynamic based on Risk Tier
    termMonths: { type: Number, required: true },
    
    // For Crypto-Backed Loans
    collateral: {
        token: { type: String, default: null }, // e.g., ETH
        amount: { type: Number, default: 0 },
        ltvAtOrigination: { type: Number, default: 0 }, // e.g., 0.5 for 50%
        liquidationThreshold: { type: Number, default: 0 } // e.g., 0.8 for 80%
    },
    
    // Repayment & EMI
    emi: {
        installmentAmount: { type: Number, default: 0 },
        monthsPaid: { type: Number, default: 0 },
        nextDueDate: { type: Date, default: null },
        penaltyAccrued: { type: Number, default: 0 }
    },
    
    amortizationSchedule: [AmortizationSchema],
    
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Loan', LoanSchema);
