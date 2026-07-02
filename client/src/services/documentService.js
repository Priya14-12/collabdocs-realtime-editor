import axios from 'axios';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${SERVER_URL}/api`,
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
});

export const fetchDocument = async (roomId) => {
  const response = await api.get(`/documents/${roomId}`);
  return response.data;
};

export const saveDocument = async (roomId, content) => {
  const response = await api.post(`/documents/${roomId}`, { content });
  return response.data;
};
