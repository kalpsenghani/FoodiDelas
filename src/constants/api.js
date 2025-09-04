// API Configuration for FoodiDeals Backend
export const API_CONFIG = {
  // Base URL for the backend
  BASE_URL: __DEV__ 
    ? 'http://localhost:5000'  // Development
    : 'https://your-production-domain.com', // Production - update this
  
  // API Version
  API_VERSION: 'v1',
  
  // Timeout for API requests (in milliseconds)
  TIMEOUT: 30000,
  
  // Retry configuration
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000,
};

// API Endpoints
export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    REGISTER: '/api/auth/register',
    LOGIN: '/api/auth/login',
    LOGOUT: '/api/auth/logout',
    REFRESH: '/api/auth/refresh',
    VERIFY_EMAIL: '/api/auth/verify-email',
    FORGOT_PASSWORD: '/api/auth/forgot-password',
    RESET_PASSWORD: '/api/auth/reset-password',
    GOOGLE: '/api/auth/google',
  },
  
  // Users
  USERS: {
    PROFILE: '/api/users/profile',
    UPDATE_PROFILE: '/api/users/profile',
    PREFERENCES: '/api/users/preferences',
    UPLOAD_AVATAR: '/api/users/upload-avatar',
    POINTS_HISTORY: '/api/users/points/history',
    POINTS_REDEEM: '/api/users/points/redeem',
  },
  
  // Restaurants
  RESTAURANTS: {
    NEARBY: '/api/restaurants/nearby',
    DETAILS: (id) => `/api/restaurants/${id}`,
    OFFERS: (id) => `/api/restaurants/${id}/offers`,
    FAVORITE: (id) => `/api/restaurants/${id}/favorite`,
    CHECKIN: (id) => `/api/restaurants/${id}/checkin`,
  },
  
  // Offers
  OFFERS: {
    NEARBY: '/api/offers/nearby',
    DETAILS: (id) => `/api/offers/${id}`,
    REDEEM: (id) => `/api/offers/${id}/redeem`,
    SAVE: (id) => `/api/offers/${id}/save`,
    USER_HISTORY: '/api/offers/user/history',
  },
  
  // Payments
  PAYMENTS: {
    METHODS: '/api/payments/methods',
    PURCHASE_POINTS: '/api/payments/purchase-points',
    SUBSCRIPTIONS: '/api/payments/subscriptions',
    HISTORY: '/api/payments/history',
  },
  
  // Notifications
  NOTIFICATIONS: {
    LIST: '/api/notifications',
    MARK_READ: (id) => `/api/notifications/${id}/read`,
    SETTINGS: '/api/notifications/settings',
  },
  
  // Health Check
  HEALTH: '/health',
  
  // API Documentation
  DOCS: '/api-docs',
};

// WebSocket/Socket.IO Configuration
export const SOCKET_CONFIG = {
  URL: __DEV__ 
    ? 'http://localhost:5000'  // Development
    : 'https://your-production-domain.com', // Production - update this
  
  OPTIONS: {
    transports: ['websocket', 'polling'],
    autoConnect: false,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  },
};

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
};

// API Response Messages
export const API_MESSAGES = {
  SUCCESS: 'Success',
  ERROR: 'Error',
  VALIDATION_ERROR: 'Validation Error',
  UNAUTHORIZED: 'Unauthorized access',
  NOT_FOUND: 'Resource not found',
  SERVER_ERROR: 'Internal server error',
  NETWORK_ERROR: 'Network error',
  TIMEOUT_ERROR: 'Request timeout',
};

// Default Headers
export const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
  'User-Agent': 'FoodiDeals-Mobile-App',
};

// File Upload Configuration
export const UPLOAD_CONFIG = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
  COMPRESSION_QUALITY: 0.8,
  MAX_DIMENSIONS: {
    width: 1920,
    height: 1080,
  },
};

export default {
  API_CONFIG,
  API_ENDPOINTS,
  SOCKET_CONFIG,
  HTTP_STATUS,
  API_MESSAGES,
  DEFAULT_HEADERS,
  UPLOAD_CONFIG,
};

