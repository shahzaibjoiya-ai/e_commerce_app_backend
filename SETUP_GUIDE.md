# E-Commerce Authentication System - Complete Setup Guide

## 📋 Project Overview

This is a complete JWT-based authentication system for an e-commerce platform with:
- ✅ User Registration & Login
- ✅ Email Verification
- ✅ Password Reset Functionality
- ✅ JWT Access & Refresh Tokens
- ✅ Role-Based Access Control (RBAC)
- ✅ PostgreSQL Database with Prisma ORM
- ✅ Email Service Integration
- ✅ CORS Configuration for Next.js

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL (local or remote)
- npm

### Step 1: Install Dependencies

All packages have been installed. To verify:
```bash
npm list @prisma/client @nestjs/jwt @nestjs/passport passport bcryptjs nodemailer
```

---

## 🗄️ Database Setup

### Step 1: Ensure PostgreSQL is Running

Make sure PostgreSQL is running on your machine:
```bash
# On Windows, check if service is running:
Get-Service | Where-Object {$_.Name -like "*postgres*"}

# Or start PostgreSQL service:
net start PostgreSQL
```

### Step 2: Create Database

Connect to PostgreSQL and create the database:
```bash
psql -U shahzaib -h localhost -c "CREATE DATABASE e_commerce_db;"
```

Or create it from Windows PowerShell:
```powershell
psql -U shahzaib -h localhost
# In psql:
CREATE DATABASE e_commerce_db;
\q
```

### Step 3: Run Prisma Migrations

Once PostgreSQL is running:
```bash
cd c:\Users\SC\Desktop\backend
npx prisma migrate dev --name init
```

This will:
1. Create all database tables
2. Generate Prisma Client
3. Create migration files

### Step 4: Verify Database

```bash
npx prisma studio
```

This opens a GUI to view your database.

---

## 🔐 Environment Configuration

Update `.env` file with your actual values:

```env
# Database Configuration
DATABASE_URL="postgresql://shahzaib:shahzaib@localhost:5432/e_commerce_db?schema=public"

# JWT Configuration
JWT_SECRET="change-this-to-a-random-secure-key-in-production"
JWT_EXPIRATION="15m"
JWT_REFRESH_SECRET="change-this-to-a-random-secure-key-in-production"
JWT_REFRESH_EXPIRATION="7d"

# Email Configuration (Gmail example)
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_USER="your-email@gmail.com"
EMAIL_PASSWORD="your-app-password"  # Use Gmail App Password, not your actual password
EMAIL_FROM="noreply@ecommerce.com"

# Application Configuration
PORT=3000
NODE_ENV="development"
FRONTEND_URL="http://localhost:3001"  # Your Next.js app URL
```

### Gmail Email Setup

1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password:
   - Go to myaccount.google.com
   - Select "Security" on the left
   - Find "App passwords" (only visible if 2FA is enabled)
   - Select Mail and Windows Computer
   - Copy the generated password to EMAIL_PASSWORD

---

## ▶️ Running the Application

### Development Mode
```bash
npm run start:dev
```

### Production Build
```bash
npm run build
npm run start:prod
```

### View Logs
The server should display:
```
Server running on port 3000
```

---

## 📁 Project Structure

```
src/
├── auth/
│   ├── dto/                    # Data Transfer Objects
│   │   ├── register.dto.ts
│   │   ├── login.dto.ts
│   │   ├── refresh-token.dto.ts
│   │   ├── password-reset.dto.ts
│   │   └── verify-email.dto.ts
│   ├── guards/                 # Route guards
│   │   ├── jwt-auth.guard.ts
│   │   └── roles.guard.ts
│   ├── decorators/             # Custom decorators
│   │   ├── roles.decorator.ts
│   │   └── current-user.decorator.ts
│   ├── strategies/             # Passport strategies
│   │   └── jwt.strategy.ts
│   ├── auth.service.ts         # Main auth logic
│   ├── auth.controller.ts      # Auth endpoints
│   └── auth.module.ts          # Auth module
├── prisma/
│   ├── prisma.service.ts       # Prisma client wrapper
│   ├── prisma.module.ts        # Prisma module
│   └── schema.prisma           # Database schema
├── mail/
│   ├── mail.service.ts         # Email service
│   └── mail.module.ts          # Mail module
├── admin/                      # Example protected module
│   ├── admin.controller.ts     # Admin routes (requires ADMIN role)
│   └── admin.module.ts
├── app.module.ts               # Main app module
└── main.ts                     # Application entry point
```

---

## 🧪 Testing the API

### Using cURL

#### 1. Register User
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email":"user@example.com",
    "password":"Password123",
    "firstName":"John",
    "lastName":"Doe"
  }'
```

#### 2. Verify Email
Check your email for the verification link, or get token from logs.
```bash
curl -X POST http://localhost:3000/auth/verify-email \
  -H "Content-Type: application/json" \
  -d '{"token":"email_verification_token_here"}'
```

#### 3. Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"user@example.com",
    "password":"Password123"
  }'
```

#### 4. Get Current User
```bash
curl -X GET http://localhost:3000/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```

---

## 🔌 Next.js Integration

### Example: Login Component

```typescript
// lib/auth.ts
export async function login(email: string, password: string) {
  const response = await fetch('http://localhost:3000/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) throw new Error('Login failed');

  const data = await response.json();
  
  // Store tokens
  localStorage.setItem('accessToken', data.tokens.accessToken);
  localStorage.setItem('refreshToken', data.tokens.refreshToken);
  
  return data.user;
}

export async function register(formData: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}) {
  const response = await fetch('http://localhost:3000/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData),
  });

  if (!response.ok) throw new Error('Registration failed');
  
  return response.json();
}

export async function getCurrentUser() {
  const token = localStorage.getItem('accessToken');
  if (!token) return null;

  const response = await fetch('http://localhost:3000/auth/me', {
    headers: { 'Authorization': `Bearer ${token}` },
  });

  if (!response.ok) return null;
  
  return response.json();
}

export async function logout() {
  const refreshToken = localStorage.getItem('refreshToken');
  
  if (refreshToken) {
    await fetch('http://localhost:3000/auth/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
      },
      body: JSON.stringify({ refreshToken }),
    });
  }
  
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
}

export async function refreshAccessToken() {
  const refreshToken = localStorage.getItem('refreshToken');
  if (!refreshToken) throw new Error('No refresh token');

  const response = await fetch('http://localhost:3000/auth/refresh-token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  if (!response.ok) throw new Error('Token refresh failed');

  const data = await response.json();
  localStorage.setItem('accessToken', data.accessToken);
  
  return data.accessToken;
}
```

### Example: Protected API Call Hook

```typescript
// hooks/useFetch.ts
import { useState, useEffect } from 'react';

export function useFetch<T>(url: string, options: RequestInit = {}) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        const headers = {
          'Content-Type': 'application/json',
          ...options.headers,
        };

        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(url, { ...options, headers });

        if (response.status === 401) {
          // Token expired, refresh it
          await refreshAccessToken();
          // Retry the request
          return fetchData();
        }

        if (!response.ok) throw new Error('API request failed');

        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [url]);

  return { data, loading, error };
}
```

---

## 🛡️ Security Considerations

### 1. Token Storage
- **Short-lived Access Token**: 15 minutes (in memory or secure httpOnly cookie)
- **Long-lived Refresh Token**: 7 days (secure httpOnly cookie only)

### 2. HTTPS/TLS
Always use HTTPS in production. Update `main.ts` for production:
```typescript
app.enableCors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
});
```

### 3. Password Security
- Minimum 6 characters (increase in production)
- Hashed with bcryptjs (10 rounds)

### 4. Rate Limiting
Consider adding rate limiting to login/register endpoints:
```bash
npm install @nestjs/throttler
```

### 5. Input Validation
All DTOs use `class-validator` for validation.

---

## 📊 Database Schema

### User Table
```sql
CREATE TABLE "User" (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  firstName TEXT,
  lastName TEXT,
  password TEXT NOT NULL,
  role ENUM('USER', 'ADMIN', 'SELLER') DEFAULT 'USER',
  isEmailVerified BOOLEAN DEFAULT false,
  phoneNumber TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP,
  deletedAt TIMESTAMP
);
```

### RefreshToken Table
```sql
CREATE TABLE "RefreshToken" (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL REFERENCES "User"(id),
  token TEXT UNIQUE NOT NULL,
  expiresAt TIMESTAMP NOT NULL,
  revokedAt TIMESTAMP,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### EmailVerificationToken Table
```sql
CREATE TABLE "EmailVerificationToken" (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL REFERENCES "User"(id),
  token TEXT UNIQUE NOT NULL,
  expiresAt TIMESTAMP NOT NULL,
  status ENUM('PENDING', 'VERIFIED', 'EXPIRED') DEFAULT 'PENDING',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### PasswordResetToken Table
```sql
CREATE TABLE "PasswordResetToken" (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL REFERENCES "User"(id),
  token TEXT UNIQUE NOT NULL,
  expiresAt TIMESTAMP NOT NULL,
  used BOOLEAN DEFAULT false,
  usedAt TIMESTAMP,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🐛 Troubleshooting

### Issue: Database Connection Error
```
Error: P1001 - Can't reach database server
```
**Solution**: Ensure PostgreSQL is running:
```bash
# Windows
net start PostgreSQL

# Or check service:
Get-Service PostgreSQL*
```

### Issue: Email Not Sending
**Solution**: 
- Verify EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASSWORD in .env
- For Gmail: Use App Password, not your account password
- Check firewall/antivirus blocking SMTP

### Issue: CORS Error
**Solution**: Verify FRONTEND_URL in .env matches your Next.js app:
```env
FRONTEND_URL="http://localhost:3001"  # Change 3001 to your port
```

### Issue: Token Validation Failed
**Solution**: Ensure JWT_SECRET and JWT_REFRESH_SECRET are set:
```bash
echo $env:JWT_SECRET  # Windows
echo $JWT_SECRET      # Linux/Mac
```

---

## 📚 Useful Commands

```bash
# Start development server
npm run start:dev

# Build for production
npm run build

# Run migrations
npx prisma migrate dev --name feature_name

# View database GUI
npx prisma studio

# Generate Prisma Client
npx prisma generate

# Reset database (WARNING: Deletes all data)
npx prisma migrate reset

# Check for issues
npm run lint

# Format code
npm run format
```

---

## ✅ Checklist for Production

- [ ] Change all SECRET keys to strong random values
- [ ] Update EMAIL configuration with production email service
- [ ] Configure environment variables securely
- [ ] Enable HTTPS/TLS
- [ ] Set NODE_ENV=production
- [ ] Implement rate limiting
- [ ] Add 2FA/MFA
- [ ] Setup monitoring and logging
- [ ] Configure backup strategy for database
- [ ] Setup automated security patches
- [ ] Add API versioning
- [ ] Configure deployment pipeline
- [ ] Test all authentication flows
- [ ] Review security best practices

---

## 📖 Additional Resources

- [NestJS Authentication](https://docs.nestjs.com/techniques/authentication)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc7519)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)

---

## 💡 Next Steps

1. **Test all authentication endpoints** with the provided cURL examples
2. **Integrate with your Next.js frontend** using the provided examples
3. **Configure email service** with your production provider
4. **Implement additional features** like 2FA, OAuth, etc.
5. **Setup monitoring** and error tracking
6. **Deploy to production** with proper security measures

---

## 📞 Support

For issues or questions:
1. Check API_DOCUMENTATION.md for endpoint details
2. Review error messages in the logs
3. Check database schema with `npx prisma studio`
4. Verify environment variables are set correctly

Happy coding! 🚀
