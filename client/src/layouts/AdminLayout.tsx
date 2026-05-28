import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

const navItems = [
  { label: 'Dashboard', path: '/admin', icon: '📊' },
  { label: 'Products', path: '/admin/products', icon: '📦' },
  { label: 'Categories', path: '/admin/categories', icon: '📁' },
  { label: 'Orders', path: '/admin/orders', icon: '🛒' },
  { label: 'Coupons', path: '/admin/coupons', icon: '🎟️' },
  { label: 'Users', path: '/admin/users', icon: '👥' },
  { label: 'Reviews', path: '/admin/reviews', icon: '⭐' },
  { label: 'Reports', path: '/admin/reports', icon: '📈' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path: string) => {
    if (path === '/admin') return location.pathname === '/admin';
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* ── Top bar ── */}
      <header className="bg-indigo-700 text-white sticky top-0 z-40">
        <div className="flex items-center justify-between h-14 px-4">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-1 rounded hover:bg-indigo-600"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle sidebar"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <Link to="/admin" className="font-bold text-lg">ecomApp Admin</Link>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/" className="text-sm text-indigo-200 hover:text-white transition-colors" target="_blank">
              View Store →
            </Link>
            <span className="text-sm hidden sm:inline">{user?.name}</span>
            <button
              onClick={handleLogout}
              className="text-sm bg-indigo-600 hover:bg-indigo-500 px-3 py-1 rounded transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* ── Sidebar overlay (mobile) ── */}
        {sidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 z-30 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* ── Sidebar ── */}
        <aside
          className={`
            fixed lg:static inset-y-0 left-0 z-30 w-60 bg-white border-r border-gray-200 pt-14 lg:pt-0
            transform transition-transform duration-200 ease-in-out
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          `}
        >
          <nav className="p-4 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                  ${isActive(item.path)
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }
                `}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        {/* ── Main content ── */}
        <main className="flex-1 p-6 bg-gray-50 min-h-[calc(100vh-3.5rem)]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}