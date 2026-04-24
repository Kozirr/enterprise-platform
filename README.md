# Enterprise E-Commerce Platform

A Shopify-style enterprise e-commerce platform built with Next.js App Router, TypeScript, Prisma, and Tailwind CSS. This project demonstrates enterprise-grade backend integration patterns including secure API infrastructure, JWT authentication, server actions, real-time data fetching with SWR, and comprehensive audit logging.

## Platform Rationale

I chose the **E-commerce Platform (Shopify-style)** because it naturally encompasses all the critical backend integration patterns required for enterprise applications:

- **Payment Processing Simulation**: Mock payment gateway with webhook-style status updates
- **Inventory Management**: Real-time stock tracking with low-stock alerts
- **Order Lifecycle Management**: Multi-status order workflows with RBAC-protected transitions
- **Customer Data Protection**: Secure authentication, input validation, and audit trails
- **Fraud Prevention Simulation**: Business rules like stock validation and price integrity checks

## Tech Stack

- **Framework**: Next.js 16 (App Router) with React Server Components
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **Database**: SQLite with Prisma ORM
- **Authentication**: JWT (jsonwebtoken) with bcryptjs password hashing
- **Data Fetching**: SWR for client-side caching and revalidation
- **Validation**: Zod schemas for all API inputs and forms
- **Charts**: Recharts for analytics visualization

## Project Structure

```
enterprise-platform/
├── app/
│   ├── actions/          # Server Actions for forms
│   ├── api/              # REST API routes
│   ├── dashboard/        # Admin/Seller dashboard pages
│   ├── products/         # Public product catalog
│   ├── cart/             # Shopping cart
│   ├── checkout/         # Checkout flow
│   ├── orders/           # Order history
│   ├── login/            # Authentication pages
│   └── register/
├── components/ui/        # shadcn/ui components
├── lib/
│   ├── auth.ts           # JWT utilities
│   ├── db.ts             # Prisma client
│   ├── validations.ts    # Zod schemas
│   ├── audit.ts          # Audit logging
│   ├── contexts/         # React contexts
│   └── hooks/            # Custom hooks
├── prisma/
│   ├── schema.prisma     # Database schema
│   └── seed.ts           # Seed script
└── middleware.ts         # Route protection
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - Secure logout
- `GET /api/auth/me` - Current user
- `POST /api/auth/refresh` - Token refresh

### Products
- `GET /api/products` - List products (pagination, filtering, search)
- `POST /api/products` - Create product (Admin/Seller only)
- `GET /api/products/:id` - Get product details
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Soft delete product

### Orders
- `GET /api/orders` - List orders (role-scoped)
- `POST /api/orders` - Create order from cart
- `GET /api/orders/:id` - Get order details
- `PATCH /api/orders/:id` - Update order status

### Cart
- `GET /api/cart` - Get cart items
- `POST /api/cart` - Add item to cart
- `DELETE /api/cart?id=...` - Remove item from cart

### Webhooks
- `POST /api/webhooks/payment-status` - Mock payment gateway webhook

## Key Features

### 1. Enterprise Authentication (from scratch)
- JWT access tokens (15 min expiry) in httpOnly cookies
- Refresh tokens (7 days) stored in database for revocation support
- Role-based access control: CUSTOMER, SELLER, ADMIN
- Middleware-based route protection for pages and API routes
- Progressive enhancement: forms work without JavaScript

### 2. Secure API Infrastructure
- Input validation with Zod on every endpoint
- Proper HTTP status codes and structured error responses
- CORS configuration
- Audit logging on all mutations
- Stock validation during checkout to prevent overselling

### 3. Server Actions
- Form submissions processed securely on the server
- `createProductAction` for admin/seller product creation
- `checkoutAction` for order processing with inventory adjustment
- `updateOrderStatusAction` for order workflow management
- Cache revalidation after mutations

### 4. Enterprise Data Fetching
- SWR for client-side data with caching and revalidation
- Real-time polling on dashboard (10s for orders, 30s for products)
- Optimistic UI updates for cart operations
- Skeleton loading states throughout the UI
- Keep-previous-data for pagination

### 5. Mock Payment Gateway
- Simulated Stripe-style payment flow
- Webhook endpoint for async status updates
- Payment status transitions: PENDING → PROCESSING → SUCCEEDED/FAILED
- Fraud simulation rules (e.g., stock validation, price verification)

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Set up the database:
```bash
npx prisma migrate dev
npx prisma db seed
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@enterprise.com | admin123 |
| Customer | customer@example.com | customer123 |
| Seller | seller@enterprise.com | seller123 |

## Environment Variables

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-jwt-secret"
REFRESH_SECRET="your-refresh-secret"
```

## Security Considerations

- All passwords are hashed with bcrypt (10 rounds)
- JWT tokens are stored in httpOnly, secure, sameSite=strict cookies
- Input validation with Zod prevents injection attacks
- Audit logs track all mutations (user, action, entity, timestamp)
- Role-based middleware enforces authorization
- Prisma parameterized queries prevent SQL injection
