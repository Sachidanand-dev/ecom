# E-Commerce App — Architecture & Technical Plan

## Overview

**Single-vendor e-commerce platform** with a customer-facing storefront and a powerful admin panel. Built with React + TypeScript + Tailwind CSS on the frontend, Node.js + Express + TypeScript on the backend, and MongoDB (local) as the database. Auth uses single JWT token-based authentication.

---

## Architecture Diagram

```mermaid
flowchart TB
    subgraph Frontend["React + Vite + Tailwind CSS"]
        direction TB
        Router["React Router v7"]
        Store["Customer Storefront"]
        Admin["Admin Panel"]
        Router --> Store
        Router --> Admin
    end

    subgraph Backend["Node.js + Express API"]
        direction TB
        MW["Middleware Layer\n- Auth (JWT)\n- Validation\n- Error Handler\n- Upload"]
        RTS["Route Handlers"]
        SVC["Service Layer\nBusiness Logic"]
        MW --> RTS --> SVC
    end

    subgraph Data["Data Layer"]
        DB["MongoDB\n(Mongoose ODM)"]
        FS["File System\n(Product Images)"]
    end

    Frontend -->|"REST API\n/api/*"| Backend
    SVC --> DB
    SVC --> FS
```

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 19 + TypeScript 6 | UI Framework |
| Bundler | Vite 8 | Build & dev server |
| Styling | Tailwind CSS v4 | Utility-first CSS |
| Routing | React Router v7 | Client-side routing |
| HTTP Client | Axios | API communication |
| State | React Context + useReducer | Auth, Cart, Theme state |
| Backend | Node.js + Express | REST API server |
| Language | TypeScript 6 | Type safety across stack |
| Database | MongoDB 7 + Mongoose 8 | Document database |
| Auth | JWT (jsonwebtoken) | Single token authentication |
| Validation | Zod | Schema validation |
| File Upload | Multer | Product image uploads |
| Password | bcryptjs | Password hashing |

---

## Data Models (MongoDB Collections)

### 1. User
```typescript
{
  _id: ObjectId,
  name: string,
  email: string (unique),
  password: string (hashed),
  role: "customer" | "admin",
  phone: string,
  addresses: [{
    label: string,        // "Home", "Work"
    street: string,
    city: string,
    state: string,
    zip: string,
    country: string,
    isDefault: boolean
  }],
  wishlist: [ObjectId],   // ref: Product
  createdAt: Date,
  updatedAt: Date
}
```

### 2. Category
```typescript
{
  _id: ObjectId,
  name: string,
  slug: string (unique),
  description: string,
  image: string,          // file path
  parent: ObjectId | null, // ref: Category (subcategories)
  isActive: boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### 3. Product
```typescript
{
  _id: ObjectId,
  name: string,
  slug: string (unique),
  description: string,
  shortDescription: string,
  price: number,
  compareAtPrice: number, // original/strike-through price
  costPrice: number,      // for admin margin tracking
  sku: string (unique),
  barcode: string,
  category: ObjectId,     // ref: Category
  tags: [string],
  images: [{
    url: string,
    alt: string,
    isPrimary: boolean
  }],
  variants: [{
    name: string,         // "Size", "Color"
    value: string,        // "Large", "Red"
    price: number,        // price adjustment
    stock: number,
    sku: string
  }],
  stock: number,          // base stock
  isActive: boolean,
  isFeatured: boolean,
  rating: {
    average: number,
    count: number
  },
  seo: {
    metaTitle: string,
    metaDescription: string
  },
  createdAt: Date,
  updatedAt: Date
}
```

### 4. Cart
```typescript
{
  _id: ObjectId,
  user: ObjectId,         // ref: User
  items: [{
    product: ObjectId,    // ref: Product
    variant: string,      // variant key if applicable
    quantity: number,
    price: number         // snapshot at add-to-cart time
  }],
  updatedAt: Date
}
```

### 5. Order
```typescript
{
  _id: ObjectId,
  orderNumber: string (unique),  // e.g., "ORD-20260526-00001"
  user: ObjectId,                // ref: User
  items: [{
    product: ObjectId,           // ref: Product
    name: string,                // snapshot
    sku: string,                 // snapshot
    price: number,               // snapshot
    quantity: number,
    total: number
  }],
  shippingAddress: {
    street: string,
    city: string,
    state: string,
    zip: string,
    country: string
  },
  billingAddress: { /* same shape */ },
  payment: {
    method: "card" | "cod" | "upi",
    status: "pending" | "completed" | "failed" | "refunded",
    transactionId: string,       // simulated
    paidAt: Date
  },
  subtotal: number,
  tax: number,
  shippingCost: number,
  discount: number,
  couponCode: string,
  total: number,
  status: "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled" | "returned",
  statusHistory: [{
    status: string,
    timestamp: Date,
    note: string
  }],
  tracking: {
    carrier: string,
    trackingNumber: string,
    estimatedDelivery: Date
  },
  notes: string,
  createdAt: Date,
  updatedAt: Date
}
```

### 6. Review
```typescript
{
  _id: ObjectId,
  user: ObjectId,         // ref: User
  product: ObjectId,      // ref: Product
  order: ObjectId,        // ref: Order (verified purchase)
  rating: number,         // 1-5
  title: string,
  comment: string,
  isApproved: boolean,
  createdAt: Date
}
```

### 7. Coupon
```typescript
{
  _id: ObjectId,
  code: string (unique, uppercase),
  description: string,
  type: "percentage" | "fixed",
  value: number,
  minOrderAmount: number,
  maxDiscount: number,
  usageLimit: number,
  usedCount: number,
  isActive: boolean,
  expiresAt: Date,
  createdAt: Date
}
```

---

## API Endpoints

### Auth (`/api/auth`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/register` | No | Register new customer |
| POST | `/login` | No | Login, returns JWT token |
| GET | `/me` | Yes | Get current user profile |
| PUT | `/me` | Yes | Update profile |
| PUT | `/address` | Yes | Add/update addresses |

### Products (`/api/products`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/` | No | List products (paginated, filterable) |
| GET | `/:slug` | No | Single product detail |
| POST | `/` | Admin | Create product |
| PUT | `/:id` | Admin | Update product |
| DELETE | `/:id` | Admin | Delete product (soft) |
| POST | `/:id/reviews` | Yes | Submit review |
| GET | `/:id/reviews` | No | Get product reviews |

### Categories (`/api/categories`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/` | No | List all categories |
| GET | `/:slug` | No | Category with products |
| POST | `/` | Admin | Create category |
| PUT | `/:id` | Admin | Update category |
| DELETE | `/:id` | Admin | Delete category |

### Cart (`/api/cart`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/` | Yes | Get user cart |
| POST | `/items` | Yes | Add item to cart |
| PUT | `/items/:itemId` | Yes | Update quantity |
| DELETE | `/items/:itemId` | Yes | Remove item |
| DELETE | `/` | Yes | Clear cart |

### Orders (`/api/orders`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/` | Yes | Create order (from cart) |
| GET | `/` | Yes | User's order history |
| GET | `/:id` | Yes | Order detail |
| GET | `/admin` | Admin | All orders (admin) |
| PUT | `/:id/status` | Admin | Update order status |

### Payment (`/api/payment`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/process` | Yes | Simulated payment processing |

### Coupons (`/api/coupons`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/` | Admin | List coupons |
| POST | `/` | Admin | Create coupon |
| PUT | `/:id` | Admin | Update coupon |
| DELETE | `/:id` | Admin | Delete coupon |
| POST | `/validate` | Yes | Validate & apply coupon |

### Admin Dashboard (`/api/admin`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/stats` | Admin | Dashboard stats (revenue, orders, users) |
| GET | `/sales-report` | Admin | Sales report with date range |
| GET | `/users` | Admin | List all users |

### Upload (`/api/upload`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/image` | Admin | Upload product/category image |
| POST | `/images` | Admin | Upload multiple images |

---

## Frontend Routes

### Customer Storefront
| Path | Page | Description |
|------|------|-------------|
| `/` | HomePage | Hero, featured products, categories |
| `/products` | ProductList | Grid with filters, search, sort |
| `/products/:slug` | ProductDetail | Full product view, images, reviews |
| `/categories/:slug` | CategoryPage | Products by category |
| `/cart` | CartPage | Cart items, proceed to checkout |
| `/checkout` | CheckoutPage | Address, shipping, payment |
| `/orders` | OrderHistory | User's orders list |
| `/orders/:id` | OrderDetail | Single order details |
| `/wishlist` | WishlistPage | Saved wishlist items |
| `/profile` | ProfilePage | Edit profile, addresses |
| `/login` | LoginPage | Sign in |
| `/register` | RegisterPage | Create account |

### Admin Panel (`/admin`)
| Path | Page | Description |
|------|------|-------------|
| `/admin` | Dashboard | Stats cards, charts, recent orders |
| `/admin/products` | ProductManager | Table, search, bulk actions |
| `/admin/products/new` | ProductEditor | Create new product |
| `/admin/products/:id/edit` | ProductEditor | Edit existing product |
| `/admin/categories` | CategoryManager | CRUD categories |
| `/admin/orders` | OrderManager | All orders, filter by status |
| `/admin/orders/:id` | OrderDetail | View & update order status |
| `/admin/coupons` | CouponManager | CRUD coupons |
| `/admin/users` | UserManager | View users, change roles |
| `/admin/reviews` | ReviewManager | Approve/reject reviews |
| `/admin/reports` | ReportsPage | Sales, inventory reports |

---

## Project Structure

```
ecom_app/
├── client/                          # React frontend (Vite)
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── api/                     # Axios instance, interceptors
│   │   │   ├── axios.ts
│   │   │   ├── auth.api.ts
│   │   │   ├── product.api.ts
│   │   │   ├── cart.api.ts
│   │   │   ├── order.api.ts
│   │   │   ├── category.api.ts
│   │   │   ├── coupon.api.ts
│   │   │   └── upload.api.ts
│   │   ├── components/
│   │   │   ├── ui/                  # Reusable: Button, Input, Modal, Badge, Spinner, Toast, Pagination, etc.
│   │   │   ├── layout/
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── Footer.tsx
│   │   │   │   ├── Sidebar.tsx      # Admin sidebar
│   │   │   │   └── MobileMenu.tsx
│   │   │   ├── product/
│   │   │   │   ├── ProductCard.tsx
│   │   │   │   ├── ProductGrid.tsx
│   │   │   │   ├── ProductFilters.tsx
│   │   │   │   ├── StarRating.tsx
│   │   │   │   └── ReviewList.tsx
│   │   │   ├── cart/
│   │   │   │   ├── CartItem.tsx
│   │   │   │   └── CartSummary.tsx
│   │   │   └── admin/
│   │   │       ├── StatCard.tsx
│   │   │       ├── DataTable.tsx
│   │   │       ├── OrderTimeline.tsx
│   │   │       └── ImageUpload.tsx
│   │   ├── contexts/
│   │   │   ├── AuthContext.tsx
│   │   │   ├── CartContext.tsx
│   │   │   └── ToastContext.tsx
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useCart.ts
│   │   │   ├── useProducts.ts
│   │   │   └── usePagination.ts
│   │   ├── layouts/
│   │   │   ├── MainLayout.tsx       # Header + Footer + Outlet
│   │   │   └── AdminLayout.tsx      # Sidebar + Header + Outlet
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   │   ├── LoginPage.tsx
│   │   │   │   └── RegisterPage.tsx
│   │   │   ├── shop/
│   │   │   │   ├── HomePage.tsx
│   │   │   │   ├── ProductListPage.tsx
│   │   │   │   ├── ProductDetailPage.tsx
│   │   │   │   └── CategoryPage.tsx
│   │   │   ├── cart/
│   │   │   │   ├── CartPage.tsx
│   │   │   │   └── CheckoutPage.tsx
│   │   │   ├── user/
│   │   │   │   ├── ProfilePage.tsx
│   │   │   │   ├── OrderHistoryPage.tsx
│   │   │   │   ├── OrderDetailPage.tsx
│   │   │   │   └── WishlistPage.tsx
│   │   │   └── admin/
│   │   │       ├── DashboardPage.tsx
│   │   │       ├── ProductManagerPage.tsx
│   │   │       ├── ProductEditorPage.tsx
│   │   │       ├── CategoryManagerPage.tsx
│   │   │       ├── OrderManagerPage.tsx
│   │   │       ├── OrderDetailPage.tsx
│   │   │       ├── CouponManagerPage.tsx
│   │   │       ├── UserManagerPage.tsx
│   │   │       └── ReportsPage.tsx
│   │   ├── routes/
│   │   │   ├── AppRoutes.tsx
│   │   │   ├── ProtectedRoute.tsx
│   │   │   └── AdminRoute.tsx
│   │   ├── types/
│   │   │   ├── user.ts
│   │   │   ├── product.ts
│   │   │   ├── cart.ts
│   │   │   ├── order.ts
│   │   │   ├── category.ts
│   │   │   ├── coupon.ts
│   │   │   └── api.ts
│   │   ├── utils/
│   │   │   ├── formatCurrency.ts
│   │   │   ├── formatDate.ts
│   │   │   └── constants.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css                 # Tailwind directives + globals
│   ├── index.html
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tsconfig.app.json
│   ├── tsconfig.node.json
│   └── package.json
│
├── server/                           # Node.js backend
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.ts                 # MongoDB connection
│   │   │   └── env.ts                # Environment variables
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts
│   │   │   ├── product.controller.ts
│   │   │   ├── category.controller.ts
│   │   │   ├── cart.controller.ts
│   │   │   ├── order.controller.ts
│   │   │   ├── payment.controller.ts
│   │   │   ├── coupon.controller.ts
│   │   │   ├── upload.controller.ts
│   │   │   └── admin.controller.ts
│   │   ├── middleware/
│   │   │   ├── auth.ts               # JWT verification
│   │   │   ├── admin.ts              # Role check
│   │   │   ├── validate.ts           # Zod validation runner
│   │   │   ├── upload.ts             # Multer config
│   │   │   └── errorHandler.ts       # Global error handler
│   │   ├── models/
│   │   │   ├── User.ts
│   │   │   ├── Product.ts
│   │   │   ├── Category.ts
│   │   │   ├── Cart.ts
│   │   │   ├── Order.ts
│   │   │   ├── Review.ts
│   │   │   └── Coupon.ts
│   │   ├── routes/
│   │   │   ├── auth.routes.ts
│   │   │   ├── product.routes.ts
│   │   │   ├── category.routes.ts
│   │   │   ├── cart.routes.ts
│   │   │   ├── order.routes.ts
│   │   │   ├── payment.routes.ts
│   │   │   ├── coupon.routes.ts
│   │   │   ├── upload.routes.ts
│   │   │   └── admin.routes.ts
│   │   ├── services/
│   │   │   ├── auth.service.ts
│   │   │   ├── product.service.ts
│   │   │   ├── order.service.ts
│   │   │   └── payment.service.ts    # Simulated payment
│   │   ├── validators/
│   │   │   ├── auth.validator.ts
│   │   │   ├── product.validator.ts
│   │   │   ├── category.validator.ts
│   │   │   ├── cart.validator.ts
│   │   │   ├── order.validator.ts
│   │   │   └── coupon.validator.ts
│   │   ├── utils/
│   │   │   ├── jwt.ts
│   │   │   ├── generateOrderNumber.ts
│   │   │   └── slugify.ts
│   │   ├── types/
│   │   │   └── express.d.ts          # Express Request augmentation
│   │   ├── seed.ts                   # Seed admin user + sample data
│   │   └── app.ts                    # Express app entry
│   ├── uploads/                      # Uploaded images
│   │   ├── products/
│   │   └── categories/
│   ├── .env                          # Environment variables
│   ├── .env.example
│   ├── tsconfig.json
│   ├── nodemon.json
│   └── package.json
│
└── plans/
    └── ecommerce-architecture.md     # This file
```

---

## Auth Flow

```mermaid
sequenceDiagram
    participant C as Client (React)
    participant S as Server (Express)
    participant D as MongoDB

    Note over C,D: Registration
    C->>S: POST /api/auth/register
    S->>D: Check email uniqueness
    S->>D: Create user (hash password)
    S->>S: Generate JWT token
    S-->>C: { token, user }

    Note over C,D: Login
    C->>S: POST /api/auth/login
    S->>D: Find user by email
    S->>S: Compare password hash
    S->>S: Generate JWT token
    S-->>C: { token, user }

    Note over C,D: Authenticated Request
    C->>S: GET /api/auth/me (Authorization: Bearer token)
    S->>S: Verify JWT
    S->>D: Find user by decoded id
    S-->>C: { user }
```

- JWT payload: `{ userId, role }`
- Token stored in `localStorage` on client
- Axios interceptor attaches `Authorization: Bearer <token>` to every request
- Auth middleware on server checks all protected routes
- Admin middleware additionally checks `role === "admin"`

---

## Production / Cloud Readiness

1. **Environment Variables**: All config (DB URI, JWT secret, port) via `.env`
2. **CORS**: Configured for the specific frontend origin
3. **Helmet**: Security headers middleware
4. **Rate Limiting**: `express-rate-limit` on auth routes
5. **Input Validation**: Zod on all inputs
6. **Error Handling**: Global error handler, never leak stack traces
7. **Static Files**: Express serves built React app for production
8. **MongoDB Connection**: Retry logic, connection pooling via Mongoose
9. **Build Script**: Combined `npm run build` for both client and server
10. **Procfile/Render Config**: Ready for deployment to Render, Railway, or similar

---

## Payment Simulation

The `/api/payment/process` endpoint will:
1. Validate the order and cart
2. Generate a fake `transactionId` (UUID)
3. Randomly succeed 95% of the time (simulate occasional failure)
4. On success: mark payment as `completed`, update order status to `confirmed`
5. On failure: mark payment as `failed`, allow retry
6. Clear the user's cart on successful payment

---

## Seed Data

A `seed.ts` script will create:
- 1 Admin user (admin@store.com / Admin@123)
- 5-6 Sample categories (Electronics, Clothing, Home & Garden, Sports, Books)
- 15-20 Sample products with images (placeholder), prices, variants
- 1 Test coupon (WELCOME10 — 10% off)