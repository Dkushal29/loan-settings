const Loan = require('../models/Loan');
const Transaction = require('../models/Transaction');
const RiskEngine = require('./RiskEngine');

class PaymentService {
    /**
     * Process an EMI payment
     */
    static async processEmiPayment(userId, loanId, paymentAmount) {
        const loan = await Loan.findOne({ _id: loanId, userId });
        if (!loan) throw new Error('Loan not found');
        if (loan.status !== 'ACTIVE') throw new Error(`Cannot process payment. Loan status is ${loan.status}`);

        const requiredPayment = loan.emi.installmentAmount + loan.emi.penaltyAccrued;
        
        // Strict Enforcement
        if (paymentAmount < requiredPayment * 0.99 && paymentAmount < loan.principal) {
            throw new Error(`Minimum required payment is $${requiredPayment.toFixed(2)}`);
        }

        let remainingPayment = paymentAmount;

        // Clear penalties first
        if (loan.emi.penaltyAccrued > 0) {
            if (remainingPayment >= loan.emi.penaltyAccrued) {
                remainingPayment -= loan.emi.penaltyAccrued;
                loan.emi.penaltyAccrued = 0;
            } else {
                loan.emi.penaltyAccrued -= remainingPayment;
                remainingPayment = 0;
            }
        }

        // Process scheduled payments
        for (const payment of loan.amortizationSchedule) {
            if (remainingPayment <= 0) break;

            if (payment.status === 'PENDING' || payment.status === 'OVERDUE') {
                const amountDue = payment.principalComponent + payment.interestComponent;
                
                if (remainingPayment >= amountDue * 0.99) {
                    payment.status = 'PAID';
                    remainingPayment -= amountDue;
                    loan.emi.monthsPaid += 1;

                    // Update credit score for on-time payment
                    await RiskEngine.updateCreditScore(userId, 'ON_TIME_PAYMENT');
                } else {
                    // Partial payment logic could go here, but strict rules say no partials
                    break; 
                }
            }
        }

        // Prepayment logic: If they paid extra, reduce future principal
        if (remainingPayment > 0) {
            // Apply remaining to outstanding principal (simplified)
            // A real system would recalculate the amortization schedule
        }

        // Check if fully paid
        const allPaid = loan.amortizationSchedule.every(p => p.status === 'PAID');
        if (allPaid) {
            loan.status = 'CLOSED';
            loan.emi.nextDueDate = null;
        } else {
            // Find next pending
            const nextPending = loan.amortizationSchedule.find(p => p.status === 'PENDING' || p.status === 'OVERDUE');
            if (nextPending) loan.emi.nextDueDate = nextPending.dueDate;
        }

        await loan.save();

        const tx = await Transaction.create({
            userId,
            loanId,
            type: 'REPAYMENT',
            amount: paymentAmount,
            status: 'COMPLETED'
        });

        return { loan, transaction: tx };
    }
}

module.exports = PaymentService;
