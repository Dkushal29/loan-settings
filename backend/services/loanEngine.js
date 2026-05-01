class LoanEngine {
    /**
     * Calculates the Equated Monthly Installment (EMI) on a reducing balance basis
     * @param {number} principal - Loan amount
     * @param {number} annualRate - Annual interest rate (e.g., 0.12 for 12%)
     * @param {number} months - Loan tenure in months
     */
    static calculateEMI(principal, annualRate, months) {
        if (months <= 0) return 0;
        if (annualRate === 0) return principal / months;

        const monthlyRate = annualRate / 12;
        const compoundFactor = Math.pow(1 + monthlyRate, months);
        const emi = (principal * monthlyRate * compoundFactor) / (compoundFactor - 1);
        return emi;
    }

    /**
     * Generates a full amortization schedule
     */
    static generateAmortizationSchedule(principal, annualRate, months, startDate = new Date()) {
        const schedule = [];
        const emi = this.calculateEMI(principal, annualRate, months);
        const monthlyRate = annualRate / 12;
        let remainingBalance = principal;

        for (let i = 1; i <= months; i++) {
            const interestComponent = remainingBalance * monthlyRate;
            let principalComponent = emi - interestComponent;

            // Handle rounding differences on final payment
            if (i === months) {
                principalComponent = remainingBalance;
            }

            remainingBalance -= principalComponent;

            const dueDate = new Date(startDate);
            dueDate.setMonth(dueDate.getMonth() + i);

            schedule.push({
                month: i,
                dueDate: dueDate,
                principalComponent: principalComponent,
                interestComponent: interestComponent,
                status: 'PENDING'
            });
        }

        return {
            installmentAmount: emi,
            schedule
        };
    }

    /**
     * Calculate remaining debt based on amortization schedule
     */
    static calculateRemainingDebt(loan) {
        let remainingDebt = 0;
        loan.amortizationSchedule.forEach(payment => {
            if (payment.status !== 'PAID') {
                remainingDebt += payment.principalComponent + payment.interestComponent;
            }
        });
        return remainingDebt + loan.emi.penaltyAccrued;
    }
}

module.exports = LoanEngine;
