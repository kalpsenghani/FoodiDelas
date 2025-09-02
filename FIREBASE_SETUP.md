.......................................# Firebase Authentication Setup Guide for FoodiDeals

## 🔥 Firebase Configuration

Your Firebase authentication has been set up! Follow these steps to complete the configuration:

### 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or "Add project"
3. Enter project name: `foodideals-app` (or your preferred name)
4. Enable Google Analytics (optional)
5. Create the project

### 2. Enable Authentication

1. In your Firebase project, go to **Authentication** → **Sign-in method**
2. Enable the following sign-in providers:
   - **Email/Password**: Enable this provider
   - **Google** (optional): For social login
3. Click **Save**

### 3. Get Your Firebase Configuration

1. Go to **Project Settings** (gear icon) → **General**
2. Scroll down to "Your apps" section
3. Click **Add app** → **iOS app** (Apple icon)
4. Enter the following details:
   - **iOS bundle ID**: `com.foodideals.app` (this matches your app.json)
   - **App nickname**: `FoodiDeals`
   - **App Store ID**: (leave blank for now)
5. Click **Register app**
6. Download the `GoogleService-Info.plist` file
7. On the next screen, you'll also see the JavaScript configuration object - copy this `firebaseConfig` object

### 4. Update Firebase Configuration

Replace the placeholder values in `src/services/firebaseConfig.js` with your actual Firebase config:

```javascript
const firebaseConfig = {
  apiKey: "your-actual-api-key",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id"
};
```

### 5. Configure Your App for iOS

**For Expo projects**, update your `app.json`:

```json
{
  "expo": {
    "ios": {
      "bundleIdentifier": "com.foodideals.app",
      "supportsTablet": true
    },
    "plugins": [
      "@react-native-google-signin/google-signin"
    ]
  }
}
```

**For bare React Native projects**, place the `GoogleService-Info.plist` file in your `ios/YourAppName/` directory and add it to your Xcode project.

**Important iOS Notes:**
- The `GoogleService-Info.plist` file is mainly needed for advanced Firebase features (Push Notifications, Analytics, etc.)
- For basic authentication, the JavaScript configuration is sufficient
- If you plan to publish to the App Store, you'll need to use the exact bundle ID (`com.foodideals.app`) when creating your app in App Store Connect

## 🚀 What's Been Implemented

### ✅ Authentication Features

1. **Email/Password Authentication**
   - User registration with email verification
   - Secure login with error handling
   - Password reset functionality
   - Profile updates

2. **Enhanced UI Components**
   - Modern login screen with icons
   - Enhanced register screen with validation
   - Loading states and error handling
   - Password visibility toggle

3. **Authentication Context**
   - React Context for auth state management
   - Hooks for easy auth operations
   - Automatic token management
   - Persistent authentication state

4. **Security Features**
   - Email verification on registration
   - Secure password requirements
   - Auth token refresh
   - Automatic session management

### 📁 File Structure

```
src/
├── contexts/
│   └── AuthContext.js          # Authentication context provider
├── screens/auth/
│   ├── LoginScreen.js          # Original login screen (updated for Firebase)
│   ├── RegisterScreen.js       # Original register screen (updated for Firebase)
│   ├── ForgotPasswordScreen.js # Password reset screen
│   ├── EnhancedLoginScreen.js  # Modern enhanced login screen
│   └── EnhancedRegisterScreen.js # Modern enhanced register screen
├── services/
│   ├── firebaseConfig.js       # Firebase configuration
│   └── AuthService.js          # Authentication service layer
└── navigation/
    └── AppNavigator.js         # Navigation with auth state management
```

## 🔧 Usage Examples

### Using the Authentication Context

```javascript
import { useAuth } from '../contexts/AuthContext';

function MyComponent() {
  const { user, login, logout, loading } = useAuth();
  
  if (loading) return <LoadingSpinner />;
  
  return (
    <View>
      {user ? (
        <Text>Welcome, {user.displayName}!</Text>
      ) : (
        <Button title="Login" onPress={() => login(email, password)} />
      )}
    </View>
  );
}
```

### Authentication Service Methods

```javascript
import AuthService from '../services/AuthService';

// Check if user is authenticated
const isLoggedIn = AuthService.isAuthenticated();

// Get current user
const currentUser = AuthService.getCurrentUser();

// Sign out
await AuthService.signOut();

// Get auth token
const token = await AuthService.getAuthToken();
```

## 🔄 Switch to Enhanced Screens (Optional)

To use the enhanced authentication screens, update your `AppNavigator.js`:

```javascript
// Replace these imports
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// With these
import EnhancedLoginScreen from '../screens/auth/EnhancedLoginScreen';
import EnhancedRegisterScreen from '../screens/auth/EnhancedRegisterScreen';

// Then update the screen components
<Stack.Screen name="Login" component={EnhancedLoginScreen} />
<Stack.Screen name="Register" component={EnhancedRegisterScreen} />
```

## 🛡️ Security Best Practices

1. **Never commit Firebase config with real credentials to public repositories**
2. **Use environment variables for sensitive configuration**
3. **Enable Firebase Security Rules for Firestore**
4. **Implement proper error handling for auth operations**
5. **Validate user input on both client and server side**

## 🧪 Testing Your Authentication

1. **Start your development server**:
   ```bash
   npm start
   # or
   expo start
   ```

2. **Test the following flows**:
   - User registration with email verification
   - Login with valid credentials
   - Login with invalid credentials
   - Password reset functionality
   - Automatic session persistence

## 🔧 Troubleshooting

### Common Issues:

1. **"Firebase: Error (auth/configuration-not-found)"**
   - Ensure you've replaced the placeholder config values
   - Check that your Firebase project has Authentication enabled

2. **Email verification not working**
   - Check your Firebase Authentication templates
   - Verify the email domain is not blocked

3. **Navigation not working after login**
   - Ensure your `AppNavigator` is properly set up
   - Check that auth state changes are being handled correctly

## 📚 Next Steps

1. **Configure Firebase Security Rules**
2. **Set up Firestore for user data storage**
3. **Implement social login (Google, Facebook)**
4. **Add email templates customization**
5. **Set up analytics and crash reporting**

## 🔗 Useful Links

- [Firebase Documentation](https://firebase.google.com/docs)
- [React Native Firebase](https://rnfirebase.io/)
- [Firebase Auth REST API](https://firebase.google.com/docs/reference/rest/auth)
- [Expo Firebase Guide](https://docs.expo.dev/guides/using-firebase/)
