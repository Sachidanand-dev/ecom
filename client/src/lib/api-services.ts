import api from './api';
import type {
  Product,
  Category,
  Review,
  PaginatedResponse,
} from '../types';

// ── Product queries ──
interface ProductQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  featured?: boolean;
}

export async function getProducts(query: ProductQuery = {}): Promise<PaginatedResponse<Product>> {
  const res = await api.get('/products', { params: query });
  const { products, pagination } = res.data.data;
  return { data: products, ...pagination };
}

export async function getProductBySlug(slug: string): Promise<Product> {
  const res = await api.get(`/products/${slug}`);
  return res.data.data.product;
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const res = await api.get('/products', { params: { isFeatured: true, limit: 8 } });
  return res.data.data.products;
}

// ── Category queries ──
export async function getCategories(): Promise<Category[]> {
  const res = await api.get('/categories');
  return res.data.data.categories;
}

export async function getCategoryBySlug(slug: string): Promise<Category> {
  const res = await api.get(`/categories/${slug}`);
  return res.data.data.category;
}

// ── Review queries ──
export async function getProductReviews(productId: string): Promise<Review[]> {
  const res = await api.get(`/reviews/product/${productId}`);
  return res.data.data;
}