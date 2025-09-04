import { io } from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SOCKET_CONFIG } from '../constants/api';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.eventListeners = new Map();
    this.connectionPromise = null;
  }

  // Initialize socket connection
  async initialize() {
    try {
      // Get auth token
      const token = await AsyncStorage.getItem('auth_token');
      
      // Create socket instance
      this.socket = io(SOCKET_CONFIG.URL, {
        ...SOCKET_CONFIG.OPTIONS,
        auth: {
          token: token || null,
        },
        extraHeaders: {
          'Authorization': token ? `Bearer ${token}` : '',
        },
      });

      // Setup event listeners
      this.setupEventListeners();
      
      // Connect to socket
      await this.connect();
      
      return true;
    } catch (error) {
      console.error('Failed to initialize socket:', error);
      return false;
    }
  }

  // Connect to socket
  async connect() {
    if (this.connectionPromise) {
      return this.connectionPromise;
    }

    this.connectionPromise = new Promise((resolve, reject) => {
      if (!this.socket) {
        reject(new Error('Socket not initialized'));
        return;
      }

      // Connection timeout
      const connectionTimeout = setTimeout(() => {
        reject(new Error('Connection timeout'));
      }, 10000);

      // Connect event
      this.socket.on('connect', () => {
        clearTimeout(connectionTimeout);
        this.isConnected = true;
        this.reconnectAttempts = 0;
        console.log('Socket connected:', this.socket.id);
        resolve(true);
      });

      // Connect error event
      this.socket.on('connect_error', (error) => {
        clearTimeout(connectionTimeout);
        console.error('Socket connection error:', error);
        this.isConnected = false;
        reject(error);
      });

      // Connect manually
      this.socket.connect();
    });

    return this.connectionPromise;
  }

  // Disconnect from socket
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.isConnected = false;
      this.connectionPromise = null;
      console.log('Socket disconnected');
    }
  }

  // Setup event listeners
  setupEventListeners() {
    if (!this.socket) return;

    // Disconnect event
    this.socket.on('disconnect', (reason) => {
      this.isConnected = false;
      console.log('Socket disconnected:', reason);
      
      if (reason === 'io server disconnect') {
        // Server disconnected, try to reconnect
        this.socket.connect();
      }
    });

    // Reconnect events
    this.socket.on('reconnect', (attemptNumber) => {
      this.isConnected = true;
      this.reconnectAttempts = 0;
      console.log('Socket reconnected after', attemptNumber, 'attempts');
    });

    this.socket.on('reconnect_attempt', (attemptNumber) => {
      this.reconnectAttempts = attemptNumber;
      console.log('Socket reconnection attempt:', attemptNumber);
    });

    this.socket.on('reconnect_error', (error) => {
      console.error('Socket reconnection error:', error);
    });

    this.socket.on('reconnect_failed', () => {
      console.error('Socket reconnection failed after', this.maxReconnectAttempts, 'attempts');
    });

    // Authentication events
    this.socket.on('auth_success', (data) => {
      console.log('Socket authentication successful:', data);
    });

    this.socket.on('auth_error', (error) => {
      console.error('Socket authentication error:', error);
      // Clear invalid token and redirect to login
      this.handleAuthError();
    });

    // Custom event listeners
    this.setupCustomEventListeners();
  }

  // Setup custom event listeners for app-specific events
  setupCustomEventListeners() {
    if (!this.socket) return;

    // New offer in user's area
    this.socket.on('new_offer', (data) => {
      console.log('New offer received:', data);
      this.emitEvent('new_offer', data);
    });

    // Offer updated
    this.socket.on('offer_updated', (data) => {
      console.log('Offer updated:', data);
      this.emitEvent('offer_updated', data);
    });

    // Points earned
    this.socket.on('points_earned', (data) => {
      console.log('Points earned:', data);
      this.emitEvent('points_earned', data);
    });

    // Achievement unlocked
    this.socket.on('achievement_unlocked', (data) => {
      console.log('Achievement unlocked:', data);
      this.emitEvent('achievement_unlocked', data);
    });

    // New notification
    this.socket.on('new_notification', (data) => {
      console.log('New notification:', data);
      this.emitEvent('new_notification', data);
    });

    // Restaurant status change
    this.socket.on('restaurant_status_change', (data) => {
      console.log('Restaurant status changed:', data);
      this.emitEvent('restaurant_status_change', data);
    });

    // Location-based offers
    this.socket.on('location_offers', (data) => {
      console.log('Location-based offers:', data);
      this.emitEvent('location_offers', data);
    });

    // Chat messages (if implementing chat feature)
    this.socket.on('chat_message', (data) => {
      console.log('Chat message received:', data);
      this.emitEvent('chat_message', data);
    });

    // System maintenance
    this.socket.on('system_maintenance', (data) => {
      console.log('System maintenance notification:', data);
      this.emitEvent('system_maintenance', data);
    });
  }

  // Join location-based room
  joinLocationRoom(lat, lng, radius = 5) {
    if (!this.socket || !this.isConnected) {
      console.warn('Socket not connected, cannot join location room');
      return false;
    }

    try {
      this.socket.emit('join_location_room', {
        latitude: lat,
        longitude: lng,
        radius: radius,
      });
      console.log('Joined location room:', { lat, lng, radius });
      return true;
    } catch (error) {
      console.error('Failed to join location room:', error);
      return false;
    }
  }

  // Leave location-based room
  leaveLocationRoom() {
    if (!this.socket || !this.isConnected) {
      return false;
    }

    try {
      this.socket.emit('leave_location_room');
      console.log('Left location room');
      return true;
    } catch (error) {
      console.error('Failed to leave location room:', error);
      return false;
    }
  }

  // Update user location
  updateLocation(lat, lng) {
    if (!this.socket || !this.isConnected) {
      return false;
    }

    try {
      this.socket.emit('update_location', {
        latitude: lat,
        longitude: lng,
        timestamp: new Date().toISOString(),
      });
      return true;
    } catch (error) {
      console.error('Failed to update location:', error);
      return false;
    }
  }

  // Send chat message
  sendChatMessage(message, recipientId) {
    if (!this.socket || !this.isConnected) {
      return false;
    }

    try {
      this.socket.emit('chat_message', {
        message,
        recipientId,
        timestamp: new Date().toISOString(),
      });
      return true;
    } catch (error) {
      console.error('Failed to send chat message:', error);
      return false;
    }
  }

  // Request nearby offers
  requestNearbyOffers(lat, lng, radius = 5) {
    if (!this.socket || !this.isConnected) {
      return false;
    }

    try {
      this.socket.emit('request_nearby_offers', {
        latitude: lat,
        longitude: lng,
        radius: radius,
      });
      return true;
    } catch (error) {
      console.error('Failed to request nearby offers:', error);
      return false;
    }
  }

  // Subscribe to offer updates
  subscribeToOffer(offerId) {
    if (!this.socket || !this.isConnected) {
      return false;
    }

    try {
      this.socket.emit('subscribe_offer', { offerId });
      console.log('Subscribed to offer:', offerId);
      return true;
    } catch (error) {
      console.error('Failed to subscribe to offer:', error);
      return false;
    }
  }

  // Unsubscribe from offer updates
  unsubscribeFromOffer(offerId) {
    if (!this.socket || !this.isConnected) {
      return false;
    }

    try {
      this.socket.emit('unsubscribe_offer', { offerId });
      console.log('Unsubscribed from offer:', offerId);
      return true;
    } catch (error) {
      console.error('Failed to unsubscribe from offer:', error);
      return false;
    }
  }

  // Event listener management
  addEventListener(event, callback) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event).push(callback);
  }

  removeEventListener(event, callback) {
    if (this.eventListeners.has(event)) {
      const listeners = this.eventListeners.get(event);
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  // Emit custom events to app listeners
  emitEvent(event, data) {
    if (this.eventListeners.has(event)) {
      this.eventListeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in event listener for ${event}:`, error);
        }
      });
    }
  }

  // Handle authentication errors
  async handleAuthError() {
    try {
      await AsyncStorage.multiRemove(['auth_token', 'refresh_token', 'user_data']);
      // Emit auth error event for app to handle
      this.emitEvent('auth_error', { message: 'Authentication failed' });
    } catch (error) {
      console.error('Failed to clear auth data:', error);
    }
  }

  // Update authentication token
  async updateAuthToken(token) {
    try {
      if (this.socket && this.isConnected) {
        this.socket.emit('update_auth', { token });
        console.log('Updated socket authentication token');
      }
    } catch (error) {
      console.error('Failed to update auth token:', error);
    }
  }

  // Get connection status
  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      socketId: this.socket?.id || null,
      reconnectAttempts: this.reconnectAttempts,
    };
  }

  // Health check
  async healthCheck() {
    if (!this.socket || !this.isConnected) {
      return { status: 'disconnected', message: 'Socket not connected' };
    }

    try {
      return new Promise((resolve) => {
        const timeout = setTimeout(() => {
          resolve({ status: 'timeout', message: 'Health check timeout' });
        }, 5000);

        this.socket.emit('health_check', {}, (response) => {
          clearTimeout(timeout);
          resolve({ status: 'healthy', message: 'Socket healthy', data: response });
        });
      });
    } catch (error) {
      return { status: 'error', message: error.message };
    }
  }

  // Cleanup
  cleanup() {
    this.removeAllEventListeners();
    this.disconnect();
    this.eventListeners.clear();
  }

  // Remove all event listeners
  removeAllEventListeners() {
    this.eventListeners.clear();
  }
}

// Create and export singleton instance
const socketService = new SocketService();
export default socketService;

// Export the class for testing purposes
export { SocketService };

