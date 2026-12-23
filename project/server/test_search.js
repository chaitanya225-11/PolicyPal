require('dotenv').config(); // Load env vars FIRST
const mongoose = require('mongoose');
const policyController = require('./controllers/policyController');

// Mock req and res
const req = {
    query: {
        query: "remote work" // Search query
    }
};

const res = {
    status: (code) => ({
        json: (data) => console.log(`Response [${code}]:`, data.error || "Success (data hidden)")
    }),
    json: (data) => {
        console.log(`Response [200]: Found ${data.length} results`);
        if (data.length > 0) {
            console.log("First result:", data[0].title, data[0]._id);
        }
    }
};

async function run() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB");

        console.log("Searching for:", req.query.query);
        await policyController.searchPolicies(req, res);

        console.log("Done");
    } catch (error) {
        console.error("Script Error:", error);
    } finally {
        setTimeout(() => process.exit(0), 5000);
    }
}

run();
