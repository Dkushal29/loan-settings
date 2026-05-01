const Loan = require('../models/Loan');
const Transaction = require('../models/Transaction');
const LoanEngine = require('../services/LoanEngine');

async function runLiquidationEngine(priceOracle) {
    console.log('[Liquidator] Checking crypto-backed loans for liquidation...');
    
    // Only fetch active crypto-backed loans
    const loans = await Loan.find({ type: 'CRYPTO_BACKED', status: 'ACTIVE' });
    
    for (const loan of loans) {
        if (!loan.collateral || !loan.collateral.token) continue;
        
        const tokenPrice = priceOracle[loan.collateral.token] || 0;
        if (tokenPrice <= 0) continue; // Skip if price feed is down

        const collateralValue = loan.collateral.amount * tokenPrice;
        const remainingDebt = LoanEngine.calculateRemainingDebt(loan);
        
        if (collateralValue <= 0) continue;

        const currentLTV = remainingDebt / collateralValue;

        if (currentLTV >= loan.collateral.liquidationThreshold) {
            console.log(`[Liquidator] Liquidating Loan ${loan._id}. LTV: ${(currentLTV*100).toFixed(1)}%`);
            
            loan.status = 'DEFAULTED';
            
            // Mark remaining schedule as overdue
            loan.amortizationSchedule.forEach(p => {
                if (p.status === 'PENDING') p.status = 'OVERDUE';
            });

            await loan.save();

            await Transaction.create({
                userId: loan.userId,
                loanId: loan._id,
                type: 'LIQUIDATION',
                amount: collateralValue,
                currency: 'USD',
                status: 'COMPLETED'
            });
        }
    }
}

module.exports = runLiquidationEngine;
