const { Pinecone } = require('@pinecone-database/pinecone');
require('dotenv').config();

const pc = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY
});

async function setup() {
    try {
        console.log("Listing indexes...");
        const indexes = await pc.listIndexes();
        console.log("Indexes:", indexes);

        const targetIndex = 'project-768';
        const exists = indexes.indexes?.find(i => i.name === targetIndex);

        if (exists) {
            console.log(`Index ${targetIndex} already exists.`);
        } else {
            console.log(`Creating index ${targetIndex} with dimension 768...`);
            await pc.createIndex({
                name: targetIndex,
                dimension: 768,
                metric: 'cosine',
                spec: {
                    serverless: {
                        cloud: 'aws',
                        region: 'us-east-1'
                    }
                }
            });
            console.log(`Index ${targetIndex} created.`);
        }
    } catch (error) {
        console.error("Error setting up Pinecone:", error);
    }
}

setup();
