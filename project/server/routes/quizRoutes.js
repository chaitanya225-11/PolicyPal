const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');
const { authenticate, authorizeHR } = require('../middleware/authMiddleware');

// Quiz management (HR only)
router.post('/generate', authenticate, authorizeHR, quizController.generateQuiz);
router.get('/', authenticate, quizController.getQuizzes);
router.get('/:id', authenticate, quizController.getQuizById);
router.delete('/:id', authenticate, authorizeHR, quizController.deleteQuiz);

// Quiz taking (All authenticated users)
router.post('/submit', authenticate, quizController.submitQuiz);
router.get('/submissions/me', authenticate, quizController.getUserSubmissions);

// Quiz results (HR only)
router.get('/:id/results', authenticate, authorizeHR, quizController.getQuizResults);

module.exports = router;
