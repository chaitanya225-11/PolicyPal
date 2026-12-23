import api from './api';

// Chat service
export const sendChatMessage = async (question) => {
    const response = await api.post('/chat', { question });
    return response.data;
};

// Quiz services
export const generateQuiz = async (policyId, title, numQuestions) => {
    const response = await api.post('/quizzes/generate', { policyId, title, numQuestions });
    return response.data;
};

export const getQuizzes = async () => {
    const response = await api.get('/quizzes');
    return response.data;
};

export const getQuizById = async (id) => {
    const response = await api.get(`/quizzes/${id}`);
    return response.data;
};

export const submitQuiz = async (quizId, answers) => {
    const response = await api.post('/quizzes/submit', { quizId, answers });
    return response.data;
};

export const getUserQuizSubmissions = async () => {
    const response = await api.get('/quizzes/submissions/me');
    return response.data;
};

export const getQuizResults = async (quizId) => {
    const response = await api.get(`/quizzes/${quizId}/results`);
    return response.data;
};

export const deleteQuiz = async (id) => {
    const response = await api.delete(`/quizzes/${id}`);
    return response.data;
};

// Feedback services
export const submitFeedback = async (content, category) => {
    const response = await api.post('/feedback', { content, category });
    return response.data;
};

export const getAllFeedback = async () => {
    const response = await api.get('/feedback');
    return response.data;
};

export const analyzeFeedback = async (params) => {
    const response = await api.get('/feedback/analyze', { params });
    return response.data;
};

export const getFeedbackStats = async () => {
    const response = await api.get('/feedback/stats');
    return response.data;
};

export const deleteFeedback = async (id) => {
    const response = await api.delete(`/feedback/${id}`);
    return response.data;
};
