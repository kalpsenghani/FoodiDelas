import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from './src/navigation/AppNavigator';
import { AuthProvider } from './src/contexts/AuthContext';
import hybridAuthService from './src/services/hybridAuthService';
import socketService from './src/services/socketService';

export default function App() {
  useEffect(() => {
    // Initialize the hybrid authentication service
    const initializeServices = async () => {
      try {
        await hybridAuthService.initialize();
        console.log('Hybrid authentication service initialized');
      } catch (error) {
        console.error('Failed to initialize authentication service:', error);
      }
    };

    initializeServices();

    // Cleanup on unmount
    return () => {
      hybridAuthService.cleanup();
      socketService.cleanup();
    };
  }, []);

  return (
    <AuthProvider>
      <StatusBar style="light" />
      <AppNavigator />
    </AuthProvider>
  );
}
