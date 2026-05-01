const User = require('../models/User');

class RiskEngine {
    /**
     * Determines interest rate and max borrow limit based on User's Risk Tier
     */
    static getRiskProfile(userTier) {
        // Updated to reflect user's request: 140% LTV and universal base limits
        switch (userTier) {
            case 'LOW_RISK':
                return { interestRate: 0.08, baseLimit: 20000, ltvLimit: 1.40, liquidationThreshold: 1.50 };
            case 'MEDIUM_RISK':
                return { interestRate: 0.12, baseLimit: 20000, ltvLimit: 1.40, liquidationThreshold: 1.45 };
            case 'HIGH_RISK':
                return { interestRate: 0.18, baseLimit: 10000, ltvLimit: 1.20, liquidationThreshold: 1.30 };
            default:
                return { interestRate: 0.20, baseLimit: 5000, ltvLimit: 1.00, liquidationThreshold: 1.10 };
        }
    }

    /**
     * Evaluate a loan application
     */
    static evaluateApplication(user, requestedAmount, collateralValue = 0) {
        if (user.kyc.status !== 'APPROVED') {
            throw new Error('KYC not approved. Cannot process application.');
        }

        const profile = this.getRiskProfile(user.credit.tier);
        
        // Total Borrowing Capacity = Base Limit + (Collateral * LTV Multiplier)
        const totalCapacity = profile.baseLimit + (collateralValue * profile.ltvLimit);
        const currentExposure = user.credit.totalExposure || 0;

        if (currentExposure + requestedAmount > totalCapacity) {
            const available = Math.max(0, totalCapacity - currentExposure);
            throw new Error(`Insufficient borrowing limit. Your total capacity is $${totalCapacity.toLocaleString()}, but you already have $${currentExposure.toLocaleString()} in exposure. Max you can borrow now is $${available.toLocaleString()}.`);
        }

        return {
            approved: true,
            interestRate: profile.interestRate,
            ltvAtOrigination: collateralValue > 0 ? requestedAmount / collateralValue : null,
            liquidationThreshold: collateralValue > 0 ? profile.liquidationThreshold : null
        };
    }

    /**
     * Update user credit score based on repayment activity
     */
    static async updateCreditScore(userId, action) {
        const user = await User.findById(userId);
        if (!user) return;

        let scoreChange = 0;
        switch (action) {
            case 'ON_TIME_PAYMENT':
                scoreChange = 5;
                break;
            case 'LATE_PAYMENT':
                scoreChange = -25;
                break;
            case 'DEFAULT':
                scoreChange = -100;
                break;
        }

        user.credit.score += scoreChange;
        // Clamp score between 300 and 850
        user.credit.score = Math.max(300, Math.min(850, user.credit.score));

        // Re-evaluate Tier
        if (user.credit.score >= 750) user.credit.tier = 'LOW_RISK';
        else if (user.credit.score >= 600) user.credit.tier = 'MEDIUM_RISK';
        else user.credit.tier = 'HIGH_RISK';

        await user.save();
        return user.credit;
    }
}

module.exports = RiskEngine;
