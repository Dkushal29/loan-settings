const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    loanId: { type: mongoose.Schema.Types.ObjectId, ref: 'Loan', default: null },
    type: { type: String, enum: ['DISBURSEMENT', 'REPAYMENT', 'PENALTY_FEE', 'LIQUIDATION'], required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
    status: { type: String, enum: ['PENDING', 'COMPLETED', 'FAILED'], default: 'PENDING' },
    referenceId: { type: String, default: () => 'TXN-' + Math.random().toString(36).substr(2, 9).toUpperCase() },
    
    // Optional Web3 Link
    txHash: { type: String, default: null },
    
    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Transaction', TransactionSchema);
