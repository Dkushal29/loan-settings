const express = require('express');
const router = express.Router();
const loanController = require('../controllers/loanController');

router.post('/apply', loanController.apply);
router.post('/:id/repay', loanController.repay);
router.get('/portfolio/:userId', loanController.getPortfolio);

module.exports = router;
