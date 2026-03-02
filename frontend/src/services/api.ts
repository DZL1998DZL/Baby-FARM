import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api', // Backend URL
});

// For Demo purposes, we simply attach a username header. 
// In a real app, this would be a JWT token in Authorization header.
const currentUsername = "zhanlei"; // Or "guest" for testing

api.interceptors.request.use((config) => {
  if (!config.params) {
    config.params = {};
  }
  // Attach username to all GET requests for simplicity in this demo
  if (config.method === 'get') {
      config.params.username = currentUsername;
  }
  // For POST requests, we append it to the URL or body depending on backend design
  return config;
});

export const getCurrentUser = () => {
    return api.get(`/users/me`, { params: { username: currentUsername } });
}

export const getAllUsers = () => {
    return api.get('/users');
}

export const getMyStocks = () => {
    return api.get('/stocks/my');
};

export const getActions = (userId?: number, ticker?: string) => {
    return api.get('/actions', { params: { user_id: userId, ticker } });
};

export const createAction = (actionData: any) => {
    return api.post('/actions', actionData, { params: { username: currentUsername } });
};

export const uploadAttachment = (actionId: number, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/actions/${actionId}/upload`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
};

export const getWorkPlans = (startDate?: string, endDate?: string) => {
    return api.get('/work_plans', { params: { start_date: startDate, end_date: endDate } });
};

export const createWorkPlan = (planData: any) => {
    return api.post('/work_plans', planData);
};

export const getMarketHistory = (ticker: string, startDate: string, endDate: string) => {
    return api.get('/market/history', { params: { ticker, start_date: startDate, end_date: endDate } });
};

export default api;
