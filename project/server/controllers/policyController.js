const Policy = require('../models/Policy');
const geminiService = require('../utils/geminiService');
const vectorService = require('../utils/vectorService');

// Create Policy
exports.createPolicy = async (req, res) => {
    try {
        let { title, content, category, metadata } = req.body;

        // Generate summary using Gemini (handle failure gracefully)
        let summary = 'Summary unavailable';
        try {
            const summaryContext = content.slice(0, 50000);
            summary = await geminiService.summarizePolicy(summaryContext);
        } catch (err) {
            console.error('Summary generation failed:', err.message);
        }

        const policy = new Policy({
            title,
            content,
            category,
            summary,
            metadata
        });

        await policy.save();

        // Chunk text and Sync to Pinecone (with chunking)
        const { chunkText } = require('../utils/textChunker');
        const chunks = chunkText(content);

        // Clear full content string
        content = null;
        const vectors = [];

        // Batch process chunks
        const BATCH_SIZE = 50;
        for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
            const batchChunks = chunks.slice(i, i + BATCH_SIZE);
            const vectors = [];

            for (let j = 0; j < batchChunks.length; j++) {
                const chunk = batchChunks[j];
                const chunkIndex = i + j;
                try {
                    const embedding = await geminiService.getEmbedding(chunk);
                    vectors.push({
                        id: `${policy._id.toString()}#${chunkIndex}`,
                        values: embedding,
                        metadata: {
                            title,
                            category,
                            text: chunk,
                            chunkIndex: chunkIndex,
                            policyId: policy._id.toString()
                        }
                    });
                } catch (embError) {
                    console.error(`Error embedding chunk ${chunkIndex}:`, embError.message);
                }
            }

            if (vectors.length > 0) {
                await vectorService.upsertPolicyEmbeddings(vectors);
            }
        }

        res.status(201).json(policy);
    } catch (error) {
        console.error('Create Policy Error:', error);
        res.status(500).json({ error: error.message });
    }
};

// Get All Policies
exports.getPolicies = async (req, res) => {
    try {
        const policies = await Policy.find().sort({ uploadDate: -1 });
        res.json(policies);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get Policy by ID
exports.getPolicyById = async (req, res) => {
    try {
        const policy = await Policy.findById(req.params.id);
        if (!policy) return res.status(404).json({ message: 'Policy not found' });
        res.json(policy);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Draft Policy
exports.draftPolicy = async (req, res) => {
    try {
        const { topic, requirements } = req.body;
        const draft = await geminiService.generatePolicyDraft(topic, requirements);
        res.json({ draft });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Delete Policy
exports.deletePolicy = async (req, res) => {
    try {
        const policy = await Policy.findByIdAndDelete(req.params.id);
        if (!policy) return res.status(404).json({ message: 'Policy not found' });
        res.json({ message: 'Policy deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
// Search Policies (Semantic)
exports.searchPolicies = async (req, res) => {
    try {
        const { query } = req.query;
        if (!query) return res.status(400).json({ message: 'Query is required' });

        const queryVector = await geminiService.getEmbedding(query);
        const matches = await vectorService.queryPolicyEmbeddings(queryVector);

        // Fetch full policy details from MongoDB for the matches
        const policyIds = [...new Set(matches.map(m => m.id.split('#')[0]))];
        const policies = await Policy.find({ _id: { $in: policyIds } });

        // Sort policies based on Pinecone score
        const sortedPolicies = matches.map(match => {
            const baseId = match.id.split('#')[0];
            const p = policies.find(p => p._id.toString() === baseId);
            return p ? { ...p._doc, score: match.score } : null;
        }).filter(p => p !== null);

        // Deduplicate results (multiple chunks might match same policy)
        const uniquePolicies = [];
        const seenIds = new Set();
        for (const p of sortedPolicies) {
            if (!seenIds.has(p._id.toString())) {
                uniquePolicies.push(p);
                seenIds.add(p._id.toString());
            }
        }

        res.json(uniquePolicies);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
