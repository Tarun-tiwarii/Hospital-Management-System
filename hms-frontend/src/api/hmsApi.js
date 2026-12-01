import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:8081',
  headers: {
    'Content-Type': 'application/json',
  },
});

const toArray = (data) => (Array.isArray(data) ? data : []);

export const patientApi = {
  getAll: () => apiClient.get('/AllPatiant').then((res) => toArray(res.data)),
  add: (payload) => apiClient.post('/AddPatiant', payload).then((res) => res.data),
  update: (id, payload) =>
    apiClient.put(`/UpdatePatiant/${id}`, payload).then((res) => res.data),
  remove: (id) =>
    apiClient.delete(`/DeletePatiant/${id}`).then((res) => res.data),
};

export const doctorApi = {
  getAll: () => apiClient.get('/AllDoctor').then((res) => toArray(res.data)),
  add: (payload) => apiClient.post('/AddDoctor', payload).then((res) => res.data),
  update: (id, payload) =>
    apiClient.put(`/UpdateDoctor/${id}`, payload).then((res) => res.data),
  remove: (id) =>
    apiClient.delete(`/DeleteDoctor/${id}`).then((res) => res.data),
};

export const appointmentApi = {
  getAll: () => apiClient.get('/AllAppoinment').then((res) => toArray(res.data)),
  add: (payload) =>
    apiClient.post('/AddAppoinment', payload).then((res) => res.data),
  update: (id, payload) =>
    apiClient.put(`/UpdateAppoinment/${id}`, payload).then((res) => res.data),
  remove: (id) =>
    apiClient.delete(`/DeleteAppoinment/${id}`).then((res) => res.data),
};

export const billApi = {
  getAll: () => apiClient.get('/AllBill').then((res) => toArray(res.data)),
  add: (payload) => apiClient.post('/AddBill', payload).then((res) => res.data),
  update: (id, payload) =>
    apiClient.put(`/UpdateBill/${id}`, payload).then((res) => res.data),
  remove: (id) =>
    apiClient.delete(`/DeleteBill/${id}`).then((res) => res.data),
};

export default apiClient;
