import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Flight API
export const flightAPI = {
  getAll: () => api.get('/flights/'),
  getById: (id: number) => api.get(`/flights/${id}/`),
  updateStatus: (id: number, data: any) => api.patch(`/flights/${id}/update_status/`, data),
  predictDelay: (data: any) => api.post('/predict/', data),
};

// Queue API
export const queueAPI = {
  getTokens: () => api.get('/queue/tokens/'),
  createToken: (data: any) => api.post('/queue/tokens/', data),
  getStatus: () => api.get('/queue/tokens/status/'),
  serveToken: (id: number, data: any) => api.patch(`/queue/tokens/${id}/serve/`, data),
};

// Baggage API
export const baggageAPI = {
  checkin: (data: any) => api.post('/baggage/checkin/', data),
  getStatus: (tagId: string) => api.get(`/baggage/${tagId}/status/`),
  updateStatus: (tagId: string, data: any) => api.patch(`/baggage/${tagId}/update_status/`, data),
};

// Incident API
export const incidentAPI = {
  getAll: () => api.get('/incidents/'),
  create: (data: any) => api.post('/incidents/', data),
  updateStatus: (id: number, data: any) => api.patch(`/incidents/${id}/update_status/`, data),
};

// Parking API
export const parkingAPI = {
  getSlots: () => api.get('/parking/slots/'),
  getAvailable: () => api.get('/parking/slots/available/'),
  getOccupied: () => api.get('/parking/slots/occupied/'),
  updateSlot: (id: number, data: any) => api.patch(`/parking/slots/${id}/`, data),
};