# Fitzy Store - Enterprise Ecommerce & ERP System

## Project Overview
A full-scale, Shopify-level ecommerce platform combined with an ERP-grade Admin System, optimized for the Bangladesh ecommerce ecosystem.

## Technology Stack
- **Frontend & Admin**: Next.js 16 (App Router), TypeScript, TailwindCSS 4, Radix UI
- **Backend**: Next.js Route Handlers, Node.js runtime
- **Database**: PostgreSQL with Prisma ORM
- **Realtime**: Socket.io (self-hosted WebSocket)
- **Background Jobs**: BullMQ with Redis
- **Authentication**: NextAuth.js v5

## Project Structure

```
fitzy_store/
├── prisma/
│   └── schema.prisma          # Complete database schema (100+ models)
├── public/
│   └── images/                # Static images
├── src/
│   ├── app/
│   │   ├── (admin)/           # Admin ERP Panel
│   │   │   ├── layout.tsx
│   │   │   ├── dashboard/
│   │   │   ├── orders/
│   │   │   ├── products/
│   │   │   ├── categories/
│   │   │   ├── collections/
│   │   │   ├── inventory/
│   │   │   ├── procurement/
│   │   │   ├── customers/
│   │   │   ├── payments/
│   │   │   ├── fraud/
│   │   │   ├── courier/
│   │   │   ├── finance/
│   │   │   ├── marketing/
│   │   │   ├── customization/
│   │   │   ├── support/
│   │   │   ├── messaging/
│   │   │   ├── pos/
│   │   │   ├── reports/
│   │   │   └── settings/
│   │   ├── (storefront)/      # Customer-facing Website
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx       # Home page
│   │   │   ├── products/
│   │   │   ├── categories/
│   │   │   ├── cart/
│   │   │   ├── checkout/
│   │   │   ├── wishlist/
│   │   │   ├── orders/
│   │   │   ├── account/
│   │   │   ├── search/
│   │   │   ├── pages/
│   │   │   └── tracking/
│   │   ├── api/               # API Route Handlers
│   │   │   ├── auth/
│   │   │   ├── store/
│   │   │   ├── admin/
│   │   │   ├── notifications/
│   │   │   ├── push/
│   │   │   └── upload/
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   └── page.tsx
│   ├── components/
│   │   ├── ui/                # shadcn/ui components
│   │   ├── layout/            # Layout components
│   │   └── forms/             # Form components
│   ├── hooks/                 # Custom React hooks
│   ├── lib/
│   │   ├── prisma.ts          # Prisma client
│   │   ├── utils.ts           # Utility functions
│   │   └── constants.ts       # App constants
│   ├── services/              # Business logic services
│   │   ├── auth/
│   │   ├── orders/
│   │   ├── products/
│   │   ├── inventory/
│   │   ├── customers/
│   │   ├── payments/
│   │   ├── fraud/
│   │   ├── courier/
│   │   ├── finance/
│   │   ├── marketing/
│   │   ├── support/
│   │   ├── messaging/
│   │   ├── notifications/
│   │   ├── pos/
│   │   └── reports/
│   ├── types/
│   │   ├── index.ts           # Core types
│   │   └── api.ts             # API request/response types
│   └── workers/               # Background job workers
├── .env                       # Environment variables
├── package.json
├── tsconfig.json
└── README.md
```

## Features Implemented

### Storefront (Customer Side)
- [x] Home page with hero, categories, flash sale, featured products
- [x] Header with search, cart, wishlist
- [x] Footer with links and payment methods
- [ ] Product listing with filters
- [ ] Product details with variants
- [ ] Cart management
- [ ] Checkout (guest + registered)
- [ ] Manual payment proof upload
- [ ] Order tracking
- [ ] Customer account

### Admin ERP Panel
- [x] Admin layout with sidebar navigation
- [x] Dashboard with KPIs and alerts
- [ ] Order management
- [ ] Product management
- [ ] Inventory tracking
- [ ] Procurement & suppliers
- [ ] Customer CRM
- [ ] Payment verification queue
- [ ] Fraud detection
- [ ] Courier automation (Steadfast)
- [ ] Finance & accounting
- [ ] Marketing & promotions
- [ ] Website customization
- [ ] Support tickets
- [ ] Website messaging
- [ ] POS system
- [ ] Reports & analytics
- [ ] Settings & RBAC

### Database Schema
- [x] Identity & Access (RBAC)
- [x] Customers & Profiles
- [x] Products & Catalog
- [x] Pricing & Promotions
- [x] Cart & Checkout
- [x] Orders & Fulfillment
- [x] Payments
- [x] Courier & Tracking
- [x] Inventory & Procurement
- [x] Returns & Exchanges
- [x] Support & Messaging
- [x] Notifications
- [x] Content & Customization
- [x] POS
- [x] Finance
- [x] Fraud & Risk

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis (for BullMQ)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your database URL and other settings
```

3. Generate Prisma client:
```bash
npx prisma generate
```

4. Run database migrations:
```bash
npx prisma migrate dev
```

5. Seed the database (optional):
```bash
npx prisma db seed
```

6. Start development server:
```bash
npm run dev
```

### Environment Variables

```env
DATABASE_URL="postgresql://user:password@localhost:5432/fitzy"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# Redis
REDIS_URL="redis://localhost:6379"

# S3 Storage
S3_BUCKET=""
S3_REGION=""
S3_ACCESS_KEY=""
S3_SECRET_KEY=""

# Steadfast Courier
STEADFAST_API_KEY=""
STEADFAST_SECRET=""

# SMTP (for emails)
SMTP_HOST=""
SMTP_PORT=""
SMTP_USER=""
SMTP_PASS=""
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `POST /api/auth/register` - Customer registration
- `GET /api/me` - Get current user

### Storefront
- `GET /api/store/categories` - List categories
- `GET /api/store/products` - List products
- `GET /api/store/products/:id` - Get product
- `POST /api/store/cart/items` - Add to cart
- `POST /api/store/checkout` - Create order
- `POST /api/store/payments/manual-proof` - Upload payment proof

### Admin
- `GET /api/admin/dashboard/kpis` - Dashboard KPIs
- `GET /api/admin/orders` - List orders
- `POST /api/admin/orders/:id/status` - Update order status
- `GET /api/admin/products` - List products
- ... (see full API documentation)

## Roles & Permissions

| Role | Permissions |
|------|-------------|
| Admin | All permissions |
| Manager | Orders, products, courier, customization (no finance) |
| Accountant | Finance, payments, reports (no product deletion) |
| Support | Tickets, messaging, customers (read-only orders) |
| Warehouse | Inventory, packing, labels (no prices/finance) |
| Marketing | Coupons, flash sales, content, reports |

## License
Proprietary - Full ownership of source code.
