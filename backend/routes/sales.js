const express = require('express');
const router = express.Router();
const { recordSale, getAgentSales, getAllSales, getSalesSummary } = require('../controllers/salesController');
const { authenticate, authorize } = require('../middleware/auth');

router.post('/', authenticate, authorize('agent'), recordSale);
router.get('/my', authenticate, authorize('agent'), getAgentSales);
router.get('/agent/:agentId', authenticate, authorize('owner', 'admin'), getAgentSales);
router.get('/all', authenticate, authorize('owner', 'admin'), getAllSales);
router.get('/summary', authenticate, authorize('owner', 'admin'), getSalesSummary);

module.exports = router;
