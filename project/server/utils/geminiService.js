const { GoogleGenAI } = require('@google/genai');

const client = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const retryWithBackoff = async (fn, retries = 3, delay = 2000) => {
    try {
        return await fn();
    } catch (error) {
        if (retries > 0 && (error.status === 429 || error.status === 503 || error.message?.includes('429'))) {
            console.warn(`Rate limit hit. Retrying in ${delay}ms... (${retries} retries left)`);
            await new Promise(resolve => setTimeout(resolve, delay));
            return retryWithBackoff(fn, retries - 1, delay * 2);
        }
        throw error;
    }
};



const generateText = async (prompt, model = "gemini-2.5-flash") => {
    const result = await retryWithBackoff(() =>
        client.models.generateContent({
            model,
            contents: [{ role: "user", parts: [{ text: prompt }] }]
        })
    );
    return result.text;
};



const generatePolicyDraft = async (topic, requirements) => {
    const prompt = `Write a professional HR policy for the following topic: ${topic}. 
Include these requirements: ${requirements}.
The policy should follow a standard corporate format: Purpose, Scope, Policy Details, and Responsibilities.`;
    return generateText(prompt);
};

const summarizePolicy = async (text) => {
    const prompt = `Summarize the following HR policy into key takeaways for employees:\n\n${text}`;
    return generateText(prompt);
};

const generateChatResponse = async (question, policyContext) => {
    const prompt = `You are an HR assistant chatbot. Answer the employee's question based ONLY on the provided policy information.

Policy Context:
${policyContext}

Employee Question: ${question}

Instructions:
- Provide a clear, concise answer
- Only use information from the policy context provided
- If the answer is not in the context, say "I don't have information about that in the current policies. Please contact HR for assistance."
- Be friendly and professional
- Keep the answer brief (2-3 sentences)

Answer:`;

    return generateText(prompt);
};

const generateQuiz = async (policyContent, numQuestions = 5) => {
    const prompt = `Generate ${numQuestions} multiple-choice quiz questions based on the following policy content.

Policy Content:
${policyContent}

Return the quiz in the following JSON format:
{
  "questions": [
    {
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0
    }
  ]
}`;
    const text = await generateText(prompt);

    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/```\n([\s\S]*?)\n```/);
    const jsonText = jsonMatch ? jsonMatch[1] : text;

    return JSON.parse(jsonText);
};

const analyzeFeedback = async (feedbackList) => {
    const feedbackText = feedbackList.map((f, i) => `${i + 1}. ${f.content}`).join('\n');

    const prompt = `Analyze the following employee feedback and provide insights:

Feedback:
${feedbackText}

Provide analysis in the following JSON format:
{
  "overallSentiment": "positive/neutral/negative",
  "keyThemes": ["theme1", "theme2", "theme3"],
  "urgentIssues": ["issue1", "issue2"],
  "recommendations": ["recommendation1", "recommendation2"],
  "summary": "Brief summary of overall feedback trends"
}`;

    const text = await generateText(prompt);

    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/```\n([\s\S]*?)\n```/);
    const jsonText = jsonMatch ? jsonMatch[1] : text;

    return JSON.parse(jsonText);
};

// ---------- EMBEDDINGS ----------


// ---------- EMBEDDINGS ----------


const getEmbedding = async (text) => {
    const result = await retryWithBackoff(() =>
        client.models.embedContent({
            model: "gemini-embedding-2",
            contents: text,
            config: {
                outputDimensionality: 768
            }
        })
    );

    const embedding = result.embeddings[0].values;

    if (embedding.length !== 768) {
        throw new Error(
            `Expected 768 dimensions, received ${embedding.length}`
        );
    }

    return embedding;
};



module.exports = {
    generatePolicyDraft,
    summarizePolicy,
    getEmbedding,
    generateChatResponse,
    generateQuiz,
    analyzeFeedback
};
