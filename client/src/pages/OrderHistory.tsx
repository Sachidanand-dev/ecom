import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Spinner, Pagination } from '../components';
import api from '../lib/api';
import type { Order } from '../types';

interface OrdersData {
  orders: Order[];
  pagination: {
    page: number;
    pages: number;
    total: number;
    hasMore: boolean;
  };
}

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-yellow-50 text-yellow-700',
  confirmed: 'bg-blue-50 text-blue-700',
  processing: 'bg-purple-50 text-purple-700',
  shipped: 'bg-orange-50 text-orange-700',
  delivered: 'bg-green-50 text-green-700',
  cancelled: 'bg-red-50 text-red-700',
  returned: 'bg-gray-50 text-gray-700',
};

export default function OrderHistory() {
  const [data, setData] = useState<OrdersData | null>(null);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/orders', { params: { page, limit: 10 } });
      setData(res.data.data);
    } catch {
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!data || data.orders.length === 0) {
    return (
      <div className="container-page py-16">
        <div className="max-w-lg mx-auto text-center">
          <div className="text-6xl mb-4">📦</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">No Orders Yet</h1>
          <p className="text-gray-500 mb-8">
            You haven't placed any orders yet. Start shopping to see your orders here!
          </p>
          <Link
            to="/products"
            className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">My Orders</h1>

      <div className="space-y-4">
        {data.orders.map((order) => (
          <Link
            key={order._id}
            to={`/orders/${order._id}`}
            className="block bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="font-mono text-sm font-semibold text-gray-900">
                  #{order.orderNumber}
                </span>
                <span className="text-sm text-gray-400 ml-3">
                  {new Date(order.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>
              <span
                className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${
                  STATUS_STYLES[order.status] || 'bg-gray-50 text-gray-700'
                }`}
              >
                {order.status}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                {order.items.length > 0 && (
                  <span className="ml-2 text-gray-400">
                    — {order.items[0].name}
                    {order.items.length > 1 && ` +${order.items.length - 1} more`}
                  </span>
                )}
              </div>
              <span className="font-bold text-gray-900">
                ₹{order.total.toLocaleString('en-IN')}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {data.pagination.pages > 1 && (
        <div className="mt-8 flex justify-center">
          <Pagination
            currentPage={data.pagination.page}
            totalPages={data.pagination.pages}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}