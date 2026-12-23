import api from './api';

export const getPolicies = async () => {
    const response = await api.get('/policies');
    return response.data;
};

export const getPolicyById = async (id) => {
    const response = await api.get(`/policies/${id}`);
    return response.data;
};

export const draftPolicy = async (topic, requirements) => {
    const response = await api.post('/policies/draft', { topic, requirements });
    return response.data;
};

export const createPolicy = async (policyData) => {
    const response = await api.post('/policies', policyData);
    return response.data;
};

export const uploadPolicy = async (formData) => {
    const response = await api.post('/policies/upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
    return response.data;
};

export const searchPolicies = async (query) => {
    const response = await api.get(`/policies/search?query=${query}`);
    return response.data;
};

export const deletePolicy = async (id) => {
    const response = await api.delete(`/policies/${id}`);
    return response.data;
};
