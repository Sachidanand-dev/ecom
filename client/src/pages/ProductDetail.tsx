import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProductBySlug, getProductReviews, getProducts } from '../lib/api-services';
import { useAuth } from '../context/AuthContext';
import { Spinner, Button } from '../components';
import { toastSuccess, toastError } from '../lib/toast';
import api from '../lib/api';
import type { Product, Review } from '../types';

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // --- Zoom States & Handlers ---
  const [zoomStyle, setZoomStyle] = useState<React.CSSProperties>({});
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomStyle({
      transformOrigin: `${x}% ${y}%`,
      transform: 'scale(1.8)',
    });
  };
  const handleMouseLeave = () => {
    setZoomStyle({
      transformOrigin: 'center',
      transform: 'scale(1)',
    });
  };

  // --- Bundle States & Handlers ---
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [bundleChecked, setBundleChecked] = useState<Record<string, boolean>>({});
  const [isAddingBundle, setIsAddingBundle] = useState(false);

  useEffect(() => {
    if (relatedProducts.length > 0) {
      const initialChecks: Record<string, boolean> = {};
      relatedProducts.forEach(p => {
        initialChecks[p._id] = true;
      });
      setBundleChecked(initialChecks);
    }
  }, [relatedProducts]);

  useEffect(() => {
    if (!slug) return;
    const load = async () => {
      try {
        const prod = await getProductBySlug(slug);
        setProduct(prod);
        // Load reviews
        try {
          const revs = await getProductReviews(prod._id);
          setReviews(revs.filter((r: Review) => r.isApproved));
        } catch {
          // Reviews optional
        }
        // Load related/bundle products
        try {
          const catId = typeof prod.category === 'object' ? prod.category._id : prod.category;
          const relatedRes = await getProducts({ category: catId, limit: 3 });
          const items = (relatedRes.data || []).filter((p: Product) => p._id !== prod._id).slice(0, 2);
          setRelatedProducts(items);
        } catch {
          // related optional
        }
      } catch {
        setProduct(null);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [slug]);

  const handleAddToCart = async () => {
    if (!product || !isAuthenticated) return;
    setIsAdding(true);
    try {
      const variant = product.variants[selectedVariant];
      await api.post('/cart/items', {
        productId: product._id,
        variant: variant.name,
        quantity,
      });
      toastSuccess('Added to cart!');
    } catch {
      toastError('Failed to add to cart.');
    } finally {
      setIsAdding(false);
    }
  };

  const toggleBundleCheck = (id: string) => {
    setBundleChecked(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddBundleToCart = async () => {
    if (!product || !isAuthenticated) return;
    setIsAddingBundle(true);
    try {
      const itemsToAdd = [
        {
          productId: product._id,
          variant: product.variants[selectedVariant]?.sku || '',
          quantity: 1
        }
      ];

      const checkedRelated = relatedProducts.filter(p => bundleChecked[p._id]);
      checkedRelated.forEach(p => {
        itemsToAdd.push({
          productId: p._id,
          variant: p.variants?.[0]?.sku || '',
          quantity: 1
        });
      });

      await Promise.all(
        itemsToAdd.map(item => api.post('/cart/items', item))
      );

      toastSuccess('Bundle added to cart!');
    } catch {
      toastError('Failed to add bundle to cart');
    } finally {
      setIsAddingBundle(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container-page py-20 flex justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-page py-20 text-center">
        <p className="text-6xl mb-4">🔍</p>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Product Not Found</h1>
        <Link to="/products" className="text-indigo-600 hover:text-indigo-700 font-medium">
          ← Back to Products
        </Link>
      </div>
    );
  }

  const variant = product.variants[selectedVariant];
  const discount = variant?.compareAtPrice
    ? Math.round(((variant.compareAtPrice - variant.price) / variant.compareAtPrice) * 100)
    : 0;
  const currentPrice = variant?.price || product.price || 0;
  const checkedRelated = relatedProducts.filter(p => bundleChecked[p._id]);
  const bundleTotal = currentPrice + checkedRelated.reduce((sum, p) => sum + (p.variants?.[0]?.price || p.price || 0), 0);
  const bundleSaving = checkedRelated.length * 100;

  return (
    <div className="container-page py-10">
      <nav className="text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-gray-700">Home</Link>
        <span className="mx-2">/</span>
        <Link to="/products" className="hover:text-gray-700">Products</Link>
        <span className="mx-2">/</span>
        <span className="text-gray-900">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* ── Image Gallery ── */}
        <div>
          <div 
            className="aspect-square bg-gray-100 rounded-xl overflow-hidden mb-4 relative"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            {product.images?.[selectedImage] ? (
              <img
                src={product.images[selectedImage].url}
                alt={product.images[selectedImage].alt || product.name}
                className="w-full h-full object-cover transition-transform duration-200 ease-out cursor-zoom-in"
                style={zoomStyle}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400 text-6xl">
                📦
              </div>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${i === selectedImage ? 'border-indigo-600' : 'border-gray-200 hover:border-gray-400'}`}
                >
                  <img
                    src={img.url}
                    alt={img.alt || `${product.name} ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Product Info ── */}
        <div>
          <p className="text-sm text-indigo-600 font-medium mb-2">
            {typeof product.category === 'object' ? product.category.name : ''}
          </p>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>

          {/* Rating */}
          {product.averageRating > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <div className="flex text-yellow-400">
                {Array.from({ length: 5 }, (_, i) => (
                  <span key={i}>{i < Math.round(product.averageRating) ? '★' : '☆'}</span>
                ))}
              </div>
              <span className="text-sm text-gray-500">
                {product.averageRating.toFixed(1)} ({product.reviewCount} reviews)
              </span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-3xl font-bold text-gray-900">
              ₹{variant?.price?.toLocaleString('en-IN') ?? '—'}
            </span>
            {variant?.compareAtPrice && (
              <>
                <span className="text-lg text-gray-400 line-through">
                  ₹{variant.compareAtPrice.toLocaleString('en-IN')}
                </span>
                <span className="text-sm font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded">
                  {discount}% OFF
                </span>
              </>
            )}
          </div>

          <p className="text-gray-600 mb-6">{product.shortDescription || product.description?.slice(0, 200)}</p>

          {/* Variants */}
          {product.variants.length > 1 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-2">Variant</h3>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v, i) => (
                  <button
                    key={v.sku}
                    onClick={() => setSelectedVariant(i)}
                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${i === selectedVariant ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-700 hover:border-gray-400'}`}
                  >
                    {v.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Stock */}
          <p className={`text-sm mb-6 ${variant?.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {variant?.stock > 0 ? `${variant.stock} in stock` : 'Out of stock'}
          </p>

          {/* Add to Cart */}
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-gray-300 rounded-lg">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                >
                  −
                </button>
                <span className="px-4 py-2 text-sm font-medium min-w-12 text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(Math.min(variant?.stock || 99, quantity + 1))}
                  className="px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                >
                  +
                </button>
              </div>
              <Button
                onClick={handleAddToCart}
                isLoading={isAdding}
                disabled={!variant || variant.stock === 0}
                className="flex-1"
              >
                {variant?.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </Button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-block bg-indigo-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
            >
              Login to Purchase
            </Link>
          )}
        </div>
      </div>

      {/* ── Frequently Bought Together ── */}
      {relatedProducts.length > 0 && (
        <div className="mt-14 bg-white border border-gray-100 rounded-2xl p-6 sm:p-8 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Frequently Bought Together</h3>
          <div className="flex flex-col lg:flex-row items-center gap-6 lg:gap-8">
            
            {/* Products grid / inline list */}
            <div className="flex flex-wrap items-center gap-4 justify-center lg:justify-start">
              {/* Main Product */}
              <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100">
                <img 
                  src={product.images?.[0]?.url} 
                  alt={product.name} 
                  className="w-16 h-16 object-cover rounded-lg"
                />
                <div>
                  <h4 className="font-semibold text-sm text-gray-900 max-w-40 truncate">{product.name}</h4>
                  <p className="text-xs text-indigo-600 font-bold mt-0.5">₹{currentPrice.toLocaleString('en-IN')}</p>
                </div>
              </div>

              {relatedProducts.map(p => (
                <React.Fragment key={p._id}>
                  <div className="text-gray-400 font-bold text-xl">+</div>
                  <div className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                    bundleChecked[p._id] ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-100 opacity-55'
                  }`}>
                    <input 
                      type="checkbox"
                      checked={bundleChecked[p._id] || false}
                      onChange={() => toggleBundleCheck(p._id)}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-gray-300 cursor-pointer"
                    />
                    <img 
                      src={p.images?.[0]?.url} 
                      alt={p.name} 
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                    <div>
                      <h4 className="font-semibold text-sm text-gray-900 max-w-40 truncate">{p.name}</h4>
                      <p className="text-xs text-indigo-600 font-bold mt-0.5">₹{(p.variants?.[0]?.price || p.price || 0).toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                </React.Fragment>
              ))}
            </div>

            {/* Total checkout calculation block */}
            <div className="lg:border-l lg:border-gray-100 lg:pl-8 flex flex-col items-center lg:items-start shrink-0 text-center lg:text-left min-w-56">
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Bundle Price</p>
              <div className="flex items-baseline gap-2 mt-1.5">
                <span className="text-2xl font-black text-gray-900">₹{bundleTotal.toLocaleString('en-IN')}</span>
                {bundleSaving > 0 && (
                  <span className="text-xs text-gray-400 line-through">₹{(bundleTotal + bundleSaving).toLocaleString('en-IN')}</span>
                )}
              </div>
              {bundleSaving > 0 && (
                <p className="text-xs text-green-600 font-semibold mt-1">You save ₹{bundleSaving.toLocaleString('en-IN')}!</p>
              )}
              <Button
                onClick={handleAddBundleToCart}
                isLoading={isAddingBundle}
                disabled={!isAuthenticated}
                className="mt-4 w-full"
                size="sm"
              >
                {isAuthenticated ? 'Add Bundle to Cart' : 'Login to Purchase'}
              </Button>
            </div>

          </div>
        </div>
      )}

      {/* ── Description & Reviews tabs ── */}
      <div className="mt-14">
        <div className="border-b mb-6">
          <nav className="flex gap-8">
            <button className="pb-3 text-sm font-semibold text-indigo-600 border-b-2 border-indigo-600">
              Description
            </button>
            <button className="pb-3 text-sm text-gray-500 hover:text-gray-700">
              Reviews ({reviews.length})
            </button>
          </nav>
        </div>

        <div className="prose max-w-none text-gray-600">
          {product.description?.split('\n').map((para, i) => (
            <p key={i} className="mb-3">{para}</p>
          ))}
        </div>

        {/* Reviews */}
        {reviews.length > 0 && (
          <div className="mt-10 space-y-4">
            {reviews.map((review) => (
              <div key={review._id} className="bg-white border border-gray-100 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex text-yellow-400 text-sm">
                    {Array.from({ length: 5 }, (_, i) => (
                      <span key={i}>{i < review.rating ? '★' : '☆'}</span>
                    ))}
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>
                {review.title && (
                  <h4 className="font-semibold text-gray-900 text-sm mb-1">{review.title}</h4>
                )}
                <p className="text-sm text-gray-600">{review.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}