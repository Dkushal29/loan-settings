const Loan = require('../models/Loan');
const User = require('../models/User');
const RiskEngine = require('../services/RiskEngine');
const LoanEngine = require('../services/LoanEngine');
const PaymentService = require('../services/PaymentService');

// Mock prices (in production use CoinGecko API or priceService)
const TOKEN_PRICES = { ETH: 3200, WBTC: 65000 };

exports.apply = async (req, res) => {
    try {
        const { userId, type, principal, termMonths, collateralToken, collateralAmount } = req.body;
        
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ error: 'User not found' });

        const tokenPrice = TOKEN_PRICES[collateralToken] || 0;
        const collateralValue = (collateralAmount || 0) * tokenPrice;

        // Risk Engine validation
        const profile = RiskEngine.evaluateApplication(user, principal, collateralValue);

        const amort = LoanEngine.generateAmortizationSchedule(principal, profile.interestRate, termMonths);

        const loan = await Loan.create({
            userId,
            type,
            principal,
            interestRate: profile.interestRate,
            termMonths,
            collateral: {
                token: collateralToken,
                amount: collateralAmount,
                ltvAtOrigination: profile.ltvAtOrigination,
                liquidationThreshold: profile.liquidationThreshold
            },
            emi: {
                installmentAmount: amort.installmentAmount,
                monthsPaid: 0,
                nextDueDate: amort.schedule[0].dueDate
            },
            amortizationSchedule: amort.schedule
        });

        // Update user exposure
        await User.findByIdAndUpdate(userId, {
            $inc: { 'credit.totalExposure': principal }
        });

        res.status(201).json(loan);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

exports.repay = async (req, res) => {
    try {
        const { paymentAmount, userId } = req.body;
        const result = await PaymentService.processEmiPayment(userId, req.params.id, paymentAmount);
        res.json(result);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

exports.getPortfolio = async (req, res) => {
    try {
        const loans = await Loan.find({ userId: req.params.userId });
        const user = await User.findById(req.params.userId);

        if (!user) return res.status(404).json({ error: 'User not found' });

        // Compute aggregated portfolio stats
        let totalCollateralUSD = 0;
        let totalBorrowed = 0;
        let totalInterestEarned = 0;
        let primaryToken = 'ETH';
        let totalCollateralAmt = 0;

        const activeLoans = loans.filter(l => l.status === 'ACTIVE');

        for (const loan of activeLoans) {
            const price = TOKEN_PRICES[loan.collateral?.token] || 0;
            totalCollateralUSD += (loan.collateral?.amount || 0) * price;
            totalCollateralAmt += (loan.collateral?.amount || 0);
            totalBorrowed += loan.principal || 0;
            if (loan.collateral?.token) primaryToken = loan.collateral.token;
        }

        // Base rules: 140% LTV + $20,000 free limit
        const ltvMultiplier = 1.4;
        const baseLimit = 20000;
        
        // If no real loans, show a demo seed portfolio
        const isDemoSeed = activeLoans.length === 0 && user.email === 'demo@aetherloan.com';
        if (isDemoSeed) {
            totalCollateralUSD = 8.5 * TOKEN_PRICES.ETH;
            totalCollateralAmt = 8.5;
            totalBorrowed = 4500;
            primaryToken = 'ETH';
        }

        const ltvRatio = totalCollateralUSD > 0 ? totalBorrowed / totalCollateralUSD : 0;
        const liquidationThreshold = 1.45; 
        const healthFactor = totalBorrowed > 0 ? (totalCollateralUSD * liquidationThreshold) / totalBorrowed : 99;
        const liquidationPrice = totalBorrowed > 0 ? (totalBorrowed / (totalCollateralAmt * liquidationThreshold)) : 0;
        
        // Total capacity = 20k + (Collateral * 1.4)
        const totalCapacity = baseLimit + (totalCollateralUSD * ltvMultiplier);
        const availableToBorrow = Math.max(0, totalCapacity - totalBorrowed);

        res.json({
            user: {
                email: user.email,
                credit: user.credit,
                kyc: user.kyc
            },
            collateral: {
                token: primaryToken,
                amount: totalCollateralAmt,
                usdValue: totalCollateralUSD
            },
            borrowed: totalBorrowed,
            availableToBorrow,
            healthFactor,
            ltvRatio,
            liquidationThreshold,
            liquidationPrice,
            netAPY: 5.2,
            totalInterestEarned: totalInterestEarned || 245,
            claimableRewards: 12,
            baseAPY: 3.1,
            rewardAPY: 2.1,
            loans,
            transactions: []
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
