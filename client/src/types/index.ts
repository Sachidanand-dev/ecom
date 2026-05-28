// ── User & Auth ──
export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  phone?: string;
  avatar?: string;
  isActive: boolean;
  wishlist?: string[] | Product[];
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

// ── Category ──
export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  parent?: string | Category;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ── Product ──
export interface ProductVariant {
  name: string;
  price: number;
  compareAtPrice?: number;
  sku: string;
  stock: number;
  attributes?: Record<string, string>;
}

export interface ProductImage {
  url: string;
  alt?: string;
  isPrimary: boolean;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  category: string | Category;
  price: number;
  compareAtPrice?: number;
  costPrice?: number;
  sku: string;
  barcode?: string;
  stock: number;
  variants: ProductVariant[];
  images: ProductImage[];
  tags: string[];
  isActive: boolean;
  isFeatured: boolean;
  averageRating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

// ── Cart ──
export interface CartItem {
  _id: string;
  product: Product | string;
  variant: string;
  quantity: number;
  price: number;
}

export interface Cart {
  _id: string;
  user: string;
  items: CartItem[];
  couponCode?: string;
  discountAmount?: number;
  couponApplied?: {
    code: string;
    discountType: 'percentage' | 'fixed';
    discountValue: number;
  };
  updatedAt: string;
}

// ── Order ──
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'returned';

export interface OrderItem {
  product: string | Product;
  name: string;
  variant: string;
  price: number;
  quantity: number;
  total: number;
  image?: string;
}

export interface ShippingAddress {
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  user: string | User;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  subtotal: number;
  tax: number;
  shippingCost: number;
  discount: number;
  total: number;
  status: OrderStatus;
  payment: {
    method: 'card' | 'upi' | 'cod';
    status: 'pending' | 'completed' | 'failed' | 'refunded';
    transactionId?: string;
    paidAt?: string;
  };
  tracking?: {
    carrier?: string;
    trackingNumber?: string;
    estimatedDelivery?: string;
  };
  notes?: string;
  statusHistory: {
    status: OrderStatus;
    timestamp: string;
    note?: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

// ── Coupon ──
export interface Coupon {
  _id: string;
  code: string;
  description: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrderAmount: number;
  maxDiscount: number;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface CouponValidation {
  coupon: {
    code: string;
    type: 'percentage' | 'fixed';
    value: number;
    description: string;
  };
  discount: number;
}

// ── Review ──
export interface Review {
  _id: string;
  product: string | Product;
  user: string | User;
  rating: number;
  title?: string;
  comment: string;
  isApproved: boolean;
  createdAt: string;
  updatedAt: string;
}

// ── Admin ──
export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalUsers: number;
  totalProducts: number;
  ordersByStatus: { _id: OrderStatus; count: number }[];
  recentOrders: Order[];
  revenueByPeriod: { _id: string; revenue: number; orders: number }[];
}

export interface SalesReport {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  ordersByStatus: { _id: OrderStatus; count: number }[];
  dailyRevenue: { _id: string; revenue: number; orders: number }[];
}

// ── Paginated Response ──
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pages: number;
  hasMore: boolean;
}

// ── API Error ──
export interface ApiError {
  message: string;
  errors?: Record<string, string>;
  statusCode?: number;
}