const Policy = require('../models/Policy');
const geminiService = require('../utils/geminiService');
const vectorService = require('../utils/vectorService');

// Chat with RAG
exports.chat = async (req, res) => {
    try {
        const { question } = req.body;
        if (!question) return res.status(400).json({ message: 'Question is required' });

        // Get relevant policy context using semantic search
        const queryVector = await geminiService.getEmbedding(question);
        const matches = await vectorService.queryPolicyEmbeddings(queryVector, 5);

        // Fetch full policy details
        // Clean IDs by removing chunk suffix (e.g., "id#0" -> "id") and deduplicate
        const policyIds = [...new Set(matches.map(m => m.id.split('#')[0]))];
        const policies = await Policy.find({ _id: { $in: policyIds } });

        // Build context from top matches
        const policyContext = policies.map(p =>
            `Policy: ${p.title}\n${p.summary || p.content.substring(0, 500)}`
        ).join('\n\n');

        // Generate AI response
        const answer = await geminiService.generateChatResponse(question, policyContext);

        res.json({
            answer,
            sources: policies.map(p => ({ id: p._id, title: p.title }))
        });
    } catch (error) {
        console.error('Chat Error:', error);
        res.status(500).json({ error: error.message });
    }
};
