require('dotenv').config();
const mongoose = require('mongoose');
const Loan = require('./models/Loan');

const DEMO_ADDRESS = '0xDEMO000000000000000000000000000000000001';
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/blockchain-loan';

const ETH_PRICE = 3200;
const COLLATERAL_ETH = 2.5;
const BORROWED_USDC = 3000;
const COLLATERAL_USD = COLLATERAL_ETH * ETH_PRICE; // 8000
const HEALTH_FACTOR = (COLLATERAL_USD * 0.8) / BORROWED_USDC;

async function seed() {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB for seeding');

    // Remove old demo loan
    await Loan.deleteOne({ userAddress: DEMO_ADDRESS });

    const loan = await Loan.create({
        userAddress: DEMO_ADDRESS,
        collateralToken: 'ETH',
        collateralAmount: COLLATERAL_ETH,
        collateralUSD: COLLATERAL_USD,
        borrowedAmount: BORROWED_USDC,
        interestAccrued: 48.30,
        interestRate: 0.021,
        healthFactor: HEALTH_FACTOR,
        ltvRatio: BORROWED_USDC / COLLATERAL_USD,
        liquidationThreshold: 0.8,
        maxLtvRatio: 0.6,
        liquidationPrice: BORROWED_USDC / (COLLATERAL_ETH * 0.8),
        availableToBorrow: Math.max(0, COLLATERAL_USD * 0.6 - BORROWED_USDC),
        totalInterestEarned: 148.30,
        claimableRewards: 42.50,
        rewardRate: 0.021,
        transactions: [
            {
                type: 'DEPOSIT',
                token: 'ETH',
                amount: 2.5,
                usdValue: 8000,
                status: 'success',
                createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
            },
            {
                type: 'BORROW',
                token: 'USDC',
                amount: 3000,
                usdValue: 3000,
                status: 'success',
                createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
            },
            {
                type: 'REPAY',
                token: 'USDC',
                amount: 500,
                usdValue: 500,
                status: 'success',
                createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
            },
        ],
    });

    console.log('🌱 Seeded demo loan:', JSON.stringify({
        address: loan.userAddress,
        collateral: `${loan.collateralAmount} ETH ($${loan.collateralUSD})`,
        borrowed: `$${loan.borrowedAmount} USDC`,
        healthFactor: loan.healthFactor.toFixed(2),
    }, null, 2));

    await mongoose.disconnect();
    console.log('✅ Seed complete');
}

seed().catch(err => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
});
