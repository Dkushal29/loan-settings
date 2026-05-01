require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const loanRoutes = require('./routes/loanRoutes');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');
const priceRoutes = require('./routes/priceRoutes');
const trackEMIs = require('./jobs/emiTracker');
const runLiquidationEngine = require('./jobs/liquidator');
const { fetchLivePrices } = require('./services/priceService');

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/loans', loanRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/prices', priceRoutes);

// Start Cron Jobs (Simulated intervals)
setInterval(() => trackEMIs(), 1000 * 60 * 60 * 24); // Daily
setInterval(() => runLiquidationEngine({ ETH: 3200, WBTC: 65000 }), 1000 * 60 * 60); // Hourly (mock prices for now)

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/blockchain-loan';

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('✅ Connected to MongoDB');
        app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
    })
    .catch(err => console.error('❌ MongoDB connection error:', err));
