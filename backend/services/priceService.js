const axios = require('axios');

const COINGECKO_API = 'https://api.coingecko.com/api/v3';
const API_KEY = process.env.COINGECKO_API_KEY;

// In-memory cache: avoid hammering the API
let cache = null;
let cacheTime = 0;
const CACHE_TTL = 60 * 1000; // 60 seconds

const COIN_IDS = {
    ETH:  'ethereum',
    WBTC: 'bitcoin',
    BNB:  'binancecoin',
    SOL:  'solana',
};

async function fetchLivePrices() {
    const now = Date.now();

    // Return cached data if still fresh
    if (cache && now - cacheTime < CACHE_TTL) {
        return cache;
    }

    const ids = Object.values(COIN_IDS).join(',');
    const url = `${COINGECKO_API}/simple/price`;

    const { data } = await axios.get(url, {
        params: {
            ids,
            vs_currencies: 'usd',
            include_24hr_change: true,
            include_market_cap: true,
            include_24hr_vol: true,
        },
        headers: {
            'x-cg-demo-api-key': API_KEY,
        },
        timeout: 8000,
    });

    // Map from CoinGecko format → our format  { ETH: { price, change24h, marketCap, volume24h } }
    const result = {};
    for (const [symbol, coinId] of Object.entries(COIN_IDS)) {
        const d = data[coinId];
        if (d) {
            result[symbol] = {
                price:      Math.round(d.usd * 100) / 100,
                change24h:  Math.round(d.usd_24h_change * 100) / 100,
                marketCap:  d.usd_market_cap,
                volume24h:  d.usd_24h_vol,
                symbol,
                coinId,
            };
        }
    }

    cache = result;
    cacheTime = now;
    return result;
}

module.exports = { fetchLivePrices };
