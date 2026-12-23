const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();

const client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function verify() {
    try {
        console.log("Testing gemini-2.5-flash...");
        const model = client.getGenerativeModel({ model: "gemini-2.5-flash" });
        const result = await model.generateContent("Say 'GenAI is working'");
        console.log("Response:", result.response.text());
        console.log("Verification SUCCESS");
    } catch (error) {
        console.error("Verification FAILED:", error);
    }
}

verify();
