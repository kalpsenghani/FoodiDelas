import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Your Firebase configuration
// You'll need to replace these with your actual Firebase project credentials
// Get these from Firebase Console > Project Settings > General > Your apps
const firebaseConfig = {
  apiKey: "AIzaSyDcBwRdwW26_VshjV3jlNvVmqh55nVll4E",
  authDomain: "foodideals-2811d.firebaseapp.com",
  projectId: "foodideals-2811d",
  storageBucket: "foodideals-2811d.firebasestorage.app",
  messagingSenderId: "560939549236",
  appId: "1:560939549236:ios:61635dd351681c61484061"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
console.log('Firebase app initialized successfully');

// Initialize Firebase Authentication with AsyncStorage persistence
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});
console.log('Firebase auth initialized successfully');

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);
console.log('Firestore initialized successfully');

export default app;
