const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pdfParse = require('pdf-parse');
const policyController = require('../controllers/policyController');
const { authenticate, authorizeHR } = require('../middleware/authMiddleware');
const geminiService = require('../utils/geminiService');
const vectorService = require('../utils/vectorService');
const { chunkText } = require('../utils/textChunker');
const Policy = require('../models/Policy');

// Multer Config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path.join(__dirname, '..', 'uploads');
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ storage });

// Existing Routes (Protected)
router.post('/', authenticate, authorizeHR, policyController.createPolicy);
router.get('/', authenticate, policyController.getPolicies);
router.get('/:id', authenticate, policyController.getPolicyById);
router.delete('/:id', authenticate, authorizeHR, policyController.deletePolicy);

// AI Features (Protected)
router.post('/draft', authenticate, authorizeHR, policyController.draftPolicy);
router.get('/search', authenticate, policyController.searchPolicies);

// File Upload & PDF Parsing (HR Only)
router.post('/upload', authenticate, authorizeHR, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

        let dataBuffer = fs.readFileSync(req.file.path);

        // Use v2 PDFParse API
        const { PDFParse } = require('pdf-parse');
        const parser = new PDFParse({ data: dataBuffer });
        let data = await parser.getText();
        if (parser.destroy) await parser.destroy();

        // Clear buffer immediately
        dataBuffer = null;

        let content = data.text;
        // Clear parsed data
        data = null;

        const { title, category } = req.body;

        // Generate summary (handle failure gracefully)
        let summary = 'Summary unavailable';
        try {
            // Truncate content for summary to avoid hitting limits or timeouts with extremely large files
            const summaryContext = content.slice(0, 50000);
            summary = await geminiService.summarizePolicy(summaryContext);
        } catch (err) {
            console.error('Summary generation failed:', err.message);
        }

        const policy = new Policy({
            title: title || req.file.originalname,
            content,
            category: category || 'General',
            summary,
            metadata: { fileName: req.file.originalname }
        });

        await policy.save();

        // Chunk text and Sync to Pinecone
        const chunks = chunkText(content);

        // Clear full content string as we now have chunks
        content = null;
        // Batch process chunks to avoid OOM
        const BATCH_SIZE = 50;
        console.log(`Processing ${chunks.length} chunks for policy ${policy._id} in batches of ${BATCH_SIZE}`);

        for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
            const batchChunks = chunks.slice(i, i + BATCH_SIZE);
            const vectors = [];

            console.log(`Processing batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(chunks.length / BATCH_SIZE)}`);

            for (let j = 0; j < batchChunks.length; j++) {
                const chunk = batchChunks[j];
                const chunkIndex = i + j;
                try {
                    const embedding = await geminiService.getEmbedding(chunk);
                    vectors.push({
                        id: `${policy._id.toString()}#${chunkIndex}`,
                        values: embedding,
                        metadata: {
                            title: policy.title,
                            category: policy.category,
                            text: chunk,
                            chunkIndex: chunkIndex,
                            policyId: policy._id.toString()
                        }
                    });
                } catch (embError) {
                    console.error(`Error embedding chunk ${chunkIndex}:`, embError.message);
                    // Continue with other chunks
                }
            }

            if (vectors.length > 0) {
                await vectorService.upsertPolicyEmbeddings(vectors);
            }

            // Optional: Force garbage collection hints (node mostly handles this if variables go out of scope)
            // vectors = null; 
        }

        res.status(201).json(policy);
    } catch (error) {
        console.error('Upload Error:', error);
        fs.appendFileSync(path.join(__dirname, '..', 'error.log'), `${new Date().toISOString()} - ${error.stack}\n`);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
