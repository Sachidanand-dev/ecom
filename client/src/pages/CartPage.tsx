import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from '../components';
import { toastSuccess, toastError } from '../lib/toast';
import api from '../lib/api';
import type { Cart, CartItem, Product, CouponValidation } from '../types';

// ── Helpers for cart item product access (populated by API as Product object) ──
function getProduct(item: CartItem): Product | null {
  if (typeof item.product === 'string') return null;
  return item.product as Product;
}

const AVAILABLE_COUPONS = [
  { code: 'SAVE10', desc: '10% off (orders above ₹500)', min: 500 },
  { code: 'WELCOME20', desc: '20% off (orders above ₹999)', min: 999 },
  { code: 'DIWALI25', desc: '25% off (orders above ₹2,000)', min: 2000 },
  { code: 'FLAT500', desc: 'Flat ₹500 off (orders above ₹2,999)', min: 2999 },
  { code: 'MEGA30', desc: '30% off (orders above ₹4,999)', min: 4999 },
];

export default function CartPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState('');
  const [couponValidation, setCouponValidation] = useState<CouponValidation | null>(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
  const [couponError, setCouponError] = useState('');

  useEffect(() => {
    if (isAuthLoading) return;
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/cart' } });
      return;
    }
    let cancelled = false;
    const load = async () => {
      try {
        const res = await api.get('/cart');
        if (!cancelled) setCart(res.data.data.cart);
      } catch {
        if (!cancelled) setCart(null);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [isAuthenticated, isAuthLoading, navigate]);

  const getImageUrl = (item: CartItem): string => {
    const product = getProduct(item);
    if (product?.images?.length) {
      const primary = product.images.find((img) => img.isPrimary);
      return primary?.url || product.images[0].url;
    }
    return '';
  };

  const handleUpdateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    setUpdatingId(itemId);
    try {
      const res = await api.put(`/cart/items/${itemId}`, { quantity: newQuantity });
      setCart(res.data.data.cart);
      setCouponValidation(null);
      setCouponCode('');
      setCouponError('');
    } catch {
      toastError('Failed to update quantity');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    setUpdatingId(itemId);
    try {
      const res = await api.delete(`/cart/items/${itemId}`);
      setCart(res.data.data.cart);
      toastSuccess('Item removed from cart');
      setCouponValidation(null);
      setCouponCode('');
      setCouponError('');
    } catch {
      toastError('Failed to remove item');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleClearCart = async () => {
    try {
      await api.delete('/cart');
      setCart((prev) => (prev ? { ...prev, items: [] } : prev));
      toastSuccess('Cart cleared');
      setCouponValidation(null);
      setCouponCode('');
      setCouponError('');
    } catch {
      toastError('Failed to clear cart');
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim() || !cart?.items.length) return;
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

  const handleQuickApply = async (code: string) => {
    setCouponCode(code);
    setCouponError('');
    setIsValidatingCoupon(true);
    try {
      const res = await api.post('/coupons/validate', {
        code: code,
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

  // ── Calculations ──
  const subtotal = cart?.items.reduce((sum, item) => sum + item.price * item.quantity, 0) || 0;
  const shippingCost = subtotal >= 500 ? 0 : 50;
  const tax = Math.round(subtotal * 0.18 * 100) / 100;
  const discount = couponValidation?.discount || 0;
  const total = subtotal + shippingCost + tax - discount;

  // ── Loading / Redirect States ──
  if (isAuthLoading || (isAuthenticated && isLoading)) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }
  if (!isAuthenticated) return null;

  // ── Empty Cart ──
  if (!cart || cart.items.length === 0) {
    return (
      <div className="container-page py-16">
        <div className="max-w-lg mx-auto text-center">
          <div className="text-6xl mb-4">🛒</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h1>
          <p className="text-gray-500 mb-8">
            Looks like you haven't added anything yet. Start shopping to fill it up!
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
      <h1 className="text-2xl font-bold text-gray-900 mb-8">
        Shopping Cart ({cart.items.length} {cart.items.length === 1 ? 'item' : 'items'})
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* ── Cart Items ── */}
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map((item) => {
            const product = getProduct(item);
            const active = product?.isActive ?? true;
            const stock = product?.variants?.[0]?.stock ?? 0;
            const maxQty = Math.min(stock, 99);

            return (
              <div
                key={item._id}
                className={`bg-white rounded-xl shadow-sm p-4 sm:p-6 flex gap-4 ${
                  !active ? 'opacity-60' : ''
                }`}
              >
                {/* Product Image */}
                <Link
                  to={`/products/${product?.slug || '#'}`}
                  className="w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 rounded-lg bg-gray-100 overflow-hidden"
                >
                  {getImageUrl(item) ? (
                    <img
                      src={getImageUrl(item)}
                      alt={product?.name || 'Product'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-2xl">
                      📦
                    </div>
                  )}
                </Link>

                {/* Item Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <div>
                      <Link
                        to={`/products/${product?.slug || '#'}`}
                        className="font-semibold text-gray-900 hover:text-indigo-600 transition-colors line-clamp-1"
                      >
                        {product?.name || 'Unknown Product'}
                      </Link>
                      {item.variant && (
                        <p className="text-sm text-gray-500 mt-0.5">Variant: {item.variant}</p>
                      )}
                      {!active && (
                        <span className="inline-block mt-1 text-xs font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded">
                          Unavailable
                        </span>
                      )}
                    </div>
                    <p className="font-bold text-gray-900 whitespace-nowrap">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    {/* Quantity Controls */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleUpdateQuantity(item._id, item.quantity - 1)}
                        disabled={updatingId === item._id || item.quantity <= 1}
                        className="w-8 h-8 rounded-md border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        −
                      </button>
                      <span className="w-10 text-center text-sm font-medium">
                        {updatingId === item._id ? (
                          <span className="inline-block w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          item.quantity
                        )}
                      </span>
                      <button
                        onClick={() => handleUpdateQuantity(item._id, item.quantity + 1)}
                        disabled={updatingId === item._id || item.quantity >= maxQty}
                        className="w-8 h-8 rounded-md border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        +
                      </button>
                    </div>

                    {/* Unit price + Remove */}
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-gray-500">
                        ₹{item.price.toLocaleString('en-IN')} each
                      </span>
                      <button
                        onClick={() => handleRemoveItem(item._id)}
                        disabled={updatingId === item._id}
                        className="text-sm text-red-500 hover:text-red-700 disabled:opacity-40 transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  {stock > 0 && stock <= 10 && (
                    <p className="text-xs text-orange-600 mt-2">Only {stock} left in stock</p>
                  )}
                </div>
              </div>
            );
          })}

          {/* Clear Cart */}
          <div className="text-right">
            <button
              onClick={handleClearCart}
              className="text-sm text-gray-500 hover:text-red-600 transition-colors"
            >
              Clear Cart
            </button>
          </div>
        </div>

        {/* ── Order Summary ── */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>

            {/* Coupon Code */}
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Coupon Code
              </label>
              {couponValidation ? (
                <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                  <div>
                    <span className="text-sm font-medium text-green-700">
                      {couponValidation.coupon?.code}
                    </span>
                    <span className="text-xs text-green-600 ml-2">
                      -₹{couponValidation.discount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <button
                    onClick={handleRemoveCoupon}
                    className="text-green-600 hover:text-green-800 text-sm"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => {
                      setCouponCode(e.target.value.toUpperCase());
                      setCouponError('');
                    }}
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
              {couponError && (
                <p className="text-xs text-red-600 mt-1.5">{couponError}</p>
              )}

              {/* Coupon Selector Drawer */}
              {!couponValidation && (
                <div className="mt-4 border-t border-gray-100 pt-4">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Available Offers</p>
                  <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                    {AVAILABLE_COUPONS.map((coupon) => {
                      const isDisabled = subtotal < coupon.min;
                      return (
                        <button
                          key={coupon.code}
                          disabled={isDisabled || isValidatingCoupon}
                          onClick={() => handleQuickApply(coupon.code)}
                          className={`w-full text-left p-2.5 rounded-lg border text-xs flex flex-col justify-between transition-all ${
                            isDisabled
                              ? 'bg-gray-50 border-gray-100 opacity-50 cursor-not-allowed'
                              : 'bg-indigo-50/20 hover:bg-indigo-50/50 border-indigo-100/50 hover:border-indigo-200 cursor-pointer'
                          }`}
                        >
                          <div className="flex justify-between items-center w-full">
                            <span className="font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded uppercase">
                              {coupon.code}
                            </span>
                            {isDisabled && (
                              <span className="text-[10px] text-gray-400 font-medium">Min order ₹{coupon.min}</span>
                            )}
                          </div>
                          <span className="text-gray-600 mt-1 font-medium leading-relaxed">{coupon.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Price Breakdown */}
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span>
                  {shippingCost === 0 ? (
                    <span className="text-green-600 font-medium">FREE</span>
                  ) : (
                    `₹${shippingCost.toLocaleString('en-IN')}`
                  )}
                </span>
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

            {shippingCost > 0 && (
              <p className="text-xs text-gray-400 mt-3">
                Add ₹{(500 - subtotal).toLocaleString('en-IN')} more for free shipping
              </p>
            )}

            <Link
              to="/checkout"
              className="block w-full mt-6 bg-indigo-600 text-white text-center py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
            >
              Proceed to Checkout
            </Link>

            <Link
              to="/products"
              className="block w-full mt-3 text-center text-sm text-indigo-600 hover:text-indigo-700"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}