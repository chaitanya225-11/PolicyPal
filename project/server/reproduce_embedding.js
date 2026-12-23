const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();

const client = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

async function reproduce() {
    console.log("Attempting embedding with @google/genai...");
    try {
        const text = "Test embedding text";
        const result = await client.models.embedContent({
            model: "text-embedding-004",
            contents: [{ parts: [{ text }] }]
        });
        console.log("Success! Embedding length:", result.embeddings[0].values.length);
    } catch (error) {
        console.error("Embedding FAILED:");
        console.error(error);
        if (error.cause) {
            console.error("Cause:", error.cause);
        }
    }
}

reproduce();
