import axios from 'axios';

// Create Axios instance with base URL from environment variable
// Fallback to localhost:8080 if not set
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request Interceptor: Attach JWT Token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response Interceptor: Handle Global Errors (401 Unauthorized)
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response && error.response.status === 401) {
            // Token expired or invalid
            localStorage.removeItem('token');
            // Redirect to login page
            // Note: window.location is used here because navigate hook isn't available outside React components
            if (!window.location.pathname.startsWith('/auth')) {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
