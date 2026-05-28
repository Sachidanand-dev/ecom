import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Spinner, Button } from '../components';
import { toastSuccess, toastError } from '../lib/toast';
import api from '../lib/api';
import type { Product } from '../types';

interface WishlistItem {
  _id: string;
  product: Product;
  createdAt: string;
}

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await api.get('/wishlist');
        if (!cancelled) setItems(res.data.data.wishlist || []);
      } catch {
        if (!cancelled) setItems([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const handleRemove = async (productId: string) => {
    setRemovingId(productId);
    try {
      await api.delete(`/wishlist/${productId}`);
      setItems((prev) => prev.filter((i) => i.product._id !== productId));
      toastSuccess('Removed from wishlist');
    } catch {
      toastError('Failed to remove from wishlist');
    } finally {
      setRemovingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-16">
        <div className="max-w-lg mx-auto text-center">
          <div className="text-6xl mb-4">💝</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Wishlist is Empty</h1>
          <p className="text-gray-500 mb-8">
            Save your favorite items here for later. Start browsing to add products to your wishlist!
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
        My Wishlist ({items.length} {items.length === 1 ? 'item' : 'items'})
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {items.map((item) => {
          const product = item.product;
          const imageUrl = product.images?.[0]?.url || '';
          const primaryVariant = product.variants?.[0];

          return (
            <div key={item._id} className="bg-white rounded-xl shadow-sm overflow-hidden group">
              {/* Product Image */}
              <Link to={`/products/${product.slug}`} className="block relative aspect-square bg-gray-100 overflow-hidden">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-4xl">
                    📦
                  </div>
                )}
                {/* Remove button */}
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    handleRemove(product._id);
                  }}
                  disabled={removingId === product._id}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm shadow-sm flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-white transition-colors"
                >
                  {removingId === product._id ? (
                    <span className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              </Link>

              {/* Product Info */}
              <div className="p-4">
                <Link to={`/products/${product.slug}`} className="block">
                  <h3 className="font-semibold text-gray-900 line-clamp-1 hover:text-indigo-600 transition-colors">
                    {product.name}
                  </h3>
                </Link>
                <p className="text-sm text-gray-500 line-clamp-2 mt-1">
                  {product.shortDescription || product.description}
                </p>

                {/* Rating */}
                {product.averageRating > 0 && (
                  <div className="flex items-center gap-1 mt-2">
                    <span className="text-yellow-400 text-sm">★</span>
                    <span className="text-xs text-gray-600">
                      {product.averageRating.toFixed(1)} ({product.reviewCount})
                    </span>
                  </div>
                )}

                {/* Price */}
                <div className="flex items-center gap-2 mt-2">
                  <span className="font-bold text-gray-900">
                    ₹{primaryVariant?.price?.toLocaleString('en-IN') || 'N/A'}
                  </span>
                  {primaryVariant?.compareAtPrice && primaryVariant.compareAtPrice > primaryVariant.price && (
                    <span className="text-sm text-gray-400 line-through">
                      ₹{primaryVariant.compareAtPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>

                {/* Add to Cart */}
                <Button
                  variant="primary"
                  size="sm"
                  fullWidth
                  className="mt-3"
                  onClick={() => {
                    // Navigate to product page to add to cart
                    window.location.href = `/products/${product.slug}`;
                  }}
                >
                  View Product
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}