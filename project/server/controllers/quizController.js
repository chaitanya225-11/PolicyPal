const { Quiz, QuizSubmission } = require('../models/Quiz');
const Policy = require('../models/Policy');
const geminiService = require('../utils/geminiService');

// Generate quiz from policy
exports.generateQuiz = async (req, res) => {
    try {
        const { policyId, title, numQuestions } = req.body;

        const policy = await Policy.findById(policyId);
        if (!policy) return res.status(404).json({ message: 'Policy not found' });

        // Generate quiz using Gemini
        const quizData = await geminiService.generateQuiz(policy.content, numQuestions || 5);

        const quiz = new Quiz({
            title: title || `${policy.title} - Compliance Quiz`,
            policyId,
            questions: quizData.questions,
            createdBy: req.userId
        });

        await quiz.save();
        res.status(201).json(quiz);
    } catch (error) {
        console.error('Quiz Generation Error:', error);
        res.status(500).json({ error: error.message });
    }
};

// Get all quizzes
exports.getQuizzes = async (req, res) => {
    try {
        const quizzes = await Quiz.find()
            .populate('policyId', 'title category')
            .populate('createdBy', 'name')
            .sort({ createdAt: -1 });
        res.json(quizzes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get quiz by ID
exports.getQuizById = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id)
            .populate('policyId', 'title category');
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
        res.json(quiz);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Submit quiz
exports.submitQuiz = async (req, res) => {
    try {
        const { quizId, answers } = req.body;

        const quiz = await Quiz.findById(quizId);
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

        // Calculate score
        let correctCount = 0;
        quiz.questions.forEach((q, index) => {
            if (q.correctAnswer === answers[index]) {
                correctCount++;
            }
        });

        const score = (correctCount / quiz.questions.length) * 100;

        const submission = new QuizSubmission({
            quizId,
            userId: req.userId,
            answers,
            score
        });

        await submission.save();
        res.json({ score, correctCount, totalQuestions: quiz.questions.length });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get quiz results (HR only)
exports.getQuizResults = async (req, res) => {
    try {
        const results = await QuizSubmission.find({ quizId: req.params.id })
            .populate('userId', 'name email')
            .sort({ submittedAt: -1 });
        res.json(results);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get user's quiz submissions
exports.getUserSubmissions = async (req, res) => {
    try {
        const submissions = await QuizSubmission.find({ userId: req.userId })
            .populate('quizId', 'title')
            .sort({ submittedAt: -1 });
        res.json(submissions);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Delete quiz
exports.deleteQuiz = async (req, res) => {
    try {
        await Quiz.findByIdAndDelete(req.params.id);
        await QuizSubmission.deleteMany({ quizId: req.params.id });
        res.json({ message: 'Quiz deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
