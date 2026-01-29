const getApiBase = () => {
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  // Remove trailing slash if present
  const cleanUrl = baseUrl.replace(/\/$/, '');
  // Ensure /api is appended only once
  return cleanUrl.endsWith('/api') ? cleanUrl : `${cleanUrl}/api`;
};

const API_BASE = getApiBase();

console.log('API Base URL:', API_BASE); // Debug log
// onst API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'; 

// const API_BASE = getServerUrl() + '/api';
console.log('API Base URL:', API_BASE); // Debug log

// Helper function to get auth headers
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

export const login = async (username, password) => {
  console.log('Login URL:', `${API_BASE}/users/login`);
  
  const response = await fetch(`${API_BASE}/users/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ username, password })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Login failed');
  }

  const data = await response.json();
  
  // Store token if present
  if (data.token) {
    localStorage.setItem('token', data.token);
  }
  
  return data;
};

export const signup = async (username, email, password) => {
  console.log('Signup URL:', `${API_BASE}/users/register`);
  
  const response = await fetch(`${API_BASE}/users/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ username, email, password })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Signup failed');
  }

  const data = await response.json();
  
  // Store token if present
  if (data.token) {
    localStorage.setItem('token', data.token);
  }
  
  return data;
};

export const logout = async () => {
  const response = await fetch(`${API_BASE}/users/logout`, {
    method: 'POST',
    headers: getAuthHeaders(),
    credentials: 'include'
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Logout failed');
  }

  // Remove token from localStorage
  localStorage.removeItem('token');
  return response.json();
};

export const getCurrentUser = async () => {
  const response = await fetch(`${API_BASE}/users/me`, {
    method: 'GET',
    headers: getAuthHeaders(),
    credentials: 'include'
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to get current user');
  }

  return response.json();
};

export const getProfile = async () => {
  const response = await fetch(`${API_BASE}/users/profile`, {
    method: 'GET',
    headers: getAuthHeaders(),
    credentials: 'include'
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to get profile');
  }

  return response.json();
};

// Alias for getUserProfile (used by UserStats component)
export const getUserProfile = getProfile;

export const getMyMatches = async () => {
  const response = await fetch(`${API_BASE}/users/matches`, {
    method: 'GET',
    headers: getAuthHeaders(),
    credentials: 'include'
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to get match history');
  }

  return response.json();
};

export const isLoggedIn = async () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) return false;
    
    await getCurrentUser();
    return true;
  } catch (error) {
    localStorage.removeItem('token');
    return false;
  }
};

/**
 * Create a new match with invited players
 */
export const createMatch = async (matchData) => {
  try {
    const token = localStorage.getItem('token');
    console.log('Creating match with URL:', `${API_BASE}/matches`);
    console.log('Match data:', matchData);
    
    const response = await fetch(`${API_BASE}/matches`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      credentials: 'include',
      body: JSON.stringify(matchData)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create match');
    }

    const result = await response.json();
    console.log('Match created successfully:', result);
    return result;
  } catch (error) {
    console.error('Create match error:', error);
    throw error;
  }
};

/**
 * Get available matches for current user (invited matches)
 */
export const getAvailableMatches = async () => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/matches/available`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      credentials: 'include'
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to get available matches');
    }

    return await response.json();
  } catch (error) {
    console.error('Get available matches error:', error);
    throw error;
  }
};

/**
 * Get match details
 */
export const getMatch = async (matchId) => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/matches/${matchId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      credentials: 'include'
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to get match');
    }

    return await response.json();
  } catch (error) {
    console.error('Get match error:', error);
    throw error;
  }
};

/**
 * Get all users (for inviting to matches and online users list)
 */
export const getAvailableUsers = async () => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/users`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      credentials: 'include'
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to get users');
    }

    return await response.json();
  } catch (error) {
    console.error('Get users error:', error);
    throw error;
  }
};

// Alias for getAllUsers (used by OnlineUsers component)
export const getAllUsers = getAvailableUsers;

/**
 * Get user's match history
 */
export const getUserMatches = async () => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/users/matches`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      credentials: 'include'
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to get matches');
    }

    return await response.json();
  } catch (error) {
    console.error('Get user matches error:', error);
    throw error;
  }
};

/**
 * Get leaderboard with optional filter
 */
export const getLeaderboard = async (filter = 'none', type = 'accumulated') => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/users/getLeaderboard?filter=${filter}&type=${type}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      credentials: 'include'
    });

    if (!response.ok) {
      throw new Error('Failed to fetch leaderboard');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    throw error;
  }
};

export const updateAvatar = async (avatarIndex, skinIndex) => {
  const avatarSkinRef = `avatar=${avatarIndex};skin=${skinIndex}`;
  const response = await fetch(`${API_BASE}/users/avatar`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    credentials: 'include',
    body: JSON.stringify({ avatarSkinRef })
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to update avatar');
  }
  return response.json();
};

// Admin APIs
export const adminListQuestions = async (search = '') => {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  const response = await fetch(`${API_BASE}/admin/questions?${params.toString()}`, {
    method: 'GET',
    headers: getAuthHeaders(),
    credentials: 'include'
  });
  if (!response.ok) throw new Error('Failed to fetch questions');
  return response.json();
};

export const adminUpdateQuestion = async (id, payload) => {
  const response = await fetch(`${API_BASE}/admin/questions/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    credentials: 'include',
    body: JSON.stringify(payload)
  });
  if (!response.ok) throw new Error('Failed to update question');
  return response.json();
};

export const adminDeleteQuestion = async (id) => {
  const response = await fetch(`${API_BASE}/admin/questions/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
    credentials: 'include'
  });
  if (!response.ok) throw new Error('Failed to delete question');
  return response.json();
};

export const adminListCategories = async (search = '') => {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  const response = await fetch(`${API_BASE}/admin/categories?${params.toString()}`, {
    method: 'GET',
    headers: getAuthHeaders(),
    credentials: 'include'
  });
  if (!response.ok) throw new Error('Failed to fetch categories');
  return response.json();
};

export const adminListMatches = async (search = '') => {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  const response = await fetch(`${API_BASE}/admin/matches?${params.toString()}`, {
    method: 'GET',
    headers: getAuthHeaders(),
    credentials: 'include'
  });
  if (!response.ok) throw new Error('Failed to fetch matches');
  return response.json();
};

export const adminRunScraper = async (amount = 30) => {
  const response = await fetch(`${API_BASE}/admin/scrape`, {
    method: 'POST',
    headers: { ...getAuthHeaders(), 'X-Admin': 'true' },
    credentials: 'include',
    body: JSON.stringify({ amount })
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to run scraper');
  }
  return response.json();
};