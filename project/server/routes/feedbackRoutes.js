const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedbackController');
const { authenticate, authorizeHR } = require('../middleware/authMiddleware');

// Submit feedback (All authenticated users)
router.post('/', authenticate, feedbackController.submitFeedback);

// View and analyze feedback (HR only)
router.get('/', authenticate, authorizeHR, feedbackController.getAllFeedback);
router.get('/analyze', authenticate, authorizeHR, feedbackController.analyzeFeedback);
router.get('/stats', authenticate, authorizeHR, feedbackController.getFeedbackStats);
router.delete('/:id', authenticate, authorizeHR, feedbackController.deleteFeedback);

module.exports = router;
