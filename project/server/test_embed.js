const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();

const client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function run() {
    const text = "Hello world";
    console.log("Testing text-embedding-004...");

    try {
        console.log("Attempt 1: User's current code");
        const res1 = await client.models.embedContent({
            model: "text-embedding-004",
            content: { parts: [{ text }] }
        });
        console.log("Success 1:", res1);
    } catch (e) {
        console.log("Error 1:", e.message);
    }

    try {
        console.log("\nAttempt 2: Using 'contents' (array)");
        const res2 = await client.models.embedContent({
            model: "text-embedding-004",
            contents: [{ parts: [{ text }] }]
        });
        console.log("Success 2:", res2);
    } catch (e) {
        console.log("Error 2:", e.message);
    }

    try {
        console.log("\nAttempt 3: Just 'content' string?");
        // Some SDKs allow simplified content
        // Unlikely but worth verifying if wrappers exist
        // Skipping complex guesses, focusing on 'contents' first as error mentioned 'requests[]' (list)
    } catch (e) { }
}

run();
