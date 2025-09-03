import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile,
  GoogleAuthProvider,
  signInWithCredential
} from 'firebase/auth';
import { auth } from './firebaseConfig';
import apiService from './apiService';
import socketService from './socketService';

const AUTH_TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_DATA_KEY = 'user_data';
const AUTH_PROVIDER_KEY = 'auth_provider'; // 'firebase' or 'backend'

class HybridAuthService {
  constructor() {
    this.currentUser = null;
    this.authStateListener = null;
    this.authProvider = null; // 'firebase' or 'backend'
    this.isInitialized = false;
  }

  // Initialize the service
  async initialize() {
    if (this.isInitialized) return;

    try {
      // Check which auth provider was used last
      const lastProvider = await AsyncStorage.getItem(AUTH_PROVIDER_KEY);
      this.authProvider = lastProvider || 'firebase';

      // Initialize Firebase auth listener
      this.initializeFirebaseListener();

      // Initialize socket service if using backend
      if (this.authProvider === 'backend') {
        await socketService.initialize();
      }

      this.isInitialized = true;
      console.log('HybridAuthService initialized with provider:', this.authProvider);
    } catch (error) {
      console.error('Failed to initialize HybridAuthService:', error);
    }
  }

  // Initialize Firebase auth state listener
  initializeFirebaseListener() {
    this.authStateListener = onAuthStateChanged(auth, async (user) => {
      if (user && this.authProvider === 'firebase') {
        this.currentUser = user;
        await this.saveUserData(user);
        
        // Try to migrate to backend if possible
        await this.migrateToBackend(user);
      } else if (!user && this.authProvider === 'firebase') {
        this.currentUser = null;
        await this.clearUserData();
      }
    });
  }

  // Migrate Firebase user to backend
  async migrateToBackend(firebaseUser) {
    try {
      // Check if user already exists in backend
      const idToken = await firebaseUser.getIdToken();
      
      // Try to authenticate with backend using Firebase token
      const response = await apiService.googleAuth(idToken);
      
      if (response.success) {
        // Migration successful, switch to backend auth
        this.authProvider = 'backend';
        await AsyncStorage.setItem(AUTH_PROVIDER_KEY, 'backend');
        
        // Initialize socket service
        await socketService.initialize();
        
        console.log('Successfully migrated from Firebase to backend');
        
        // Update current user data
        this.currentUser = response.data.user;
        await this.saveUserData(response.data.user);
      }
    } catch (error) {
      console.log('Migration to backend not possible yet:', error.message);
      // Continue using Firebase for now
    }
  }

  // Register new user
  async register(userData) {
    try {
      if (this.authProvider === 'backend') {
        // Use backend registration
        const response = await apiService.register(userData);
        if (response.success) {
          this.currentUser = response.data.user;
          await this.saveUserData(response.data.user);
        }
        return response;
      } else {
        // Use Firebase registration
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          userData.email,
          userData.password
        );
        
        // Update profile if name provided
        if (userData.firstName || userData.lastName) {
          await updateProfile(userCredential.user, {
            displayName: `${userData.firstName || ''} ${userData.lastName || ''}`.trim()
          });
        }
        
        this.currentUser = userCredential.user;
        await this.saveUserData(userCredential.user);
        
        return {
          success: true,
          data: {
            user: userCredential.user,
            message: 'User registered successfully with Firebase'
          }
        };
      }
    } catch (error) {
      console.error('Registration failed:', error);
      return {
        success: false,
        message: error.message,
        error: error
      };
    }
  }

  // Login user
  async login(credentials) {
    try {
      if (this.authProvider === 'backend') {
        // Use backend login
        const response = await apiService.login(credentials);
        if (response.success) {
          this.currentUser = response.data.user;
          await this.saveUserData(response.data.user);
        }
        return response;
      } else {
        // Use Firebase login
        const userCredential = await signInWithEmailAndPassword(
          auth,
          credentials.email,
          credentials.password
        );
        
        this.currentUser = userCredential.user;
        await this.saveUserData(userCredential.user);
        
        return {
          success: true,
          data: {
            user: userCredential.user,
            message: 'User logged in successfully with Firebase'
          }
        };
      }
    } catch (error) {
      console.error('Login failed:', error);
      return {
        success: false,
        message: error.message,
        error: error
      };
    }
  }

  // Google OAuth login
  async googleSignIn(idToken) {
    try {
      if (this.authProvider === 'backend') {
        // Use backend Google auth
        const response = await apiService.googleAuth(idToken);
        if (response.success) {
          this.currentUser = response.data.user;
          await this.saveUserData(response.data.user);
        }
        return response;
      } else {
        // Use Firebase Google auth
        const credential = GoogleAuthProvider.credential(idToken);
        const userCredential = await signInWithCredential(auth, credential);
        
        this.currentUser = userCredential.user;
        await this.saveUserData(userCredential.user);
        
        return {
          success: true,
          data: {
            user: userCredential.user,
            message: 'User logged in successfully with Google via Firebase'
          }
        };
      }
    } catch (error) {
      console.error('Google sign-in failed:', error);
      return {
        success: false,
        message: error.message,
        error: error
      };
    }
  }

  // Logout user
  async logout() {
    try {
      if (this.authProvider === 'backend') {
        // Use backend logout
        await apiService.logout();
      } else {
        // Use Firebase logout
        await signOut(auth);
      }
      
      // Clear local data
      this.currentUser = null;
      await this.clearUserData();
      
      // Disconnect socket if connected
      if (socketService) {
        socketService.disconnect();
      }
      
      return { success: true, message: 'Logged out successfully' };
    } catch (error) {
      console.error('Logout failed:', error);
      // Still clear local data even if API call fails
      this.currentUser = null;
      await this.clearUserData();
      
      return {
        success: false,
        message: error.message,
        error: error
      };
    }
  }

  // Password reset
  async forgotPassword(email) {
    try {
      if (this.authProvider === 'backend') {
        return await apiService.forgotPassword(email);
      } else {
        await sendPasswordResetEmail(auth, email);
        return {
          success: true,
          message: 'Password reset email sent via Firebase'
        };
      }
    } catch (error) {
      console.error('Password reset failed:', error);
      return {
        success: false,
        message: error.message,
        error: error
      };
    }
  }

  // Save user data to AsyncStorage
  async saveUserData(user) {
    try {
      let userData;
      
      if (this.authProvider === 'backend') {
        userData = user;
      } else {
        // Firebase user
        userData = {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
          provider: 'firebase'
        };
      }
      
      await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
      
      // Save auth tokens if available
      if (this.authProvider === 'backend') {
        const token = await AsyncStorage.getItem('auth_token');
        if (token) {
          await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
        }
      } else {
        // Firebase token
        if (user && typeof user.getIdToken === 'function') {
          const token = await user.getIdToken();
          await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
        }
      }
    } catch (error) {
      console.error('Error saving user data:', error);
    }
  }

  // Get user data from AsyncStorage
  async getUserData() {
    try {
      const userData = await AsyncStorage.getItem(USER_DATA_KEY);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting user data:', error);
      return null;
    }
  }

  // Get auth token
  async getAuthToken() {
    try {
      return await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    } catch (error) {
      console.error('Error getting auth token:', error);
      return null;
    }
  }

  // Clear user data from AsyncStorage
  async clearUserData() {
    try {
      await AsyncStorage.multiRemove([
        AUTH_TOKEN_KEY, 
        REFRESH_TOKEN_KEY, 
        USER_DATA_KEY
      ]);
    } catch (error) {
      console.error('Error clearing user data:', error);
    }
  }

  // Check if user is authenticated
  isAuthenticated() {
    return this.currentUser !== null;
  }

  // Get current user
  getCurrentUser() {
    return this.currentUser;
  }

  // Get current auth provider
  getAuthProvider() {
    return this.authProvider;
  }

  // Switch to backend authentication
  async switchToBackend() {
    try {
      if (this.currentUser && this.authProvider === 'firebase') {
        // Try to migrate current user
        await this.migrateToBackend(this.currentUser);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to switch to backend:', error);
      return false;
    }
  }

  // Force backend authentication (for testing)
  async forceBackendAuth() {
    try {
      this.authProvider = 'backend';
      await AsyncStorage.setItem(AUTH_PROVIDER_KEY, 'backend');
      
      // Initialize socket service
      await socketService.initialize();
      
      console.log('Forced switch to backend authentication');
      return true;
    } catch (error) {
      console.error('Failed to force backend auth:', error);
      return false;
    }
  }

  // Remove auth state listener
  removeAuthListener() {
    if (this.authStateListener) {
      this.authStateListener();
    }
  }

  // Cleanup
  cleanup() {
    this.removeAuthListener();
    if (socketService) {
      socketService.cleanup();
    }
  }
}

// Create and export singleton instance
const hybridAuthService = new HybridAuthService();
export default hybridAuthService;

// Export the class for testing purposes
export { HybridAuthService };

