import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Spinner } from '../../components';
import { toastSuccess, toastError } from '../../lib/toast';
import api from '../../lib/api';
import type { Order, OrderStatus } from '../../types';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  processing: 'bg-purple-100 text-purple-800',
  shipped: 'bg-orange-100 text-orange-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  returned: 'bg-gray-100 text-gray-700',
};

const ALL_STATUSES: OrderStatus[] = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'];

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const [trackingCarrier, setTrackingCarrier] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [estimatedDelivery, setEstimatedDelivery] = useState('');

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    const load = async () => {
      try {
        const res = await api.get(`/orders/${id}`);
        if (!cancelled) {
          const o = res.data.data.order;
          setOrder(o);
          setTrackingCarrier(o.tracking?.carrier || '');
          setTrackingNumber(o.tracking?.trackingNumber || '');
          setEstimatedDelivery(o.tracking?.estimatedDelivery ? o.tracking.estimatedDelivery.slice(0, 10) : '');
        }
      } catch {
        if (!cancelled) toastError('Failed to load order');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [id]);

  const handleUpdateStatus = async (newStatus: OrderStatus) => {
    if (!order) return;
    setIsUpdating(true);
    try {
      const payload: Record<string, unknown> = { status: newStatus, note: statusNote };
      if (newStatus === 'shipped') {
        payload.tracking = {
          carrier: trackingCarrier,
          trackingNumber: trackingNumber,
          estimatedDelivery: estimatedDelivery || undefined,
        };
      }
      const res = await api.put(`/orders/${order._id}/status`, payload);
      setOrder(res.data.data.order);
      setStatusNote('');
      toastSuccess(`Order status updated to "${newStatus}"`);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toastError(error?.response?.data?.message || 'Failed to update status');
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (!order) return <p className="text-red-500 text-center py-20">Order not found.</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link to="/admin/orders" className="text-sm text-indigo-600 hover:text-indigo-700 mb-1 inline-block">← Back to Orders</Link>
          <h1 className="text-2xl font-bold text-gray-900">Order #{order.orderNumber}</h1>
          <p className="text-sm text-gray-500">Placed on {new Date(order.createdAt).toLocaleString('en-IN')}</p>
        </div>
        <span className={`text-sm font-medium px-3 py-1 rounded-full ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-700'}`}>
          {order.status}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Items */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="font-semibold text-gray-800 mb-4">Order Items</h2>
            <div className="space-y-3">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-4 py-2 border-b last:border-0">
                  {item.image && (
                    <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover bg-gray-100" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-500">SKU: {typeof item.product === 'string' ? item.product : (item.product as { sku?: string })?.sku || '—'} | Qty: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">₹{item.total.toLocaleString('en-IN')}</p>
                    <p className="text-xs text-gray-500">₹{item.price} × {item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="mt-4 pt-4 border-t space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>₹{order.subtotal.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between text-gray-600"><span>Shipping</span><span>{order.shippingCost === 0 ? <span className="text-green-600">FREE</span> : `₹${order.shippingCost}`}</span></div>
              <div className="flex justify-between text-gray-600"><span>Tax</span><span>₹{order.tax.toLocaleString('en-IN')}</span></div>
              {order.discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-₹{order.discount.toLocaleString('en-IN')}</span></div>}
              <div className="flex justify-between text-lg font-bold text-gray-900 pt-1 border-t"><span>Total</span><span>₹{order.total.toLocaleString('en-IN')}</span></div>
            </div>
          </div>

          {/* Update Status */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="font-semibold text-gray-800 mb-4">Update Status</h2>
            <div className="space-y-4">
              {/* Status progress bar */}
              <div className="flex flex-wrap gap-2">
                {ALL_STATUSES.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleUpdateStatus(s)}
                    disabled={isUpdating || s === order.status}
                    title={s === order.status ? 'Current status' : `Set status to ${s}`}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                      s === order.status
                        ? `${STATUS_COLORS[s]} ring-2 ring-indigo-500/20 cursor-default font-semibold`
                        : 'bg-gray-100 text-gray-600 hover:bg-indigo-100 hover:text-indigo-700'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              {/* Status note */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Note (optional)</label>
                <input
                  type="text"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="e.g. Packed and ready for pickup"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
              </div>

              {/* Tracking info (when shipping) */}
              {order.status !== 'shipped' && order.status !== 'delivered' && (
                <div className="border-t pt-4">
                  <p className="text-sm font-medium text-gray-700 mb-3">Tracking Info (for "Shipped" status)</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs text-gray-500 mb-0.5">Carrier</label>
                      <input
                        type="text"
                        value={trackingCarrier}
                        onChange={(e) => setTrackingCarrier(e.target.value)}
                        placeholder="e.g. BlueDart"
                        className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-0.5">Tracking Number</label>
                      <input
                        type="text"
                        value={trackingNumber}
                        onChange={(e) => setTrackingNumber(e.target.value)}
                        placeholder="e.g. BD123456789"
                        className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-0.5">Est. Delivery</label>
                      <input
                        type="date"
                        value={estimatedDelivery}
                        onChange={(e) => setEstimatedDelivery(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Status History */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="font-semibold text-gray-800 mb-4">Status History</h2>
            <div className="space-y-3">
              {order.statusHistory.map((entry, idx) => (
                <div key={idx} className="flex gap-3 text-sm">
                  <div className="flex flex-col items-center">
                    <div className={`w-2.5 h-2.5 rounded-full mt-1.5 ${idx === order.statusHistory.length - 1 ? 'bg-indigo-600' : 'bg-gray-300'}`} />
                    {idx < order.statusHistory.length - 1 && <div className="w-0.5 flex-1 bg-gray-200 my-1" />}
                  </div>
                  <div className="pb-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[entry.status] || 'bg-gray-100 text-gray-700'}`}>
                      {entry.status}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">{new Date(entry.timestamp).toLocaleString('en-IN')}</p>
                    {entry.note && <p className="text-gray-600 mt-0.5">{entry.note}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Customer Info */}
          <div className="bg-white rounded-xl shadow-sm p-5">
            <h3 className="font-semibold text-gray-800 mb-3">Customer</h3>
            <p className="text-gray-900 font-medium">{(order.user as { name?: string; email?: string })?.name || 'N/A'}</p>
            <p className="text-sm text-gray-500">{(order.user as { email?: string })?.email || ''}</p>
          </div>

          {/* Shipping Address */}
          <div className="bg-white rounded-xl shadow-sm p-5">
            <h3 className="font-semibold text-gray-800 mb-3">Shipping Address</h3>
            <div className="text-sm text-gray-600 space-y-0.5">
              <p>{order.shippingAddress.street}</p>
              <p>{order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.zip}</p>
              <p>{order.shippingAddress.country}</p>
            </div>
          </div>

          {/* Payment Info */}
          <div className="bg-white rounded-xl shadow-sm p-5">
            <h3 className="font-semibold text-gray-800 mb-3">Payment</h3>
            <div className="text-sm space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-500">Method</span>
                <span className="font-medium uppercase">{order.payment.method}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Status</span>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                  order.payment.status === 'completed' ? 'bg-green-100 text-green-800' :
                  order.payment.status === 'refunded' ? 'bg-purple-100 text-purple-800' :
                  order.payment.status === 'failed' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {order.payment.status}
                </span>
              </div>
              {order.payment.transactionId && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Txn ID</span>
                  <span className="font-mono text-xs">{order.payment.transactionId}</span>
                </div>
              )}

              {/* Payment Update Controls */}
              <div className="border-t pt-3 mt-2">
                <label className="block text-xs font-medium text-gray-700 mb-2">Update Payment Status</label>
                <div className="flex gap-1.5 flex-wrap">
                  {['pending', 'completed', 'failed', 'refunded'].map((status) => (
                    <button
                      key={status}
                      disabled={isUpdating || order.payment.status === status}
                      onClick={async () => {
                        setIsUpdating(true);
                        try {
                          const res = await api.put(`/orders/${order._id}/status`, {
                            status: order.status,
                            paymentStatus: status,
                          });
                          setOrder(res.data.data.order);
                          toastSuccess(`Payment status updated to ${status}`);
                        } catch {
                          toastError('Failed to update payment status');
                        } finally {
                          setIsUpdating(false);
                        }
                      }}
                      className={`px-2 py-1 rounded text-[10px] font-semibold transition-all ${
                        order.payment.status === status
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Tracking */}
          {order.tracking?.trackingNumber && (
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h3 className="font-semibold text-gray-800 mb-3">Tracking</h3>
              <div className="text-sm space-y-1">
                {order.tracking.carrier && (
                  <div className="flex justify-between"><span className="text-gray-500">Carrier</span><span>{order.tracking.carrier}</span></div>
                )}
                <div className="flex justify-between"><span className="text-gray-500">Tracking #</span><span className="font-mono">{order.tracking.trackingNumber}</span></div>
                {order.tracking.estimatedDelivery && (
                  <div className="flex justify-between"><span className="text-gray-500">Est. Delivery</span><span>{new Date(order.tracking.estimatedDelivery).toLocaleDateString('en-IN')}</span></div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}