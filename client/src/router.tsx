import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { lazy, Suspense, type ComponentType } from 'react';

// ── Layouts ──
import RootLayout from './layouts/RootLayout';
import AdminLayout from './layouts/AdminLayout';

// ── Lazy-loaded pages (storefront) ──
const HomePage = lazy(() => import('./pages/HomePage')) as ComponentType;
const ProductList = lazy(() => import('./pages/ProductList')) as ComponentType;
const ProductDetail = lazy(() => import('./pages/ProductDetail')) as ComponentType;
const CategoryPage = lazy(() => import('./pages/CategoryPage')) as ComponentType;
const CartPage = lazy(() => import('./pages/CartPage')) as ComponentType;
const CheckoutPage = lazy(() => import('./pages/CheckoutPage')) as ComponentType;
const LoginPage = lazy(() => import('./pages/LoginPage')) as ComponentType;
const RegisterPage = lazy(() => import('./pages/RegisterPage')) as ComponentType;
const ProfilePage = lazy(() => import('./pages/ProfilePage')) as ComponentType;
const OrderHistory = lazy(() => import('./pages/OrderHistory')) as ComponentType;
const OrderDetail = lazy(() => import('./pages/OrderDetail')) as ComponentType;
const WishlistPage = lazy(() => import('./pages/WishlistPage')) as ComponentType;
const NotFoundPage = lazy(() => import('./pages/NotFoundPage')) as ComponentType;

// ── Lazy-loaded pages (admin) ──
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard')) as ComponentType;
const AdminProducts = lazy(() => import('./pages/admin/ProductManager')) as ComponentType;
const AdminProductEditor = lazy(() => import('./pages/admin/ProductEditor')) as ComponentType;
const AdminCategories = lazy(() => import('./pages/admin/CategoryManager')) as ComponentType;
const AdminOrders = lazy(() => import('./pages/admin/OrderManager')) as ComponentType;
const AdminOrderDetail = lazy(() => import('./pages/admin/OrderDetail')) as ComponentType;
const AdminCoupons = lazy(() => import('./pages/admin/CouponManager')) as ComponentType;
const AdminUsers = lazy(() => import('./pages/admin/UserManager')) as ComponentType;
const AdminReviews = lazy(() => import('./pages/admin/ReviewManager')) as ComponentType;
const AdminReports = lazy(() => import('./pages/admin/ReportsPage')) as ComponentType;

// ── Loading fallback ──
const PageLoading = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
  </div>
);

const LazyPage = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<PageLoading />}>{children}</Suspense>
);

// ── Route guards ──
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <PageLoading />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  if (isLoading) return <PageLoading />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function GuestRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <PageLoading />;
  if (isAuthenticated) return <Navigate to="/" replace />;
  return <>{children}</>;
}

// ── Router definition ──
export const router = createBrowserRouter([
  {
    element: (
      <AuthProvider>
        <Outlet />
      </AuthProvider>
    ),
    children: [
      // ── Storefront routes ──
      {
        element: <RootLayout />,
        children: [
          { path: '/', element: <LazyPage><HomePage /></LazyPage> },
          { path: '/products', element: <LazyPage><ProductList /></LazyPage> },
          { path: '/products/:slug', element: <LazyPage><ProductDetail /></LazyPage> },
          { path: '/categories/:slug', element: <LazyPage><CategoryPage /></LazyPage> },
          { path: '/cart', element: <LazyPage><CartPage /></LazyPage> },
          {
            path: '/checkout',
            element: (
              <ProtectedRoute>
                <LazyPage><CheckoutPage /></LazyPage>
              </ProtectedRoute>
            ),
          },
          {
            path: '/orders',
            element: (
              <ProtectedRoute>
                <LazyPage><OrderHistory /></LazyPage>
              </ProtectedRoute>
            ),
          },
          {
            path: '/orders/:id',
            element: (
              <ProtectedRoute>
                <LazyPage><OrderDetail /></LazyPage>
              </ProtectedRoute>
            ),
          },
          {
            path: '/wishlist',
            element: (
              <ProtectedRoute>
                <LazyPage><WishlistPage /></LazyPage>
              </ProtectedRoute>
            ),
          },
          {
            path: '/profile',
            element: (
              <ProtectedRoute>
                <LazyPage><ProfilePage /></LazyPage>
              </ProtectedRoute>
            ),
          },
          {
            path: '/login',
            element: (
              <GuestRoute>
                <LazyPage><LoginPage /></LazyPage>
              </GuestRoute>
            ),
          },
          {
            path: '/register',
            element: (
              <GuestRoute>
                <LazyPage><RegisterPage /></LazyPage>
              </GuestRoute>
            ),
          },
        ],
      },
      // ── Admin routes ──
      {
        path: '/admin',
        element: (
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        ),
        children: [
          { index: true, element: <LazyPage><AdminDashboard /></LazyPage> },
          { path: 'products', element: <LazyPage><AdminProducts /></LazyPage> },
          { path: 'products/new', element: <LazyPage><AdminProductEditor /></LazyPage> },
          { path: 'products/:id/edit', element: <LazyPage><AdminProductEditor /></LazyPage> },
          { path: 'categories', element: <LazyPage><AdminCategories /></LazyPage> },
          { path: 'orders', element: <LazyPage><AdminOrders /></LazyPage> },
          { path: 'orders/:id', element: <LazyPage><AdminOrderDetail /></LazyPage> },
          { path: 'coupons', element: <LazyPage><AdminCoupons /></LazyPage> },
          { path: 'users', element: <LazyPage><AdminUsers /></LazyPage> },
          { path: 'reviews', element: <LazyPage><AdminReviews /></LazyPage> },
          { path: 'reports', element: <LazyPage><AdminReports /></LazyPage> },
        ],
      },
      // ── 404 ──
      { path: '*', element: <LazyPage><NotFoundPage /></LazyPage> },
    ],
  },
]);