const { Pinecone } = require('@pinecone-database/pinecone');

const pc = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY
});

const indexName = process.env.PINECONE_INDEX;

const upsertPolicyEmbeddings = async (records) => {
    try {
        if (!records || (Array.isArray(records) && records.length === 0)) return;
        const index = pc.index(indexName);
        
        const vectors = Array.isArray(records) ? records : [records];

        await index.upsert(vectors);
    } catch (error) {
        console.error('Pinecone Upsert Error:', error);
        throw error;
    }
};

const queryPolicyEmbeddings = async (vector, topK = 5) => {
    try {
        const index = pc.index(indexName);
        const queryResponse = await index.query({
            vector,
            topK,
            includeMetadata: true
        });
        return queryResponse.matches;
    } catch (error) {
        console.error('Pinecone Query Error:', error);
        throw error;
    }
};

module.exports = {
    upsertPolicyEmbeddings,
    queryPolicyEmbeddings
};
