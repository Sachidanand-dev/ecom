import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Spinner, StatCard } from '../../components';
import api from '../../lib/api';

interface StatsData {
  totalRevenue: number;
  totalOrders: number;
  totalUsers: number;
  totalProducts: number;
  recentOrders: Array<{
    _id: string;
    orderNumber: string;
    total: number;
    status: string;
    createdAt: string;
    user?: { name: string; email: string };
  }>;
  ordersByStatus: Record<string, number>;
  lowStock: Array<{ _id: string; name: string; sku: string; stock: number }>;
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  processing: 'bg-purple-100 text-purple-800',
  shipped: 'bg-orange-100 text-orange-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default function Dashboard() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await api.get('/admin/stats');
        if (!cancelled) setStats(res.data.data);
      } catch { /* handled */ }
      finally { if (!cancelled) setIsLoading(false); }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  if (!stats) return <p className="text-red-500">Failed to load dashboard data.</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <StatCard title="Total Revenue" value={`₹${stats.totalRevenue.toLocaleString('en-IN')}`} icon="💰" />
        <StatCard title="Total Orders" value={stats.totalOrders.toString()} icon="📋" />
        <StatCard title="Total Users" value={stats.totalUsers.toString()} icon="👥" />
        <StatCard title="Active Products" value={stats.totalProducts.toString()} icon="📦" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Orders by Status */}
        <div className="bg-white rounded-xl shadow-sm p-5">
          <h2 className="font-semibold text-gray-800 mb-3">Orders by Status</h2>
          <div className="space-y-2">
            {Object.entries(stats.ordersByStatus).map(([status, count]) => (
              <div key={status} className="flex justify-between items-center">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[status] || 'bg-gray-100 text-gray-700'}`}>
                  {status}
                </span>
                <span className="text-sm font-semibold text-gray-700">{count as number}</span>
              </div>
            ))}
            {Object.keys(stats.ordersByStatus).length === 0 && (
              <p className="text-sm text-gray-400">No orders yet</p>
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-xl shadow-sm p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-800">Recent Orders</h2>
            <Link to="/admin/orders" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">View all →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-gray-500 border-b">
                <tr>
                  <th className="pb-2 font-medium">Order #</th>
                  <th className="pb-2 font-medium">Customer</th>
                  <th className="pb-2 font-medium">Total</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((order) => (
                  <tr key={order._id} className="border-b last:border-0">
                    <td className="py-2.5">
                      <Link to={`/admin/orders/${order._id}`} className="text-indigo-600 hover:text-indigo-700 font-mono text-xs">
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="py-2.5 text-gray-700">{order.user?.name || 'N/A'}</td>
                    <td className="py-2.5 font-medium">₹{order.total.toLocaleString('en-IN')}</td>
                    <td className="py-2.5">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-700'}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-gray-500 text-xs">{new Date(order.createdAt).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Low Stock Alerts */}
      {stats.lowStock.length > 0 && (
        <div className="mt-6 bg-white rounded-xl shadow-sm p-5">
          <h2 className="font-semibold text-gray-800 mb-3">⚠️ Low Stock Alerts</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-gray-500 border-b">
                <tr>
                  <th className="pb-2 font-medium">Product</th>
                  <th className="pb-2 font-medium">SKU</th>
                  <th className="pb-2 font-medium">Stock</th>
                </tr>
              </thead>
              <tbody>
                {stats.lowStock.map((p) => (
                  <tr key={p._id} className="border-b last:border-0">
                    <td className="py-2.5 text-gray-900">{p.name}</td>
                    <td className="py-2.5 text-gray-500 font-mono text-xs">{p.sku}</td>
                    <td className="py-2.5">
                      <span className="text-red-600 font-semibold">{p.stock}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}