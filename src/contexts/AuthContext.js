import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile,
  sendEmailVerification
} from 'firebase/auth';
import { auth } from '../services/firebaseConfig';
import AuthService from '../services/AuthService';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initializing, setInitializing] = useState(true);

  // Auth state change listener
  useEffect(() => {
    console.log('AuthContext: Setting up auth state listener');
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      console.log('AuthContext: Auth state changed:', user ? `User: ${user.email}` : 'No user');
      setUser(user);
      if (initializing) setInitializing(false);
      setLoading(false);
    });

    return unsubscribe;
  }, [initializing]);

  // Login function
  const login = async (email, password) => {
    setLoading(true);
    try {
      console.log('AuthContext: Attempting login for:', email);
      const result = await signInWithEmailAndPassword(auth, email, password);
      console.log('AuthContext: Login successful for:', email);
      return result;
    } catch (error) {
      console.error('AuthContext: Login error:', error.code, error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Register function
  const register = async (email, password, displayName) => {
    setLoading(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update user profile with display name
      if (displayName) {
        await updateProfile(result.user, {
          displayName: displayName,
        });
      }

      // Send email verification
      await sendEmailVerification(result.user);

      return result;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    setLoading(true);
    try {
      await signOut(auth);
      await AuthService.clearUserData();
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Reset password function
  const resetPassword = async (email) => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      throw error;
    }
  };

  // Update user profile function
  const updateUserProfile = async (updates) => {
    if (!user) throw new Error('No user logged in');
    
    try {
      await updateProfile(user, updates);
      // The onAuthStateChanged listener will handle updating the user state
    } catch (error) {
      throw error;
    }
  };

  // Send email verification
  const sendVerificationEmail = async () => {
    if (!user) throw new Error('No user logged in');
    
    try {
      await sendEmailVerification(user);
    } catch (error) {
      throw error;
    }
  };

  // Get auth token
  const getAuthToken = async () => {
    if (!user) return null;
    
    try {
      return await user.getIdToken();
    } catch (error) {
      console.error('Error getting auth token:', error);
      return null;
    }
  };

  const value = {
    user,
    loading,
    initializing,
    login,
    register,
    logout,
    resetPassword,
    updateUserProfile,
    sendVerificationEmail,
    getAuthToken,
    isAuthenticated: !!user,
    isEmailVerified: user?.emailVerified || false,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;

