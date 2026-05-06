# E-Commerce Authentication System API Documentation

## Overview
This is a complete JWT-based authentication system for an e-commerce web app with email verification, password reset, and role-based access control.

## Base URL
```
http://localhost:3000
```

## Authentication
All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <access_token>
```

---

## Endpoints

### 1. Register User
**POST** `/auth/register`

Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890"
}
```

**Response (201):**
```json
{
  "message": "User registered successfully. Please verify your email.",
  "user": {
    "id": "user_id_123",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe"
  }
}
```

---

### 2. Login User
**POST** `/auth/login`

Authenticate user and receive JWT tokens.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "user": {
    "id": "user_id_123",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "USER"
  },
  "tokens": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**
- `401 Unauthorized`: Invalid credentials
- `400 Bad Request`: Email not verified

---

### 3. Verify Email
**POST** `/auth/verify-email`

Verify user email using the token sent to their email.

**Request Body:**
```json
{
  "token": "email_verification_token"
}
```

**Response (200):**
```json
{
  "message": "Email verified successfully"
}
```

---

### 4. Request Password Reset
**POST** `/auth/request-password-reset`

Request a password reset link.

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response (200):**
```json
{
  "message": "If email exists, password reset link will be sent"
}
```

---

### 5. Reset Password
**POST** `/auth/reset-password`

Reset password using the token sent to email.

**Request Body:**
```json
{
  "token": "password_reset_token",
  "newPassword": "newSecurePassword123"
}
```

**Response (200):**
```json
{
  "message": "Password reset successfully"
}
```

---

### 6. Refresh Access Token
**POST** `/auth/refresh-token`

Get a new access token using the refresh token.

**Request Body:**
```json
{
  "refreshToken": "refresh_token"
}
```

**Response (200):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### 7. Get Current User
**GET** `/auth/me`

Get current authenticated user information.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (200):**
```json
{
  "id": "user_id_123",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "role": "USER",
  "isEmailVerified": true,
  "phoneNumber": "+1234567890",
  "createdAt": "2024-05-05T10:30:00Z"
}
```

---

### 8. Logout
**POST** `/auth/logout`

Logout user and revoke refresh token.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "refreshToken": "refresh_token"
}
```

**Response (200):**
```json
{
  "message": "Logged out successfully"
}
```

---

## User Roles

The system supports three user roles:
- **USER**: Regular customer (default)
- **ADMIN**: Administrator with full system access
- **SELLER**: Seller account for marketplace

### Role-Based Access Example

To protect routes with specific roles, use the `@Roles()` decorator with `@UseGuards(JwtAuthGuard, RolesGuard)`:

```typescript
@Get('admin/users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
async getAllUsers() {
  // Only ADMIN role can access
}
```

---

## Database Models

### User
- `id`: Unique identifier
- `email`: User email (unique)
- `password`: Hashed password
- `firstName`: First name
- `lastName`: Last name
- `role`: User role (USER, ADMIN, SELLER)
- `isEmailVerified`: Email verification status
- `phoneNumber`: Contact number
- `createdAt`: Account creation date
- `updatedAt`: Last update date
- `deletedAt`: Soft delete date

### RefreshToken
- `id`: Unique identifier
- `userId`: User reference
- `token`: JWT refresh token
- `expiresAt`: Token expiration
- `revokedAt`: Revocation date (for logout)

### EmailVerificationToken
- `id`: Unique identifier
- `userId`: User reference
- `token`: Verification token
- `expiresAt`: Token expiration (24 hours)
- `status`: Verification status

### PasswordResetToken
- `id`: Unique identifier
- `userId`: User reference
- `token`: Reset token
- `expiresAt`: Token expiration (1 hour)
- `used`: Whether token has been used
- `usedAt`: When token was used

---

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid input data",
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Invalid credentials",
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "This action requires one of the following roles: ADMIN",
  "error": "Forbidden"
}
```

### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Email already registered",
  "error": "Conflict"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "error": "Internal Server Error"
}
```

---

## Next.js Frontend Integration

### Store Access Token (localStorage or cookie)
```javascript
const response = await fetch('http://localhost:3000/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password }),
});

const data = await response.json();
localStorage.setItem('accessToken', data.tokens.accessToken);
localStorage.setItem('refreshToken', data.tokens.refreshToken);
```

### Use Access Token in Requests
```javascript
const response = await fetch('http://localhost:3000/auth/me', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
    'Content-Type': 'application/json',
  },
});
```

### Handle Token Refresh
```javascript
async function refreshAccessToken() {
  const response = await fetch('http://localhost:3000/auth/refresh-token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      refreshToken: localStorage.getItem('refreshToken'),
    }),
  });

  const data = await response.json();
  localStorage.setItem('accessToken', data.accessToken);
  return data.accessToken;
}
```

---

## Environment Variables Required

```
DATABASE_URL=postgresql://user:password@localhost:5432/e_commerce_db?schema=public
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret-key
JWT_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@ecommerce.com
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:3001
```

---

## Security Best Practices

1. **Never store sensitive keys in code** - Use environment variables
2. **Use HTTPS in production** - Ensures tokens are encrypted in transit
3. **Set short access token expiration** - Default 15 minutes
4. **Implement refresh token rotation** - Revoke old tokens
5. **Store tokens securely** - Use httpOnly cookies in production
6. **Validate all inputs** - Server-side validation is enforced
7. **Rate limiting** - Implement on login/register endpoints
8. **Password requirements** - Enforce strong passwords
9. **Email verification** - Verify user email before allowing login
10. **Two-factor authentication** - Consider implementing 2FA

---

## Running the Application

### Prerequisites
- Node.js (v18+)
- PostgreSQL (running locally or remote)
- npm

### Installation
```bash
npm install
```

### Database Setup
```bash
npx prisma migrate dev --name init
```

### Running the Server
```bash
npm run start:dev
```

### Generate Prisma Client
```bash
npx prisma generate
```

---

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"Password123","firstName":"John","lastName":"Doe"}'
```

### Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"Password123"}'
```

### Get Current User
```bash
curl -X GET http://localhost:3000/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## Support & Troubleshooting

- **Email not sending**: Check EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASSWORD in .env
- **Database connection error**: Ensure PostgreSQL is running and DATABASE_URL is correct
- **CORS error**: Verify FRONTEND_URL in .env matches your Next.js application URL
- **Token validation failed**: Check JWT_SECRET and JWT_REFRESH_SECRET
