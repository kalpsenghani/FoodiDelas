import AsyncStorage from '@react-native-async-storage/async-storage';
// Temporary auth for testing - switch back to firebaseConfig when Firebase is set up
import { 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile,
  tempAuth
} from './tempAuthConfig';
// import { 
//   signInWithEmailAndPassword,
//   createUserWithEmailAndPassword,
//   signOut,
//   onAuthStateChanged,
//   sendPasswordResetEmail,
//   updateProfile
// } from 'firebase/auth';
// import { auth } from './firebaseConfig';

const AUTH_TOKEN_KEY = 'auth_token';
const USER_DATA_KEY = 'user_data';

class AuthService {
  constructor() {
    this.currentUser = null;
    this.authStateListener = null;
  }

  // Initialize auth state listener
  initializeAuthListener(callback) {
    this.authStateListener = onAuthStateChanged(null, (user) => {
      this.currentUser = user;
      if (user) {
        this.saveUserData(user);
      } else {
        this.clearUserData();
      }
      callback(user);
    });
  }

  // Remove auth state listener
  removeAuthListener() {
    if (this.authStateListener) {
      this.authStateListener();
    }
  }

  // Save user data to AsyncStorage
  async saveUserData(user) {
    try {
      const userData = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
      };
      await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
      
      // Save auth token
      const token = await user.getIdToken();
      await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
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

  // Get auth token from AsyncStorage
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
      await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, USER_DATA_KEY]);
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

  // Sign out
  async signOut() {
    try {
      await signOut(null);
      await this.clearUserData();
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  }

  // Refresh auth token
  async refreshToken() {
    try {
      if (this.currentUser) {
        const token = await this.currentUser.getIdToken(true);
        await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
        return token;
      }
      return null;
    } catch (error) {
      console.error('Error refreshing token:', error);
      throw error;
    }
  }

  // Auto-login check
  async checkAutoLogin() {
    try {
      const userData = await this.getUserData();
      const token = await this.getAuthToken();
      
      if (userData && token) {
        // Verify token is still valid
        const currentUser = tempAuth.currentUser;
        if (currentUser) {
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('Error checking auto login:', error);
      return false;
    }
  }
}

export default new AuthService();
