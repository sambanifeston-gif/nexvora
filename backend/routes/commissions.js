const express = require('express');
const router = express.Router();
const { getMyCommission, getAllCommissions, markPaid, getCommissionHistory } = require('../controllers/commissionController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/my', authenticate, authorize('agent'), getMyCommission);
router.get('/all', authenticate, authorize('owner', 'admin'), getAllCommissions);
router.put('/pay/:agent_id', authenticate, authorize('owner', 'admin'), markPaid);
router.get('/history', authenticate, getCommissionHistory);

module.exports = router;
