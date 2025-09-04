# FoodiDeals Backend API

A production-ready, scalable backend API for the FoodiDeals mobile application, built with Node.js, Express, and PostgreSQL.

## 🚀 Features

- **Authentication & Authorization**: JWT-based auth with refresh tokens, Google OAuth, and role-based access control
- **Real-time Features**: Socket.IO integration for live updates and notifications
- **Payment Processing**: Stripe integration for secure payment processing
- **External API Integration**: Google Maps, Yelp, and Foursquare APIs for restaurant data
- **File Management**: Cloudinary integration for image uploads and management
- **Email & SMS Services**: SendGrid and Twilio integration for communications
- **Caching & Performance**: Redis caching and database optimization
- **Monitoring & Logging**: Winston logging, Sentry error tracking, and Prometheus metrics
- **Background Jobs**: Bull queue system for async task processing
- **API Documentation**: Swagger/OpenAPI documentation
- **Security**: Helmet, rate limiting, CORS, and input validation

## 🛠 Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis
- **Authentication**: JWT, Passport.js
- **Payment**: Stripe
- **File Storage**: Cloudinary
- **Email**: SendGrid/SMTP
- **SMS**: Twilio
- **Real-time**: Socket.IO
- **Queue**: Bull with Redis
- **Monitoring**: Winston, Sentry, Prometheus
- **Documentation**: Swagger/OpenAPI

## 📋 Prerequisites

- Node.js 18+ and npm
- PostgreSQL 12+
- Redis 6+
- Docker (optional, for development)

## 🚀 Quick Start

### 1. Clone and Install Dependencies

```bash
git clone <repository-url>
cd backend
npm install
```

### 2. Environment Configuration

Copy the environment template and configure your variables:

```bash
cp env.example .env
```

Edit `.env` with your configuration:

```env
# Server Configuration
NODE_ENV=development
PORT=5000
API_URL=http://localhost:5000
FRONTEND_URL=http://localhost:3000

# Database
DATABASE_URL="postgresql://username:password@localhost:5432/foodideals_db"

# Redis
REDIS_URL=redis://localhost:6379

# JWT Secrets
JWT_SECRET=your-super-secure-jwt-secret-key-here
JWT_REFRESH_SECRET=your-refresh-secret-key-here

# External APIs
GOOGLE_MAPS_API_KEY=your-google-maps-api-key
YELP_API_KEY=your-yelp-fusion-api-key
FOURSQUARE_API_KEY=your-foursquare-api-key

# Payment Processing
STRIPE_SECRET_KEY=sk_test_your-stripe-secret-key
STRIPE_PUBLISHABLE_KEY=pk_test_your-stripe-publishable-key

# Email Service
SENDGRID_API_KEY=your-sendgrid-api-key

# SMS Service
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=your-twilio-phone-number

# File Storage
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
```

### 3. Database Setup

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# (Optional) Run migrations
npm run db:migrate

# (Optional) Seed database
npm run db:seed
```

### 4. Start the Server

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The API will be available at `http://localhost:5000`

## 📚 API Documentation

Once the server is running, you can access the interactive API documentation at:

- **Swagger UI**: `http://localhost:5000/api-docs`
- **Health Check**: `http://localhost:5000/health`

## 🗄 Database Schema

The application uses a comprehensive database schema with the following main entities:

- **Users**: Customer profiles, preferences, and gamification data
- **Restaurants**: Business information, verification status, and subscription plans
- **Offers**: Deals, discounts, and promotional offers
- **Redemptions**: User offer usage tracking
- **Points**: Gamification system with transactions and achievements
- **Reviews**: User feedback and ratings
- **Check-ins**: Location-based user engagement
- **Notifications**: Multi-channel communication system
- **Payments**: Stripe integration for transactions
- **Audit Logs**: Comprehensive activity tracking

## 🔐 Authentication

### JWT Token System

- **Access Token**: Short-lived (15 minutes) for API requests
- **Refresh Token**: Long-lived (7 days) for token renewal
- **Token Storage**: Redis-based with automatic expiry

### Available Auth Endpoints

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/verify-email/:token` - Email verification
- `POST /api/auth/forgot-password` - Password reset request
- `POST /api/auth/reset-password` - Password reset
- `POST /api/auth/refresh` - Token refresh
- `POST /api/auth/logout` - User logout
- `POST /api/auth/google` - Google OAuth
- `GET /api/auth/me` - Current user profile

### Protected Routes

Use the `authenticateToken` middleware for protected endpoints:

```javascript
const { authenticateToken } = require('../middleware/auth');

router.get('/protected', authenticateToken, (req, res) => {
  // req.user contains authenticated user data
});
```

## 📍 Location Services

### Nearby Restaurant Discovery

```javascript
GET /api/restaurants/nearby?lat=40.7128&lng=-74.0060&radius=5
```

### Check-in System

```javascript
POST /api/restaurants/:id/checkin
{
  "location": {
    "lat": 40.7128,
    "lng": -74.0060,
    "accuracy": 10
  }
}
```

## 💳 Payment Integration

### Stripe Setup

1. Configure Stripe keys in environment variables
2. Set up webhook endpoints for payment events
3. Implement payment method management
4. Handle subscription billing

### Payment Endpoints

- `POST /api/payments/methods` - Add payment method
- `POST /api/payments/purchase-points` - Buy points
- `POST /api/payments/subscriptions` - Manage subscriptions
- `GET /api/payments/history` - Transaction history

## 📧 Communication Services

### Email System

- **Templates**: Handlebars-based email templates
- **Queue System**: Redis-based email queuing
- **Retry Logic**: Automatic retry with exponential backoff
- **Bulk Sending**: Batch email processing

### SMS System

- **Twilio Integration**: Reliable SMS delivery
- **Template Support**: Dynamic message templates
- **Verification Codes**: Phone number verification
- **Queue Management**: Failed SMS retry system

## 🔄 Background Jobs

### Bull Queue System

- **Email Processing**: Async email sending
- **SMS Processing**: Async SMS delivery
- **Analytics**: Data aggregation and reporting
- **Cleanup Tasks**: Database maintenance

### Cron Jobs

- **Daily Reports**: User activity summaries
- **Points Expiry**: Automatic point cleanup
- **Offer Management**: Expired offer cleanup
- **Subscription Renewals**: Payment reminders

## 📊 Monitoring & Analytics

### Logging

- **Winston Logger**: Structured logging with multiple transports
- **File Rotation**: Automatic log file management
- **Error Tracking**: Sentry integration for production

### Metrics

- **Prometheus**: Custom metrics collection
- **Health Checks**: Service health monitoring
- **Performance Tracking**: API response time monitoring

## 🧪 Testing

### Test Commands

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

### Test Structure

- **Unit Tests**: Individual function testing
- **Integration Tests**: API endpoint testing
- **E2E Tests**: Complete user journey testing

## 🚀 Deployment

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Configure production database
- [ ] Set up Redis cluster
- [ ] Configure SSL certificates
- [ ] Set up load balancer
- [ ] Configure monitoring tools
- [ ] Set up backup systems
- [ ] Configure CI/CD pipeline

### Docker Deployment

```bash
# Build image
docker build -t foodideals-backend .

# Run container
docker run -p 5000:5000 --env-file .env foodideals-backend
```

### Environment Variables

Ensure all required environment variables are set in production:

```bash
# Required for production
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@host:port/db
REDIS_URL=redis://host:port
JWT_SECRET=very-long-secure-secret
JWT_REFRESH_SECRET=another-very-long-secure-secret
```

## 🔒 Security Features

- **Helmet**: Security headers
- **Rate Limiting**: API abuse prevention
- **Input Validation**: Request data sanitization
- **CORS**: Cross-origin resource sharing
- **JWT Blacklisting**: Token invalidation
- **SQL Injection Prevention**: Prisma ORM protection
- **XSS Protection**: Content security policies

## 📈 Performance Optimization

- **Redis Caching**: Frequently accessed data
- **Database Indexing**: Optimized queries
- **Connection Pooling**: Database connection management
- **Compression**: Response compression
- **CDN Integration**: Static asset delivery

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:

- **Documentation**: Check the API docs at `/api-docs`
- **Issues**: Create an issue in the repository
- **Email**: support@foodideals.com

## 🔄 Changelog

### Version 1.0.0
- Initial release
- Complete authentication system
- Restaurant and offer management
- Payment processing integration
- Real-time features
- Comprehensive API documentation

---

**Built with ❤️ by the FoodiDeals Team**

