# CampusConnect - Student Internship and Social Platform

A comprehensive MERN stack application that combines social networking features with internship opportunities for students.

## Features

### 1. Social Media Platform
- **Posts**: Users can upload pictures and videos with text content
- **Daily Post Limits**: 
  - Default: 1 post per day
  - 2+ friends: 2 posts per day
  - 10+ friends: Unlimited posts per day
- **Interactions**: Like, comment, and share posts
- **Friend System**: Send/accept friend requests, view friends list

### 2. Forgot Password System
- **Daily Limit**: One password reset request per day
- **Random Password Generator**: Generates passwords with only upper/lowercase letters (no special characters or numbers)
- **Email/Phone Reset**: Support for both email and phone-based password reset
- **Warning System**: Prevents multiple daily reset attempts

### 3. Subscription Plans (Payment Gateway Integration)
- **Free Plan**: Apply to 1 internship
- **Bronze Plan**: ₹100/month - Apply to 3 internships
- **Silver Plan**: ₹300/month - Apply to 5 internships  
- **Gold Plan**: ₹1000/month - Unlimited internship applications
- **Time Restriction**: Payments only allowed between 10-11 AM IST
- **Payment Methods**: Razorpay and Stripe integration
- **Invoice System**: Automated email invoices with plan details

### 4. Resume Generation System
- **Premium Feature**: ₹50 per resume generation
- **OTP Verification**: Email verification before payment
- **Professional Templates**: Auto-generates PDF resumes
- **Profile Integration**: Automatically adds to student profile
- **Internship Integration**: Auto-attached when applying for internships

### 5. Multi-Language Support
- **6 Languages**: English, Spanish, Hindi, Portuguese, Chinese, French
- **Special French Verification**: Email OTP required for French language change
- **Translation System**: Complete UI translation
- **Language Analytics**: Usage statistics for admin users

### 6. Login Tracking System
- **Device Detection**: Browser, OS, desktop/mobile identification
- **IP Address Tracking**: Location and IP logging
- **Chrome OTP**: Special OTP requirement for Chrome browser logins
- **Mobile Time Restriction**: Mobile access only 10 AM - 1 PM IST
- **Login History**: Complete login history with analytics
- **Suspicious Activity Detection**: Alerts for unusual login patterns

## Technology Stack

### Backend
- **Node.js**: Runtime environment
- **Express.js**: Web framework
- **MongoDB**: Database with Mongoose ODM
- **JWT**: Authentication tokens
- **Bcrypt**: Password hashing
- **Multer**: File upload handling
- **Cloudinary**: Image/video storage
- **Nodemailer**: Email service
- **Razorpay**: Payment gateway
- **PDFKit**: Resume PDF generation

### Security & Middleware
- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **Rate Limiting**: API rate limiting
- **Data Validation**: Express validator
- **Compression**: Response compression

### Utilities
- **Moment.js**: Date/time handling with timezone support
- **User-Agent**: Device detection
- **GeoIP**: Location detection
- **i18next**: Internationalization

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd CampusConnect
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   
   Configure your environment variables:
   - MongoDB URI
   - JWT Secret
   - Email credentials (Gmail SMTP)
   - Razorpay API keys
   - Cloudinary credentials

4. **Start the application**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/verify-email` - Email verification
- `GET /api/auth/me` - Get current user

### Password Reset
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/verify-password-reset` - Verify reset OTP
- `POST /api/auth/change-password` - Change password

### Social Features
- `GET /api/posts` - Get posts feed
- `POST /api/posts` - Create new post
- `POST /api/posts/:id/like` - Like/unlike post
- `POST /api/posts/:id/comment` - Add comment
- `POST /api/posts/:id/share` - Share post

### User Management
- `GET /api/users/search` - Search users
- `POST /api/users/:id/friend-request` - Send friend request
- `GET /api/users/friends` - Get friends list
- `GET /api/users/:id` - Get user profile

### Payments
- `GET /api/payments/plans` - Get subscription plans
- `POST /api/payments/create-order` - Create payment order
- `POST /api/payments/verify-payment` - Verify payment
- `GET /api/payments/history` - Payment history

### Resume
- `POST /api/resume/request-otp` - Request resume generation OTP
- `POST /api/resume/verify-otp` - Verify OTP and create order
- `POST /api/resume/generate` - Generate resume
- `GET /api/resume/my-resume` - Get user's resume

### Language
- `GET /api/language/supported` - Get supported languages
- `POST /api/language/change-request` - Request language change
- `POST /api/language/verify-change` - Verify French language change
- `GET /api/language/current` - Get current language

### Tracking
- `GET /api/tracking/login-history` - Get login history
- `GET /api/tracking/current-session` - Get current session info
- `GET /api/tracking/device-analytics` - Get device analytics
- `GET /api/tracking/suspicious-logins` - Check suspicious activity

## Business Rules

### Post Limits
- Default users: 1 post per day
- Users with 2+ friends: 2 posts per day
- Users with 10+ friends: Unlimited posts per day
- Reset daily at midnight

### Password Reset
- Maximum 1 request per day per user
- Warning message for multiple attempts
- Random passwords: Only uppercase/lowercase letters

### Payment Time Restrictions
- Subscription payments: Only 10-11 AM IST
- Resume payments: No time restrictions
- Time zone: Asia/Kolkata

### Mobile Access
- General access: Anytime
- Chrome browser mobile: Requires OTP
- Mobile device access: Only 10 AM - 1 PM IST

### Language Verification
- French language change requires email OTP
- Other languages: Direct change
- Verification email sent in target language

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting on sensitive endpoints
- Device and location tracking
- Suspicious activity detection
- Email verification for sensitive operations
- Payment webhook verification
- Input validation and sanitization

## Deployment

1. **Production Environment Variables**
   - Set NODE_ENV=production
   - Configure production MongoDB URI
   - Set secure JWT secret
   - Configure production email service
   - Set up production payment gateway

2. **Database Setup**
   - Ensure MongoDB is accessible
   - Create appropriate indexes
   - Set up backup strategy

3. **File Storage**
   - Configure Cloudinary for production
   - Set up CDN if needed
   - Implement file cleanup strategies

4. **Monitoring**
   - Set up error logging
   - Monitor payment transactions
   - Track user engagement metrics
   - Monitor login patterns for security

## License

This project is licensed under the MIT License.

## Support

For support, email support@campusconnect.com or create an issue in the repository.