import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Spinner, Button } from '../components';
import { toastSuccess, toastError } from '../lib/toast';
import api from '../lib/api';
import type { Order } from '../types';

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-yellow-50 text-yellow-700',
  confirmed: 'bg-blue-50 text-blue-700',
  processing: 'bg-purple-50 text-purple-700',
  shipped: 'bg-orange-50 text-orange-700',
  delivered: 'bg-green-50 text-green-700',
  cancelled: 'bg-red-50 text-red-700',
  returned: 'bg-gray-50 text-gray-700',
};

const STATUS_FLOW: Record<string, number> = {
  pending: 1,
  confirmed: 2,
  processing: 3,
  shipped: 4,
  delivered: 5,
};

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRetrying, setIsRetrying] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    const load = async () => {
      try {
        const res = await api.get(`/orders/${id}`);
        if (!cancelled) setOrder(res.data.data.order);
      } catch {
        if (!cancelled) setOrder(null);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [id]);

  const handleRetryPayment = async () => {
    if (!order) return;
    setIsRetrying(true);
    try {
      const res = await api.post('/payment/process', { orderId: order._id });
      if (res.data.success) {
        toastSuccess('Payment successful!');
        // Refresh order
        const refreshed = await api.get(`/orders/${order._id}`);
        setOrder(refreshed.data.data.order);
      } else {
        toastError(res.data.message || 'Payment failed');
      }
    } catch {
      toastError('Payment failed. Please try again.');
    } finally {
      setIsRetrying(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!order || !confirm('Are you sure you want to cancel this order?')) return;
    setIsCancelling(true);
    try {
      await api.patch(`/orders/${order._id}/status`, { status: 'cancelled' });
      toastSuccess('Order cancelled');
      const refreshed = await api.get(`/orders/${order._id}`);
      setOrder(refreshed.data.data.order);
    } catch {
      toastError('Failed to cancel order');
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container-page py-16 text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Order Not Found</h1>
        <p className="text-gray-500 mb-8">The order you're looking for doesn't exist or has been removed.</p>
        <Link to="/orders" className="text-indigo-600 hover:text-indigo-700 font-medium">
          ← Back to Orders
        </Link>
      </div>
    );
  }

  const step = STATUS_FLOW[order.status] || 0;

  return (
    <div className="container-page py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <Link to="/orders" className="text-sm text-indigo-600 hover:text-indigo-700 mb-1 inline-block">
            ← Back to Orders
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">
            Order <span className="font-mono">#{order.orderNumber}</span>
          </h1>
          <p className="text-sm text-gray-500">
            Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>
        <span
          className={`text-sm font-medium px-3 py-1.5 rounded-full capitalize ${
            STATUS_STYLES[order.status] || 'bg-gray-50 text-gray-700'
          }`}
        >
          {order.status}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Tracking Progress */}
          {!['cancelled', 'returned'].includes(order.status) && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">Order Progress</h2>
              <div className="flex items-center gap-2">
                {['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'].map((label, i) => {
                  const isCompleted = i + 1 <= step;
                  const isCurrent = i + 1 === step;
                  return (
                    <div key={label} className="flex-1 flex flex-col items-center">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                          isCompleted
                            ? 'bg-indigo-600 text-white'
                            : 'bg-gray-200 text-gray-400'
                        }`}
                      >
                        {isCompleted ? '✓' : i + 1}
                      </div>
                      <span
                        className={`text-xs mt-1.5 text-center ${
                          isCurrent ? 'text-indigo-600 font-medium' : 'text-gray-400'
                        }`}
                      >
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Order Items */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">
              Items ({order.items.length})
            </h2>
            <div className="space-y-4">
              {order.items.map((item, idx) => {
                const product = typeof item.product === 'object' ? item.product : null;
                return (
                  <div key={idx} className="flex gap-4">
                    <div className="w-16 h-16 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden">
                      {product?.images?.[0]?.url ? (
                        <img
                          src={product.images[0].url}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xl">
                          📦
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link
                        to={product ? `/products/${product.slug}` : '#'}
                        className="font-medium text-gray-900 hover:text-indigo-600 transition-colors line-clamp-1"
                      >
                        {item.name}
                      </Link>
                      <p className="text-sm text-gray-500">
                        Qty: {item.quantity} × ₹{item.price.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <p className="font-semibold text-gray-900 whitespace-nowrap">
                      ₹{item.total.toLocaleString('en-IN')}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Status History */}
          {order.statusHistory?.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">Status Updates</h2>
              <div className="space-y-3">
                {order.statusHistory.map((entry, idx) => (
                  <div key={idx} className="flex gap-3 text-sm">
                    <div className="flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-indigo-400 mt-1.5" />
                      {idx < order.statusHistory.length - 1 && (
                        <div className="w-px flex-1 bg-gray-200 my-1" />
                      )}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900 capitalize">{entry.status}</span>
                      {entry.note && <span className="text-gray-400"> — {entry.note}</span>}
                      <p className="text-xs text-gray-400 mt-0.5">
                        {new Date(entry.timestamp).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Price Summary */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">Price Details</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{order.subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span>{order.shippingCost === 0 ? <span className="text-green-600 font-medium">FREE</span> : `₹${order.shippingCost.toLocaleString('en-IN')}`}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Tax</span>
                <span>₹{order.tax.toLocaleString('en-IN')}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-₹{order.discount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <hr className="border-gray-200" />
              <div className="flex justify-between text-lg font-bold text-gray-900">
                <span>Total</span>
                <span>₹{order.total.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Payment Info */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">Payment</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Method</span>
                <span className="font-medium text-gray-900 capitalize">{order.payment.method}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Status</span>
                <span className={`font-medium capitalize ${
                  order.payment.status === 'completed' ? 'text-green-600' :
                  order.payment.status === 'failed' ? 'text-red-600' :
                  'text-yellow-600'
                }`}>
                  {order.payment.status}
                </span>
              </div>
              {order.payment.transactionId && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Transaction</span>
                  <span className="font-mono text-xs text-gray-900">{order.payment.transactionId}</span>
                </div>
              )}
            </div>

            {/* Retry payment if failed */}
            {order.payment.status === 'failed' && (
              <Button
                onClick={handleRetryPayment}
                variant="primary"
                size="sm"
                fullWidth
                isLoading={isRetrying}
                disabled={isRetrying}
                className="mt-4"
              >
                Retry Payment
              </Button>
            )}

            {/* Cancel button if pending */}
            {['pending', 'confirmed'].includes(order.status) && (
              <Button
                onClick={handleCancelOrder}
                variant="danger"
                size="sm"
                fullWidth
                isLoading={isCancelling}
                disabled={isCancelling}
                className="mt-3"
              >
                Cancel Order
              </Button>
            )}
          </div>

          {/* Shipping Address */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">Shipping Address</h2>
            <div className="text-sm text-gray-600 space-y-1">
              <p>{order.shippingAddress.street}</p>
              <p>{order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.zip}</p>
              <p>{order.shippingAddress.country}</p>
            </div>
          </div>

          {/* Tracking info */}
          {order.tracking?.trackingNumber && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">Tracking</h2>
              <div className="text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-500">Carrier</span>
                  <span className="font-medium text-gray-900">{order.tracking.carrier || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">AWB #</span>
                  <span className="font-mono text-xs text-gray-900">{order.tracking.trackingNumber}</span>
                </div>
                {order.tracking.estimatedDelivery && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Est. Delivery</span>
                    <span className="font-medium text-gray-900">
                      {new Date(order.tracking.estimatedDelivery).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}