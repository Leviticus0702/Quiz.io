import config from '../config/index.js';

/**
 * Simple ApiClient setup to handle interceptors, auth tokens, and error handling.
 * This class is modeled on axios features but uses native fetch under the hood.
 */
class ApiClient {
  constructor(baseURL = '', defaultHeaders = {}) {
    this.baseURL = baseURL.endsWith('/') ? baseURL.slice(0, -1) : baseURL;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      ...defaultHeaders
    };
    // List of interceptors (~middleware)
    this.interceptors = {
      request: [],
      response: []
    };
  }

  // Add request interceptor
  addRequestInterceptor(interceptor) {
    this.interceptors.request.push(interceptor);
  }

  // Add response interceptor
  addResponseInterceptor(interceptor) {
    this.interceptors.response.push(interceptor);
  }

  // Set authorization token when sending requests
  setAuthToken(token) {
    if (token) {
      this.defaultHeaders.Authorization = `Bearer ${token}`;
    } else {
      delete this.defaultHeaders.Authorization;
    }
  }

  // Build full URL for if endpoint is not absolute
  buildURL(endpoint) {
    if (endpoint.startsWith('http')) {
      return endpoint; // Full URL provided
    }
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    return `${this.baseURL}${cleanEndpoint}`;
  }

  // Apply request interceptors
  async applyRequestInterceptors(config) {
    let modifiedConfig = { ...config };
    
    for (const interceptor of this.interceptors.request) {
      try {
        modifiedConfig = await interceptor(modifiedConfig);
      } catch (error) {
        console.error('Request interceptor error:', error);
      }
    }
    
    return modifiedConfig;
  }

  // Apply response interceptors
  async applyResponseInterceptors(response) {
    let modifiedResponse = response;
    
    for (const interceptor of this.interceptors.response) {
      try {
        modifiedResponse = await interceptor(modifiedResponse);
      } catch (error) {
        console.error('Response interceptor error:', error);
      }
    }
    
    return modifiedResponse;
  }

  // Main request method
  async request(config) {
    try {
      // Apply request interceptors
      const finalConfig = await this.applyRequestInterceptors(config);
      
      // Setup query params and headers
      const url = this.buildURL(finalConfig.url);
      const headers = { ...this.defaultHeaders, ...finalConfig.headers };
      
      // Prepare fetch options
      const fetchOptions = {
        method: finalConfig.method?.toUpperCase() || 'GET',
        headers,
        ...finalConfig.options
      };

      // Add body for non-GET requests
      if (finalConfig.data && !['GET', 'HEAD'].includes(fetchOptions.method)) {
        if (headers['Content-Type']?.includes('application/json')) {
          fetchOptions.body = JSON.stringify(finalConfig.data);
        } else if (finalConfig.data instanceof FormData) {
          fetchOptions.body = finalConfig.data;
          // Remove Content-Type to let browser set it with boundary
          delete fetchOptions.headers['Content-Type'];
        } else {
          fetchOptions.body = finalConfig.data;
        }
      }

      // Add query parameters for GET requests
      if (finalConfig.params && fetchOptions.method === 'GET') {
        const urlWithParams = new URL(url);
        Object.entries(finalConfig.params).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            urlWithParams.searchParams.append(key, value);
          }
        });
        fetchOptions.url = urlWithParams.toString();
      }

      // Make the request (native fetch)
      const response = await fetch(fetchOptions.url || url, fetchOptions);
      
      // Parse response
      let data;
      const contentType = response.headers.get('content-type');
      
      if (contentType?.includes('application/json')) {
        data = await response.json();
      } else if (contentType?.includes('text/')) {
        data = await response.text();
      } else {
        data = await response.blob();
      }

      // Create axios-like response object
      const apiResponse = {
        data,
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        config: finalConfig,
        request: response
      };

      // Apply response interceptors
      const finalResponse = await this.applyResponseInterceptors(apiResponse);

      // Handle non-2xx status codes
      // Puts error into a set format
      if (!response.ok) {
        const error = new Error(`HTTP Error ${response.status}: ${response.statusText}`);
        error.response = finalResponse;
        error.status = response.status;
        error.statusText = response.statusText;
        throw error;
      }

      return finalResponse;

    } catch (error) {
      // Handle network errors
      if (!error.response) {
        error.message = `Network Error: ${error.message}`;
      }
      throw error;
    }
  }

  // HTTP method shortcuts (axios-like) (easy to use)
  async get(url, config = {}) {
    return this.request({ ...config, method: 'GET', url });
  }

  async post(url, data = null, config = {}) {
    return this.request({ ...config, method: 'POST', url, data });
  }

  async put(url, data = null, config = {}) {
    return this.request({ ...config, method: 'PUT', url, data });
  }

  async patch(url, data = null, config = {}) {
    return this.request({ ...config, method: 'PATCH', url, data });
  }

  async delete(url, config = {}) {
    return this.request({ ...config, method: 'DELETE', url });
  }

  async head(url, config = {}) {
    return this.request({ ...config, method: 'HEAD', url });
  }

  async options(url, config = {}) {
    return this.request({ ...config, method: 'OPTIONS', url });
  }
}

// Create default instance
const apiClient = new ApiClient(config.apiUrl);

// Add common interceptors
apiClient.addRequestInterceptor((config) => {
  // Add auth token from localStorage if available (if auth token in localStorage)
  const token = localStorage.getItem('authToken');
  if (token && !config.headers?.Authorization) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`
    };
  }
  
  // Log requests in development
  if (import.meta.env.DEV) {
    console.log(`${config.method?.toUpperCase() || 'GET'} ${config.url}`, config.data);
  }
  
  return config;
});

apiClient.addResponseInterceptor((response) => {
  // Log responses in development
  if (import.meta.env.DEV) {
    console.log(`${response.status} ${response.config.url}`, response.data);
  }
  
  // Handle auth errors globally (if status unauthorised)
  if (response.status === 401) {
    localStorage.removeItem('authToken');
    // You could also redirect to login page here
    console.warn('Authentication expired');
  }
  
  return response;
});

export default apiClient;

// Named exports for convenience
export { ApiClient };