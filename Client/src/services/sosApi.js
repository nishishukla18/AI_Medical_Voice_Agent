import axios from 'axios';

// Works whether VITE_API_URL is "http://localhost:5000" or "http://localhost:5000/api"
const RAW = import.meta.env.VITE_API_URL || 'http://localhost:5000'; // set to your server's port (PORT in Server/.env)
const BASE = `${RAW.replace(/\/+$/, '').replace(/\/api$/, '')}/api`;
const api = axios.create({ baseURL: `${BASE}/sos`, withCredentials: true }); // login cookie is sent automatically

export const getHelplines = (country) => api.get('/helplines', { params: { country } }).then((r) => r.data);
export const getContacts = () => api.get('/contacts').then((r) => r.data);
export const addContact = (data) => api.post('/contacts', data).then((r) => r.data);
export const removeContact = (id) => api.delete(`/contacts/${id}`).then((r) => r.data);
export const triggerSOS = (payload) => api.post('/trigger', payload).then((r) => r.data);
export const resolveSOS = (id) => api.patch(`/${id}/resolve`).then((r) => r.data);