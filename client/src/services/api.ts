import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const patientService = {
    getAll: () => api.get('/patients'),
    getById: (id: string) => api.get(`/patients/${id}`),
    create: (data: any) => api.post('/patients', data),
    getTodaySchedule: (showAnomaliesOnly: boolean = false) =>
        api.get(`/patients/schedule/today`, {
            params: { showAnomaliesOnly }
        }),
};

export const sessionService = {
    getAll: () => api.get('/sessions'),
    create: (data: any) => api.post('/sessions', data),
    getById: (id: string) => api.get(`/sessions/${id}`),
    update: (id: string, data: any) => api.patch(`/sessions/${id}`, data),
    startSession: (id: string) => api.patch(`/sessions/${id}/start`),
    addNotes: (id: string, notes: string) => api.patch(`/sessions/${id}/notes`, { notes }),
};

export const statsService = {
    getDashboardSummary: (gender?: string, year?: string, status?: string, month?: string) => 
        api.get('/stats/dashboard-summary', { params: { gender, year, status, month } }),
};

export default api;