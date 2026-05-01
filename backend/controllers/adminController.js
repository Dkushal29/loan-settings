const User = require('../models/User');
const Loan = require('../models/Loan');
const KycService = require('../services/KycService');

exports.getPendingKyc = async (req, res) => {
    try {
        const users = await User.find({ 'kyc.status': 'PENDING' });
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.approveKyc = async (req, res) => {
    try {
        const user = await KycService.approveKyc(req.params.id, req.user?._id || 'admin');
        res.json(user);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

exports.getPendingLoans = async (req, res) => {
    try {
        const loans = await Loan.find({ status: 'PENDING_APPROVAL' }).populate('userId', 'email credit');
        res.json(loans);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.approveLoan = async (req, res) => {
    try {
        const loan = await Loan.findById(req.params.id);
        if (!loan) return res.status(404).json({ error: 'Loan not found' });
        
        loan.status = 'ACTIVE';
        await loan.save();
        res.json(loan);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
