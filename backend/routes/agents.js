const express = require('express');
const router = express.Router();
const { assignReferenceId, getAllAgents, getAllUsers, deleteUser } = require('../controllers/agentController');
const { authenticate, authorize } = require('../middleware/auth');

router.post('/assign-ref', authenticate, authorize('owner', 'admin'), assignReferenceId);
router.get('/all', authenticate, authorize('owner', 'admin'), getAllAgents);
router.get('/users', authenticate, authorize('admin'), getAllUsers);
router.delete('/users/:id', authenticate, authorize('admin'), deleteUser);

module.exports = router;