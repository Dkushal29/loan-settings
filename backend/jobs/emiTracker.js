const Loan = require('../models/Loan');
const Transaction = require('../models/Transaction');
const RiskEngine = require('../services/RiskEngine');

const LATE_PENALTY_RATE = 0.05; // 5%

async function trackEMIs() {
    console.log('[EMI Tracker] Running daily check for overdue payments...');
    const now = new Date();
    
    // Find active loans with pending installments past due date
    const loans = await Loan.find({ 
        status: 'ACTIVE',
        'amortizationSchedule.status': 'PENDING',
        'amortizationSchedule.dueDate': { $lt: now }
    });

    for (const loan of loans) {
        let penaltyTotal = 0;
        let overdueCount = 0;

        for (const payment of loan.amortizationSchedule) {
            if (payment.status === 'PENDING' && new Date(payment.dueDate) < now) {
                payment.status = 'OVERDUE';
                penaltyTotal += (payment.principalComponent + payment.interestComponent) * LATE_PENALTY_RATE;
                overdueCount++;
            }
        }

        if (overdueCount > 0) {
            loan.emi.penaltyAccrued += penaltyTotal;
            
            // Mark user for late payment
            await RiskEngine.updateCreditScore(loan.userId, 'LATE_PAYMENT');

            // Default logic: 3 or more overdue payments
            if (overdueCount >= 3) {
                loan.status = 'DEFAULTED';
                await RiskEngine.updateCreditScore(loan.userId, 'DEFAULT');
                console.log(`[EMI Tracker] Loan ${loan._id} marked as DEFAULTED.`);
            }

            await loan.save();

            await Transaction.create({
                userId: loan.userId,
                loanId: loan._id,
                type: 'PENALTY_FEE',
                amount: penaltyTotal,
                status: 'COMPLETED'
            });

            console.log(`[EMI Tracker] Applied $${penaltyTotal.toFixed(2)} penalty to Loan ${loan._id}`);
        }
    }
}

module.exports = trackEMIs;
