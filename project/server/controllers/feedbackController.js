const Feedback = require('../models/Feedback');
const geminiService = require('../utils/geminiService');

// Submit anonymous feedback
exports.submitFeedback = async (req, res) => {
    try {
        const { content, category } = req.body;

        if (!content) return res.status(400).json({ message: 'Feedback content is required' });

        const feedback = new Feedback({
            content,
            category: category || 'Other'
        });

        await feedback.save();
        res.status(201).json({ message: 'Feedback submitted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get all feedback (HR only)
exports.getAllFeedback = async (req, res) => {
    try {
        const feedback = await Feedback.find().sort({ submittedAt: -1 });
        res.json(feedback);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Analyze feedback using AI (HR only)
exports.analyzeFeedback = async (req, res) => {
    try {
        const { startDate, endDate, category } = req.query;

        // Build query
        let query = {};
        if (startDate || endDate) {
            query.submittedAt = {};
            if (startDate) query.submittedAt.$gte = new Date(startDate);
            if (endDate) query.submittedAt.$lte = new Date(endDate);
        }
        if (category) query.category = category;

        const feedbackList = await Feedback.find(query);

        if (feedbackList.length === 0) {
            return res.json({
                message: 'No feedback found for the specified criteria',
                analysis: null
            });
        }

        // Analyze using Gemini
        const analysis = await geminiService.analyzeFeedback(feedbackList);

        res.json({
            totalFeedback: feedbackList.length,
            analysis
        });
    } catch (error) {
        console.error('Feedback Analysis Error:', error);
        res.status(500).json({ error: error.message });
    }
};

// Get feedback statistics (HR only)
exports.getFeedbackStats = async (req, res) => {
    try {
        const total = await Feedback.countDocuments();
        const byCategory = await Feedback.aggregate([
            { $group: { _id: '$category', count: { $sum: 1 } } }
        ]);

        const last30Days = await Feedback.countDocuments({
            submittedAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
        });

        res.json({
            total,
            byCategory,
            last30Days
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Delete feedback (HR only)
exports.deleteFeedback = async (req, res) => {
    try {
        await Feedback.findByIdAndDelete(req.params.id);
        res.json({ message: 'Feedback deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
