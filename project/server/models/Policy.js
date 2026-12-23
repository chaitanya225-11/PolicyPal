const mongoose = require('mongoose');

const policySchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    content: {
        type: String,
        required: true
    },
    category: {
        type: String,
        enum: ['General', 'Benefits', 'Conduct', 'Leave', 'Remote Work', 'Other'],
        default: 'General'
    },
    summary: String,
    uploadDate: {
        type: Date,
        default: Date.now
    },
    metadata: Object
});

module.exports = mongoose.model('Policy', policySchema);
