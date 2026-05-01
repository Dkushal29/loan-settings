const express = require('express');
const router = express.Router();
const { fetchLivePrices } = require('../services/priceService');

// GET /api/prices  →  live ETH, WBTC, BNB, SOL prices from CoinGecko
router.get('/', async (req, res) => {
    try {
        const prices = await fetchLivePrices();
        res.json(prices);
    } catch (err) {
        console.error('CoinGecko fetch error:', err.message);
        // Fallback static prices so the UI never breaks
        res.json({
            ETH:  { price: 3200,  change24h: 0, symbol: 'ETH' },
            WBTC: { price: 65000, change24h: 0, symbol: 'WBTC' },
            BNB:  { price: 580,   change24h: 0, symbol: 'BNB' },
            SOL:  { price: 140,   change24h: 0, symbol: 'SOL' },
        });
    }
});

module.exports = router;
