# KCS Voting System Backend

A comprehensive voting system backend built with NestJS, TypeORM, and PostgreSQL.

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Create a `.env` file in the root directory with the following variables:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USER=your_db_username
DB_PASSWORD=your_db_password
DB_NAME=kcsvoting
DB_SSL=false

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=1h

# Paystack Configuration
PAYSTACK_SECRET_KEY=your_paystack_secret_key_here
PAYSTACK_PUBLIC_KEY=your_paystack_public_key_here

# QR Code Configuration
QR_CODE_SECRET=your-qr-code-secret-key-here

# Application Configuration
PORT=3000
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

### 3. Database Setup

1. Create a PostgreSQL database named `kcsvoting`
2. Run the SQL schema from `sql/schema.sql` to create all tables

### 4. Run the Application

```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

## API Endpoints

The API will be available at `http://localhost:3000/api`

### Available Modules:

- **Users**: `/api/users`
- **Institutions**: `/api/institutions`
- **Events**: `/api/events`
- **Votes**: `/api/votes`
- **Payments**: `/api/payments`
- **Dashboard**: `/api/dashboard`
- **OTP**: `/api/otp`

## Features

- ✅ User authentication and authorization
- ✅ Institution management
- ✅ Event and category management
- ✅ Candidate management
- ✅ Voting system with payment integration
- ✅ Real-time vote counting and statistics
- ✅ Audit logging
- ✅ Dashboard analytics
- ✅ OTP verification system
- ✅ Soft delete functionality
- ✅ TypeScript support
- ✅ Input validation
- ✅ CORS enabled

## Development

```bash
# Run linting
npm run lint

# Run tests
npm run test

# Run tests with coverage
npm run test:cov
```
