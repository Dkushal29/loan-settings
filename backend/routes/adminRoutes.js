const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

router.get('/kyc-pending', adminController.getPendingKyc);
router.post('/kyc-approve/:id', adminController.approveKyc);
router.get('/loans-pending', adminController.getPendingLoans);
router.post('/loans-approve/:id', adminController.approveLoan);

module.exports = router;
