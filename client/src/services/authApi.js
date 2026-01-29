import apiClient from './apiClient';

export const login  = async (username, password) => {
  return apiClient.post('/users/login', { username, password });
}

export const registerUser = async (username, email, password) => {
  return apiClient.post('/users/register', { username, email, password });
}

export const logout = async () => {
  return apiClient.post('/users/logout').then(() => {
    localStorage.removeItem('authToken');
  });
};
