import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG, API_ENDPOINTS, DEFAULT_HEADERS, HTTP_STATUS, API_MESSAGES } from '../constants/api';

// Create axios instance with default configuration
const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: DEFAULT_HEADERS,
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.warn('Failed to get auth token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling and token refresh
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized errors
    if (error.response?.status === HTTP_STATUS.UNAUTHORIZED && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Try to refresh the token
        const refreshToken = await AsyncStorage.getItem('refresh_token');
        if (refreshToken) {
          const response = await axios.post(
            `${API_CONFIG.BASE_URL}${API_ENDPOINTS.AUTH.REFRESH}`,
            { refreshToken },
            { headers: { ...DEFAULT_HEADERS } }
          );

          if (response.data.success) {
            // Save new tokens
            await AsyncStorage.setItem('auth_token', response.data.data.accessToken);
            if (response.data.data.refreshToken) {
              await AsyncStorage.setItem('refresh_token', response.data.data.refreshToken);
            }

            // Retry original request with new token
            originalRequest.headers.Authorization = `Bearer ${response.data.data.accessToken}`;
            return apiClient(originalRequest);
          }
        }
      } catch (refreshError) {
        console.warn('Token refresh failed:', refreshError);
        // Clear tokens and redirect to login
        await AsyncStorage.multiRemove(['auth_token', 'refresh_token', 'user_data']);
        // You can emit an event here to notify the app to redirect to login
      }
    }

    return Promise.reject(error);
  }
);

// API Service Class
class ApiService {
  constructor() {
    this.client = apiClient;
  }

  // Generic request method with retry logic
  async request(config, retryCount = 0) {
    try {
      const response = await this.client(config);
      return response.data;
    } catch (error) {
      if (retryCount < API_CONFIG.MAX_RETRIES && this.shouldRetry(error)) {
        await this.delay(API_CONFIG.RETRY_DELAY * Math.pow(2, retryCount));
        return this.request(config, retryCount + 1);
      }
      throw this.handleError(error);
    }
  }

  // Helper method to determine if request should be retried
  shouldRetry(error) {
    return (
      !error.response ||
      error.response.status >= 500 ||
      error.code === 'ECONNABORTED' ||
      error.message.includes('timeout')
    );
  }

  // Helper method to add delay
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Error handler
  handleError(error) {
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      return {
        success: false,
        status,
        message: data?.message || this.getStatusMessage(status),
        errors: data?.errors || [],
        timestamp: new Date().toISOString(),
      };
    } else if (error.request) {
      // Request was made but no response received
      return {
        success: false,
        status: 0,
        message: API_MESSAGES.NETWORK_ERROR,
        errors: [],
        timestamp: new Date().toISOString(),
      };
    } else {
      // Something else happened
      return {
        success: false,
        status: 0,
        message: error.message || API_MESSAGES.ERROR,
        errors: [],
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Get status message based on HTTP status code
  getStatusMessage(status) {
    switch (status) {
      case HTTP_STATUS.BAD_REQUEST:
        return API_MESSAGES.VALIDATION_ERROR;
      case HTTP_STATUS.UNAUTHORIZED:
        return API_MESSAGES.UNAUTHORIZED;
      case HTTP_STATUS.FORBIDDEN:
        return 'Access forbidden';
      case HTTP_STATUS.NOT_FOUND:
        return API_MESSAGES.NOT_FOUND;
      case HTTP_STATUS.CONFLICT:
        return 'Resource conflict';
      case HTTP_STATUS.UNPROCESSABLE_ENTITY:
        return API_MESSAGES.VALIDATION_ERROR;
      case HTTP_STATUS.INTERNAL_SERVER_ERROR:
        return API_MESSAGES.SERVER_ERROR;
      case HTTP_STATUS.SERVICE_UNAVAILABLE:
        return 'Service temporarily unavailable';
      default:
        return API_MESSAGES.ERROR;
    }
  }

  // Authentication Methods
  async register(userData) {
    return this.request({
      method: 'POST',
      url: API_ENDPOINTS.AUTH.REGISTER,
      data: userData,
    });
  }

  async login(credentials) {
    const response = await this.request({
      method: 'POST',
      url: API_ENDPOINTS.AUTH.LOGIN,
      data: credentials,
    });

    // Save tokens if login successful
    if (response.success && response.data) {
      await AsyncStorage.setItem('auth_token', response.data.accessToken);
      if (response.data.refreshToken) {
        await AsyncStorage.setItem('refresh_token', response.data.refreshToken);
      }
      if (response.data.user) {
        await AsyncStorage.setItem('user_data', JSON.stringify(response.data.user));
      }
    }

    return response;
  }

  async logout() {
    try {
      await this.request({
        method: 'POST',
        url: API_ENDPOINTS.AUTH.LOGOUT,
      });
    } catch (error) {
      console.warn('Logout request failed:', error);
    } finally {
      // Clear local storage regardless of API response
      await AsyncStorage.multiRemove(['auth_token', 'refresh_token', 'user_data']);
    }
  }

  async verifyEmail(token) {
    return this.request({
      method: 'POST',
      url: API_ENDPOINTS.AUTH.VERIFY_EMAIL,
      data: { token },
    });
  }

  async forgotPassword(email) {
    return this.request({
      method: 'POST',
      url: API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
      data: { email },
    });
  }

  async resetPassword(token, newPassword) {
    return this.request({
      method: 'POST',
      url: API_ENDPOINTS.AUTH.RESET_PASSWORD,
      data: { token, newPassword },
    });
  }

  async googleAuth(idToken) {
    const response = await this.request({
      method: 'POST',
      url: API_ENDPOINTS.AUTH.GOOGLE,
      data: { idToken },
    });

    // Save tokens if auth successful
    if (response.success && response.data) {
      await AsyncStorage.setItem('auth_token', response.data.accessToken);
      if (response.data.refreshToken) {
        await AsyncStorage.setItem('refresh_token', response.data.refreshToken);
      }
      if (response.data.user) {
        await AsyncStorage.setItem('user_data', JSON.stringify(response.data.user));
      }
    }

    return response;
  }

  // User Methods
  async getUserProfile() {
    return this.request({
      method: 'GET',
      url: API_ENDPOINTS.USERS.PROFILE,
    });
  }

  async updateUserProfile(profileData) {
    return this.request({
      method: 'PUT',
      url: API_ENDPOINTS.USERS.UPDATE_PROFILE,
      data: profileData,
    });
  }

  async updateUserPreferences(preferences) {
    return this.request({
      method: 'PUT',
      url: API_ENDPOINTS.USERS.PREFERENCES,
      data: preferences,
    });
  }

  async uploadAvatar(imageData) {
    const formData = new FormData();
    formData.append('avatar', imageData);

    return this.request({
      method: 'POST',
      url: API_ENDPOINTS.USERS.UPLOAD_AVATAR,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  }

  async getPointsHistory(page = 1, limit = 20) {
    return this.request({
      method: 'GET',
      url: API_ENDPOINTS.USERS.POINTS_HISTORY,
      params: { page, limit },
    });
  }

  async redeemPoints(redemptionData) {
    return this.request({
      method: 'POST',
      url: API_ENDPOINTS.USERS.POINTS_REDEEM,
      data: redemptionData,
    });
  }

  // Restaurant Methods
  async getNearbyRestaurants(lat, lng, radius = 5, filters = {}) {
    return this.request({
      method: 'GET',
      url: API_ENDPOINTS.RESTAURANTS.NEARBY,
      params: { lat, lng, radius, ...filters },
    });
  }

  async getRestaurantDetails(restaurantId) {
    return this.request({
      method: 'GET',
      url: API_ENDPOINTS.RESTAURANTS.DETAILS(restaurantId),
    });
  }

  async getRestaurantOffers(restaurantId) {
    return this.request({
      method: 'GET',
      url: API_ENDPOINTS.RESTAURANTS.OFFERS(restaurantId),
    });
  }

  async toggleRestaurantFavorite(restaurantId) {
    return this.request({
      method: 'POST',
      url: API_ENDPOINTS.RESTAURANTS.FAVORITE(restaurantId),
    });
  }

  async checkInRestaurant(restaurantId, locationData) {
    return this.request({
      method: 'POST',
      url: API_ENDPOINTS.RESTAURANTS.CHECKIN(restaurantId),
      data: locationData,
    });
  }

  // Offer Methods
  async getNearbyOffers(lat, lng, radius = 5, filters = {}) {
    return this.request({
      method: 'GET',
      url: API_ENDPOINTS.OFFERS.NEARBY,
      params: { lat, lng, radius, ...filters },
    });
  }

  async getOfferDetails(offerId) {
    return this.request({
      method: 'GET',
      url: API_ENDPOINTS.OFFERS.DETAILS(offerId),
    });
  }

  async redeemOffer(offerId) {
    return this.request({
      method: 'POST',
      url: API_ENDPOINTS.OFFERS.REDEEM(offerId),
    });
  }

  async saveOffer(offerId) {
    return this.request({
      method: 'POST',
      url: API_ENDPOINTS.OFFERS.SAVE(offerId),
    });
  }

  async getUserOfferHistory(page = 1, limit = 20) {
    return this.request({
      method: 'GET',
      url: API_ENDPOINTS.OFFERS.USER_HISTORY,
      params: { page, limit },
    });
  }

  // Payment Methods
  async getPaymentMethods() {
    return this.request({
      method: 'GET',
      url: API_ENDPOINTS.PAYMENTS.METHODS,
    });
  }

  async purchasePoints(pointsData) {
    return this.request({
      method: 'POST',
      url: API_ENDPOINTS.PAYMENTS.PURCHASE_POINTS,
      data: pointsData,
    });
  }

  async getPaymentHistory(page = 1, limit = 20) {
    return this.request({
      method: 'GET',
      url: API_ENDPOINTS.PAYMENTS.HISTORY,
      params: { page, limit },
    });
  }

  // Notification Methods
  async getNotifications(page = 1, limit = 20) {
    return this.request({
      method: 'GET',
      url: API_ENDPOINTS.NOTIFICATIONS.LIST,
      params: { page, limit },
    });
  }

  async markNotificationRead(notificationId) {
    return this.request({
      method: 'PUT',
      url: API_ENDPOINTS.NOTIFICATIONS.MARK_READ(notificationId),
    });
  }

  async updateNotificationSettings(settings) {
    return this.request({
      method: 'PUT',
      url: API_ENDPOINTS.NOTIFICATIONS.SETTINGS,
      data: settings,
    });
  }

  // Health Check
  async healthCheck() {
    return this.request({
      method: 'GET',
      url: API_ENDPOINTS.HEALTH,
    });
  }

  // Utility Methods
  async uploadFile(file, endpoint, onProgress) {
    const formData = new FormData();
    formData.append('file', file);

    return this.request({
      method: 'POST',
      url: endpoint,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: onProgress,
    });
  }

  // Cancel ongoing requests
  cancelRequest(source) {
    if (source) {
      source.cancel('Request cancelled');
    }
  }

  // Create cancel token source
  createCancelToken() {
    return axios.CancelToken.source();
  }
}

// Create and export singleton instance
const apiService = new ApiService();
export default apiService;

// Export the class for testing purposes
export { ApiService };

