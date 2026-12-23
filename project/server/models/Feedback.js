const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
    content: {
        type: String,
        required: true
    },
    category: {
        type: String,
        enum: ['Policy Feedback', 'Workplace Concern', 'Suggestion', 'Other'],
        default: 'Other'
    },
    sentiment: {
        type: String,
        enum: ['positive', 'neutral', 'negative'],
        default: 'neutral'
    },
    submittedAt: {
        type: Date,
        default: Date.now
    },
    // Note: No userId field to maintain anonymity
    isAnonymous: {
        type: Boolean,
        default: true
    }
});

module.exports = mongoose.model('Feedback', feedbackSchema);
