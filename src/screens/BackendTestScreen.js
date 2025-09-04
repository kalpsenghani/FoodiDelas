import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import apiService from '../services/apiService';
import socketService from '../services/socketService';
import hybridAuthService from '../services/hybridAuthService';

const BackendTestScreen = () => {
  const [testResults, setTestResults] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [socketStatus, setSocketStatus] = useState('Not connected');

  useEffect(() => {
    // Test backend connection on mount
    testBackendConnection();
  }, []);

  const testBackendConnection = async () => {
    setIsLoading(true);
    try {
      const result = await apiService.healthCheck();
      setTestResults(prev => ({
        ...prev,
        healthCheck: {
          success: result.success,
          message: result.message || 'Health check completed',
          timestamp: new Date().toISOString(),
        }
      }));
    } catch (error) {
      setTestResults(prev => ({
        ...prev,
        healthCheck: {
          success: false,
          message: error.message || 'Health check failed',
          timestamp: new Date().toISOString(),
        }
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const testSocketConnection = async () => {
    setIsLoading(true);
    try {
      const result = await socketService.initialize();
      if (result) {
        setSocketStatus('Connected');
        setTestResults(prev => ({
          ...prev,
          socketConnection: {
            success: true,
            message: 'Socket connected successfully',
            timestamp: new Date().toISOString(),
          }
        }));
      } else {
        setSocketStatus('Failed to connect');
        setTestResults(prev => ({
          ...prev,
          socketConnection: {
            success: false,
            message: 'Socket connection failed',
            timestamp: new Date().toISOString(),
          }
        }));
      }
    } catch (error) {
      setSocketStatus('Error');
      setTestResults(prev => ({
        ...prev,
        socketConnection: {
          success: false,
          message: error.message || 'Socket connection error',
          timestamp: new Date().toISOString(),
        }
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const testAuthProvider = () => {
    const provider = hybridAuthService.getAuthProvider();
    const isAuth = hybridAuthService.isAuthenticated();
    
    setTestResults(prev => ({
      ...prev,
      authProvider: {
        success: true,
        message: `Current provider: ${provider}, Authenticated: ${isAuth}`,
        timestamp: new Date().toISOString(),
      }
    }));
  };

  const forceBackendAuth = async () => {
    setIsLoading(true);
    try {
      const result = await hybridAuthService.forceBackendAuth();
      if (result) {
        setTestResults(prev => ({
          ...prev,
          forceBackendAuth: {
            success: true,
            message: 'Successfully switched to backend authentication',
            timestamp: new Date().toISOString(),
          }
        }));
        testAuthProvider(); // Update auth provider info
      } else {
        setTestResults(prev => ({
          ...prev,
          forceBackendAuth: {
            success: false,
            message: 'Failed to switch to backend authentication',
            timestamp: new Date().toISOString(),
          }
        }));
      }
    } catch (error) {
      setTestResults(prev => ({
        ...prev,
        forceBackendAuth: {
          success: false,
          message: error.message || 'Error switching to backend auth',
          timestamp: new Date().toISOString(),
        }
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const testNearbyRestaurants = async () => {
    setIsLoading(true);
    try {
      // Test with sample coordinates (New York City)
      const result = await apiService.getNearbyRestaurants(40.7128, -74.0060, 5);
      setTestResults(prev => ({
        ...prev,
        nearbyRestaurants: {
          success: result.success,
          message: result.message || `Found ${result.data?.length || 0} restaurants`,
          timestamp: new Date().toISOString(),
        }
      }));
    } catch (error) {
      setTestResults(prev => ({
        ...prev,
        nearbyRestaurants: {
          success: false,
          message: error.message || 'Failed to fetch nearby restaurants',
          timestamp: new Date().toISOString(),
        }
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const testNearbyOffers = async () => {
    setIsLoading(true);
    try {
      // Test with sample coordinates (New York City)
      const result = await apiService.getNearbyOffers(40.7128, -74.0060, 5);
      setTestResults(prev => ({
        ...prev,
        nearbyOffers: {
          success: result.success,
          message: result.message || `Found ${result.data?.length || 0} offers`,
          timestamp: new Date().toISOString(),
        }
      }));
    } catch (error) {
      setTestResults(prev => ({
        ...prev,
        nearbyOffers: {
          success: false,
          message: error.message || 'Failed to fetch nearby offers',
          timestamp: new Date().toISOString(),
        }
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const clearResults = () => {
    setTestResults({});
  };

  const renderTestResult = (key, result) => {
    if (!result) return null;

    return (
      <View key={key} style={[styles.resultItem, { backgroundColor: result.success ? '#e8f5e8' : '#ffe8e8' }]}>
        <Text style={[styles.resultTitle, { color: result.success ? '#2e7d32' : '#c62828' }]}>
          {key.replace(/([A-Z])/g, ' $1').trim()}
        </Text>
        <Text style={styles.resultMessage}>{result.message}</Text>
        <Text style={styles.resultTimestamp}>{result.timestamp}</Text>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Backend Integration Test</Text>
      
      <View style={styles.statusContainer}>
        <Text style={styles.statusLabel}>Socket Status:</Text>
        <Text style={[styles.statusValue, { color: socketStatus === 'Connected' ? '#2e7d32' : '#c62828' }]}>
          {socketStatus}
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.testButton}
          onPress={testBackendConnection}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>Test Backend Connection</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.testButton}
          onPress={testSocketConnection}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>Test Socket Connection</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.testButton}
          onPress={testAuthProvider}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>Check Auth Provider</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.testButton}
          onPress={forceBackendAuth}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>Force Backend Auth</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.testButton}
          onPress={testNearbyRestaurants}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>Test Nearby Restaurants</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.testButton}
          onPress={testNearbyOffers}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>Test Nearby Offers</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.clearButton}
          onPress={clearResults}
        >
          <Text style={styles.buttonText}>Clear Results</Text>
        </TouchableOpacity>
      </View>

      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Testing...</Text>
        </View>
      )}

      <View style={styles.resultsContainer}>
        <Text style={styles.resultsTitle}>Test Results:</Text>
        {Object.entries(testResults).map(([key, result]) => renderTestResult(key, result))}
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.infoTitle}>Backend Information:</Text>
        <Text style={styles.infoText}>• Backend URL: http://localhost:5000</Text>
        <Text style={styles.infoText}>• Health Check: /health</Text>
        <Text style={styles.infoText}>• API Docs: /api-docs</Text>
        <Text style={styles.infoText}>• Auth Endpoints: /api/auth/*</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  statusValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonContainer: {
    marginBottom: 20,
  },
  testButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  clearButton: {
    backgroundColor: '#FF3B30',
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  resultsContainer: {
    marginBottom: 20,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  resultItem: {
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  resultMessage: {
    fontSize: 14,
    color: '#333',
    marginBottom: 5,
  },
  resultTimestamp: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  infoContainer: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
});

export default BackendTestScreen;

