const User = require('../models/User');
const KycService = require('../services/KycService');

exports.register = async (req, res) => {
    try {
        const { email, walletAddress } = req.body;
        if (!email) return res.status(400).json({ error: 'Email is required' });

        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ error: 'User already exists' });

        user = await User.create({ email, walletAddress });
        res.status(201).json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.submitKyc = async (req, res) => {
    try {
        const { idType, idNumber } = req.body;
        const user = await KycService.submitKyc(req.params.id, idType, idNumber);
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
