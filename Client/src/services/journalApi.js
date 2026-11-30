// npm i axios
import axios from 'axios';

// Works whether VITE_API_URL is "http://localhost:5000" or "http://localhost:5000/api"
const RAW = import.meta.env.VITE_API_URL || 'http://localhost:5000'; // set to your server's port (PORT in Server/.env)
const BASE = `${RAW.replace(/\/+$/, '').replace(/\/api$/, '')}/api`;
const api = axios.create({ baseURL: `${BASE}/journal`, withCredentials: true }); // login cookie is sent automatically

// The unlock token lives only in memory: refreshing the page locks the journal again.
let journalToken = null;
let onLocked = () => {};

export const setOnLocked = (fn) => { onLocked = fn; };
export const clearJournalToken = () => { journalToken = null; };

api.interceptors.request.use((config) => {
  if (journalToken) config.headers['x-journal-token'] = journalToken;
  return config;
});

// Server says the journal is locked (or the unlock token expired)
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 423) {
      journalToken = null;
      onLocked();
    }
    return Promise.reject(err);
  }
);

const data = (r) => r.data;

// Lock
export const getLockStatus = () => api.get('/lock/status').then(data);
export const setLock = (pin, currentPin) => api.post('/lock/set', { pin, currentPin }).then(data);
export const removeLock = (pin) => api.post('/lock/remove', { pin }).then(data);
export const unlock = async (pin) => {
  const res = await api.post('/lock/unlock', { pin }).then(data);
  journalToken = res.token;
  return res;
};

// Entries
export const getPrompts = () => api.get('/prompts').then(data);
export const listEntries = (page = 1) => api.get('/entries', { params: { page } }).then(data);
export const getEntry = (id) => api.get(`/entries/${id}`).then(data);
export const createEntry = (body) => api.post('/entries', body).then(data);
export const updateEntry = (id, body) => api.put(`/entries/${id}`, body).then(data);
export const deleteEntry = (id) => api.delete(`/entries/${id}`).then(data);
export const reflectOnEntry = (id) => api.post(`/entries/${id}/reflect`, { consent: true }).then(data);