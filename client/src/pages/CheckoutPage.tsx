import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner, Button } from '../components';
import { toastSuccess } from '../lib/toast';
import api from '../lib/api';
import type { Cart, CouponValidation } from '../types';

interface AddressForm {
  fullName: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
}

const emptyAddress: AddressForm = {
  fullName: '',
  street: '',
  city: '',
  state: '',
  zip: '',
  country: 'India',
  phone: '',
};

type Step = 'shipping' | 'review' | 'processing' | 'confirmed' | 'failed';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading: isAuthLoading, user } = useAuth();

  const [step, setStep] = useState<Step>('shipping');
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoadingCart, setIsLoadingCart] = useState(true);
  const [shippingAddress, setShippingAddress] = useState<AddressForm>(emptyAddress);
  const [billingSame, setBillingSame] = useState(true);
  const [billingAddress, setBillingAddress] = useState<AddressForm>(emptyAddress);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod' | 'upi'>('cod');
  const [couponCode, setCouponCode] = useState('');
  const [couponValidation, setCouponValidation] = useState<CouponValidation | null>(null);
  const [couponError, setCouponError] = useState('');
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [paymentError, setPaymentError] = useState('');

  // ── Load cart ──
  useEffect(() => {
    if (isAuthLoading) return;
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    let cancelled = false;
    const load = async () => {
      try {
        const res = await api.get('/cart');
        if (!cancelled) {
          const c = res.data.data.cart as Cart;
          setCart(c);
          if (c.items.length === 0) {
            navigate('/cart');
          }
        }
      } catch {
        if (!cancelled) setCart(null);
      } finally {
        if (!cancelled) setIsLoadingCart(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [isAuthenticated, isAuthLoading, navigate]);

  // ── Prefill from user data ──
  useEffect(() => {
    if (user) {
      setShippingAddress((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name,
        phone: prev.phone || user.phone || '',
      }));
      setBillingAddress((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name,
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  // ── Calculations ──
  const subtotal = cart?.items.reduce((sum, i) => sum + i.price * i.quantity, 0) || 0;
  const shippingCost = subtotal >= 500 ? 0 : 50;
  const tax = Math.round(subtotal * 0.18 * 100) / 100;
  const discount = couponValidation?.discount || 0;
  const total = subtotal + shippingCost + tax - discount;

  // ── Address form handlers ──
  const updateShipping = (field: keyof AddressForm, value: string) => {
    setShippingAddress((prev) => ({ ...prev, [field]: value }));
  };

  const updateBilling = (field: keyof AddressForm, value: string) => {
    setBillingAddress((prev) => ({ ...prev, [field]: value }));
  };

  const handleBillingSameToggle = () => {
    setBillingSame(!billingSame);
    if (!billingSame) {
      setBillingAddress({ ...shippingAddress });
    }
  };

  // ── Validate address ──
  const isValidAddress = (addr: AddressForm): boolean => {
    return !!(addr.fullName.trim() && addr.street.trim() && addr.city.trim() && addr.state.trim() && addr.zip.trim() && addr.phone.trim());
  };

  const canProceed = isValidAddress(shippingAddress) && (billingSame || isValidAddress(billingAddress));

  // ── Apply coupon ──
  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setIsValidatingCoupon(true);
    setCouponError('');
    try {
      const res = await api.post('/coupons/validate', {
        code: couponCode.trim(),
        orderTotal: subtotal,
      });
      if (res.data.success) {
        setCouponValidation(res.data.data);
        toastSuccess('Coupon applied!');
      } else {
        setCouponError(res.data.message || 'Invalid coupon');
        setCouponValidation(null);
      }
    } catch {
      setCouponError('Failed to validate coupon');
      setCouponValidation(null);
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponCode('');
    setCouponValidation(null);
    setCouponError('');
  };

  // ── Place Order ──
  const handlePlaceOrder = async () => {
    if (!cart || cart.items.length === 0) return;
    setIsSubmitting(true);
    setStep('processing');

    try {
      // 1. Create order
      const orderRes = await api.post('/orders', {
        shippingAddress: {
          street: shippingAddress.street,
          city: shippingAddress.city,
          state: shippingAddress.state,
          zip: shippingAddress.zip,
          country: shippingAddress.country,
          fullName: shippingAddress.fullName,
          phone: shippingAddress.phone,
        },
        billingAddress: billingSame
          ? {
              street: shippingAddress.street,
              city: shippingAddress.city,
              state: shippingAddress.state,
              zip: shippingAddress.zip,
              country: shippingAddress.country,
              fullName: shippingAddress.fullName,
              phone: shippingAddress.phone,
            }
          : {
              street: billingAddress.street,
              city: billingAddress.city,
              state: billingAddress.state,
              zip: billingAddress.zip,
              country: billingAddress.country,
              fullName: billingAddress.fullName,
              phone: billingAddress.phone,
            },
        paymentMethod,
        couponCode: couponValidation?.coupon?.code || undefined,
      });

      const order = orderRes.data.data.order;
      setOrderId(order._id);
      setOrderNumber(order.orderNumber);

      // 2. Process payment
      if (paymentMethod === 'cod') {
        // COD — skip payment processing
        setStep('confirmed');
        toastSuccess('Order placed successfully!');
      } else {
        // Card / UPI — simulate payment
        const paymentRes = await api.post('/payment/process', {
          orderId: order._id,
        });
        if (paymentRes.data.success) {
          setStep('confirmed');
          toastSuccess('Payment successful! Order confirmed.');
        } else {
          setStep('failed');
          setPaymentError(paymentRes.data.message || 'Payment failed');
        }
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setStep('failed');
      setPaymentError(error?.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Loading / Redirect ──
  if (isAuthLoading || isLoadingCart) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }
  if (!isAuthenticated || !cart || cart.items.length === 0) return null;

  // ── Confirmed Order ──
  if (step === 'confirmed') {
    return (
      <div className="container-page py-16">
        <div className="max-w-lg mx-auto text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Order Confirmed!</h1>
          <p className="text-gray-500 mb-2">
            Your order <span className="font-mono font-semibold text-gray-700">#{orderNumber}</span> has been placed successfully.
          </p>
          <p className="text-sm text-gray-400 mb-8">
            {paymentMethod === 'cod'
              ? 'You will pay on delivery.'
              : 'Payment has been processed.'}
          </p>
          <div className="flex justify-center gap-4">
            <Link
              to={`/orders/${orderId}`}
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
            >
              View Order
            </Link>
            <Link
              to="/products"
              className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Payment Failed ──
  if (step === 'failed') {
    return (
      <div className="container-page py-16">
        <div className="max-w-lg mx-auto text-center">
          <div className="text-6xl mb-4">😞</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Payment Failed</h1>
          <p className="text-gray-500 mb-4">{paymentError}</p>
          <p className="text-sm text-gray-400 mb-8">
            Order #{orderNumber} has been created but payment could not be processed.
            You can retry payment from your orders page.
          </p>
          <div className="flex justify-center gap-4">
            <button
              onClick={handlePlaceOrder}
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
            >
              Retry Payment
            </button>
            <Link
              to={`/orders/${orderId}`}
              className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
            >
              View Order
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Processing ──
  if (step === 'processing') {
    return (
      <div className="container-page py-16">
        <div className="max-w-lg mx-auto text-center">
          <Spinner size="lg" className="mx-auto mb-6" />
          <h1 className="text-xl font-bold text-gray-900 mb-2">Processing Your Order</h1>
          <p className="text-gray-500">Please wait while we confirm your payment...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Checkout</h1>

      {/* Step Indicator */}
      <div className="flex items-center gap-2 mb-8 text-sm">
        <span className={`font-semibold ${step === 'shipping' ? 'text-indigo-600' : 'text-gray-400'}`}>
          1. Shipping
        </span>
        <span className="text-gray-300">→</span>
        <span className={`font-semibold ${step === 'review' ? 'text-indigo-600' : 'text-gray-400'}`}>
          2. Review & Pay
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* ── Main Form ── */}
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Address */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Shipping Address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  value={shippingAddress.fullName}
                  onChange={(e) => updateShipping('fullName', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  placeholder="John Doe"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Street Address *</label>
                <input
                  type="text"
                  value={shippingAddress.street}
                  onChange={(e) => updateShipping('street', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  placeholder="123 Main St, Apt 4B"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                <input
                  type="text"
                  value={shippingAddress.city}
                  onChange={(e) => updateShipping('city', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  placeholder="Mumbai"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
                <input
                  type="text"
                  value={shippingAddress.state}
                  onChange={(e) => updateShipping('state', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  placeholder="Maharashtra"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code *</label>
                <input
                  type="text"
                  value={shippingAddress.zip}
                  onChange={(e) => updateShipping('zip', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  placeholder="400001"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Country *</label>
                <input
                  type="text"
                  value={shippingAddress.country}
                  onChange={(e) => updateShipping('country', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  placeholder="India"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                <input
                  type="text"
                  value={shippingAddress.phone}
                  onChange={(e) => updateShipping('phone', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  placeholder="+91 9876543210"
                />
              </div>
            </div>

            {/* Billing Same Toggle */}
            <div className="mt-4 flex items-center gap-2">
              <input
                type="checkbox"
                id="billingSame"
                checked={billingSame}
                onChange={handleBillingSameToggle}
                className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              <label htmlFor="billingSame" className="text-sm text-gray-600">
                Billing address is same as shipping
              </label>
            </div>
          </div>

          {/* Billing Address (if different) */}
          {!billingSame && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Billing Address</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={billingAddress.fullName}
                    onChange={(e) => updateBilling('fullName', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    placeholder="John Doe"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Street Address *</label>
                  <input
                    type="text"
                    value={billingAddress.street}
                    onChange={(e) => updateBilling('street', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    placeholder="123 Main St"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                  <input
                    type="text"
                    value={billingAddress.city}
                    onChange={(e) => updateBilling('city', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
                  <input
                    type="text"
                    value={billingAddress.state}
                    onChange={(e) => updateBilling('state', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code *</label>
                  <input
                    type="text"
                    value={billingAddress.zip}
                    onChange={(e) => updateBilling('zip', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Country *</label>
                  <input
                    type="text"
                    value={billingAddress.country}
                    onChange={(e) => updateBilling('country', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                  <input
                    type="text"
                    value={billingAddress.phone}
                    onChange={(e) => updateBilling('phone', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Payment Method */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Payment Method</h2>
            <div className="space-y-3">
              {(['cod', 'card', 'upi'] as const).map((method) => (
                <label
                  key={method}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    paymentMethod === method
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method}
                    checked={paymentMethod === method}
                    onChange={(e) => setPaymentMethod(e.target.value as typeof method)}
                    className="sr-only"
                  />
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                      paymentMethod === method ? 'border-indigo-500' : 'border-gray-300'
                    }`}
                  >
                    {paymentMethod === method && (
                      <div className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                    )}
                  </div>
                  <div>
                    <span className="font-medium text-gray-900 text-sm">
                      {method === 'cod' ? 'Cash on Delivery' : method === 'card' ? 'Credit/Debit Card' : 'UPI'}
                    </span>
                    <p className="text-xs text-gray-500">
                      {method === 'cod'
                        ? 'Pay when you receive your order'
                        : method === 'card'
                        ? 'Simulated card payment'
                        : 'Simulated UPI payment'}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between items-center">
            <Link
              to="/cart"
              className="text-sm text-indigo-600 hover:text-indigo-700"
            >
              ← Back to Cart
            </Link>
            <Button
              onClick={() => setStep('review')}
              disabled={!canProceed}
              variant="primary"
              size="lg"
            >
              Continue to Review
            </Button>
          </div>
        </div>

        {/* ── Order Summary Sidebar ── */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>

            {/* Items list (compact) */}
            <div className="space-y-3 mb-5 max-h-64 overflow-y-auto">
              {cart.items.map((item) => {
                const product = typeof item.product === 'string' ? null : item.product;
                return (
                  <div key={item._id} className="flex gap-3 text-sm">
                    <div className="w-12 h-12 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden">
                      {product?.images?.[0]?.url ? (
                        <img
                          src={product.images[0].url}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          📦
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 line-clamp-1">
                        {product?.name || 'Product'}
                      </p>
                      <p className="text-gray-500">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-medium text-gray-900 whitespace-nowrap">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Coupon */}
            {step === 'review' && (
              <div className="mb-5">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Coupon</label>
                {couponValidation ? (
                  <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                    <div>
                      <span className="text-sm font-medium text-green-700">{couponValidation.coupon?.code}</span>
                      <span className="text-xs text-green-600 ml-2">-₹{couponValidation.discount.toLocaleString('en-IN')}</span>
                    </div>
                    <button onClick={handleRemoveCoupon} className="text-green-600 hover:text-green-800 text-sm">✕</button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => { setCouponCode(e.target.value.toUpperCase()); setCouponError(''); }}
                      placeholder="Enter code"
                      className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none uppercase placeholder:normal-case"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      disabled={!couponCode.trim() || isValidatingCoupon}
                      className="px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                    >
                      {isValidatingCoupon ? '...' : 'Apply'}
                    </button>
                  </div>
                )}
                {couponError && <p className="text-xs text-red-600 mt-1.5">{couponError}</p>}
              </div>
            )}

            {/* Price breakdown */}
            <div className="space-y-3 text-sm border-t border-gray-100 pt-4">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span>{shippingCost === 0 ? <span className="text-green-600 font-medium">FREE</span> : `₹${shippingCost.toLocaleString('en-IN')}`}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Tax (18%)</span>
                <span>₹{tax.toLocaleString('en-IN')}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-₹{discount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <hr className="border-gray-200" />
              <div className="flex justify-between text-lg font-bold text-gray-900">
                <span>Total</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Place Order (review step) */}
            {step === 'review' && (
              <Button
                onClick={handlePlaceOrder}
                disabled={isSubmitting}
                isLoading={isSubmitting}
                fullWidth
                variant="primary"
                size="lg"
                className="mt-6"
              >
                {paymentMethod === 'cod' ? 'Place Order (COD)' : 'Pay Now'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}