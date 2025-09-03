# FoodiDeals Backend Integration Guide

This guide explains how to start your FoodiDeals app with the new Node.js backend integration.

## 🚀 Quick Start

### 1. Start the Backend Server

First, make sure your backend server is running:

```bash
# Navigate to backend directory
cd backend

# Install dependencies (if not already done)
npm install

# Start the backend server
npm run dev
```

Your backend should be running at `http://localhost:5000` with the following endpoints:
- 🏠 Home: http://localhost:5000
- 🏥 Health: http://localhost:5000/health
- 📚 API Docs: http://localhost:5000/api-docs
- 🔐 Auth: http://localhost:5000/api/auth

### 2. Start the React Native/Expo App

In a new terminal, start your frontend app:

```bash
# Navigate to frontend directory
cd FoodiDeals

# Start the Expo development server
npm start
# or
expo start
```

## 🔧 Configuration

### Backend Configuration

The backend is configured to work in development mode without requiring all external services:

- **Database**: SQLite (for development)
- **Redis**: Optional (falls back to memory store)
- **Email/SMS**: Gracefully handles missing credentials
- **External APIs**: Configured but not required for basic functionality

### Frontend Configuration

The frontend is configured to automatically connect to the backend at `http://localhost:5000` in development mode.

## 🔐 Authentication System

### Hybrid Authentication

The app now supports both authentication systems:

1. **Firebase Authentication** (existing users)
2. **Custom Backend Authentication** (new users)

### Migration Strategy

- Existing users continue using Firebase
- New users can register with the backend
- Automatic migration when possible
- Manual switch available for testing

## 📱 Testing the Integration

### Backend Test Screen

A new test screen has been added to verify backend connectivity:

1. Navigate to the `BackendTestScreen` in your app
2. Use the test buttons to verify:
   - Backend connection
   - Socket.IO connection
   - Authentication provider status
   - API endpoints

### Test Endpoints

- **Health Check**: Tests basic backend connectivity
- **Socket Connection**: Tests real-time communication
- **Auth Provider**: Shows current authentication method
- **Force Backend Auth**: Switches to backend authentication
- **Nearby Restaurants**: Tests restaurant API
- **Nearby Offers**: Tests offers API

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Token refresh
- `POST /api/auth/google` - Google OAuth

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `PUT /api/users/preferences` - Update preferences
- `POST /api/users/upload-avatar` - Upload avatar

### Restaurants
- `GET /api/restaurants/nearby` - Find nearby restaurants
- `GET /api/restaurants/:id` - Get restaurant details
- `GET /api/restaurants/:id/offers` - Get restaurant offers
- `POST /api/restaurants/:id/favorite` - Toggle favorite

### Offers
- `GET /api/offers/nearby` - Find nearby offers
- `GET /api/offers/:id` - Get offer details
- `POST /api/offers/:id/redeem` - Redeem offer
- `POST /api/offers/:id/save` - Save offer

### Real-time Features
- WebSocket connection for live updates
- Location-based offer notifications
- Real-time chat (if implemented)
- Live offer updates

## 🔍 Troubleshooting

### Backend Issues

1. **Server not starting**:
   - Check if port 5000 is available
   - Verify all dependencies are installed
   - Check console for error messages

2. **Database connection failed**:
   - Ensure SQLite database file is writable
   - Run `npx prisma db push` to create database
   - Run `npm run db:seed` to populate with test data

3. **Redis connection failed**:
   - Redis is optional in development
   - Server will continue without Redis
   - Sessions will use memory store

### Frontend Issues

1. **Cannot connect to backend**:
   - Verify backend is running on port 5000
   - Check network connectivity
   - Ensure no firewall blocking localhost

2. **Authentication not working**:
   - Check which auth provider is active
   - Use "Force Backend Auth" button to switch
   - Verify backend auth endpoints are working

3. **Socket connection failed**:
   - Backend must be running
   - Check for CORS issues
   - Verify Socket.IO configuration

## 🚀 Production Deployment

### Backend Requirements

For production, you'll need:

1. **PostgreSQL Database** (instead of SQLite)
2. **Redis Server** (for sessions and caching)
3. **Environment Variables**:
   - Database connection string
   - JWT secrets
   - SMTP credentials
   - External API keys

### Frontend Configuration

Update the API configuration in `src/constants/api.js`:

```javascript
export const API_CONFIG = {
  BASE_URL: __DEV__ 
    ? 'http://localhost:5000'  // Development
    : 'https://your-production-domain.com', // Production
  // ... other config
};
```

## 📚 Additional Resources

### Backend Documentation
- API documentation available at `/api-docs`
- Swagger UI for interactive testing
- Health check endpoint for monitoring

### Development Tools
- Prisma Studio: `npm run db:studio`
- Database seeding: `npm run db:seed`
- Test setup: `npm run test:setup`

## 🎯 Next Steps

1. **Test Basic Connectivity**: Use the test screen to verify backend connection
2. **Test Authentication**: Try registering/logging in with the backend
3. **Test Real-time Features**: Verify Socket.IO connection and events
4. **Test API Endpoints**: Use the test buttons to verify all endpoints
5. **Integrate with Existing Screens**: Update your existing screens to use the new services

## 📞 Support

If you encounter issues:

1. Check the console logs for error messages
2. Verify backend server is running
3. Test individual endpoints using the test screen
4. Check network connectivity and firewall settings

The integration is designed to be robust and provide clear error messages to help with debugging.

