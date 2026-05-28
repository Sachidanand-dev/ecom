import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toastSuccess, toastError } from '../lib/toast';
import api from '../lib/api';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
  variant?: 'grid' | 'list';
  showAddToCart?: boolean;
  isNew?: boolean;
  className?: string;
}

export default function ProductCard({
  product,
  variant = 'grid',
  showAddToCart = false,
  isNew = false,
  className = '',
}: ProductCardProps) {
  const { isAuthenticated, user, refreshUser } = useAuth();
  const [isInWishlist, setIsInWishlist] = React.useState(false);
  const [isWishlistLoading, setIsWishlistLoading] = React.useState(false);

  React.useEffect(() => {
    if (isAuthenticated && user?.wishlist) {
      const wishlisted = user.wishlist.some((item: any) =>
        typeof item === 'string' ? item === product._id : item._id === product._id
      );
      setIsInWishlist(wishlisted);
    } else {
      setIsInWishlist(false);
    }
  }, [user, product._id, isAuthenticated]);

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toastError('Please login to wishlist items');
      return;
    }
    setIsWishlistLoading(true);
    try {
      if (isInWishlist) {
        await api.delete(`/wishlist/${product._id}`);
        toastSuccess('Removed from wishlist');
        setIsInWishlist(false);
      } else {
        await api.post(`/wishlist/${product._id}`);
        toastSuccess('Added to wishlist');
        setIsInWishlist(true);
      }
      void refreshUser();
    } catch {
      toastError('Failed to update wishlist');
    } finally {
      setIsWishlistLoading(false);
    }
  };

  const firstVariant = product.variants?.[0];
  const primaryImage = product.images?.find((img) => img.isPrimary) || product.images?.[0];
  const price = firstVariant?.price ?? product.price;
  const compareAtPrice = firstVariant?.compareAtPrice ?? product.compareAtPrice;
  const discount =
    compareAtPrice && compareAtPrice > price
      ? Math.round((1 - price / compareAtPrice) * 100)
      : 0;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toastError('Please login to add items to cart');
      return;
    }
    try {
      await api.post('/cart/items', {
        productId: product._id,
        variant: firstVariant?.sku || '',
        quantity: 1,
      });
      toastSuccess(`${product.name} added to cart`);
    } catch {
      toastError('Failed to add to cart');
    }
  };

  if (variant === 'list') {
    return (
      <Link
        to={`/products/${product.slug}`}
        className={`group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 hover:-translate-y-1 flex gap-5 ${className}`}
      >
        <div className="w-40 shrink-0 aspect-square bg-gray-100 relative overflow-hidden">
          {primaryImage ? (
            <img
              src={primaryImage.url}
              alt={primaryImage.alt || product.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl text-gray-300">
              📦
            </div>
          )}
          {discount > 0 && (
            <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {discount}% OFF
            </span>
          )}
          {/* Wishlist Heart Icon */}
          <button
            onClick={handleWishlistToggle}
            disabled={isWishlistLoading}
            className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 shadow-sm z-10 ${
              isInWishlist
                ? 'bg-red-50 text-red-500 scale-110 border border-red-100 hover:bg-red-100'
                : 'bg-white/80 backdrop-blur-sm text-gray-400 hover:text-red-500 hover:bg-white'
            }`}
            aria-label={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <svg
              className={`w-4 h-4 transition-transform duration-300 ${isWishlistLoading ? 'animate-spin' : isInWishlist ? 'scale-110 fill-current animate-bounce-soft' : 'hover:scale-125'}`}
              fill={isInWishlist ? 'currentColor' : 'none'}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          </button>
        </div>
        <div className="flex-1 py-3 pr-4">
          <p className="text-xs text-indigo-600 font-semibold uppercase tracking-wider mb-1">
            {typeof product.category === 'object' ? product.category.name : 'Product'}
          </p>
          <h3 className="text-sm font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-2">
            {product.name}
          </h3>
          <p className="text-xs text-gray-500 mt-1 line-clamp-2">{product.shortDescription}</p>
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-gray-900">
                ₹{price?.toLocaleString('en-IN') ?? '—'}
              </span>
              {compareAtPrice && compareAtPrice > price && (
                <span className="text-sm text-gray-400 line-through">
                  ₹{compareAtPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            {product.stock === 0 && (
              <span className="text-[10px] font-bold tracking-wider uppercase text-red-600 bg-red-50 border border-red-100 px-2 py-0.5 rounded">
                Out of Stock
              </span>
            )}
          </div>
          {product.averageRating > 0 && (
            <div className="flex items-center gap-1 mt-1.5">
              <span className="text-amber-400 text-xs">{'★'.repeat(Math.round(product.averageRating))}</span>
              <span className="text-xs text-gray-400">({product.reviewCount})</span>
            </div>
          )}
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/products/${product.slug}`}
      className={`group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 hover:-translate-y-1 flex flex-col ${className}`}
    >
      {/* Image */}
      <div className="aspect-square bg-gray-100 relative overflow-hidden">
        {primaryImage ? (
          <img
            src={primaryImage.url}
            alt={primaryImage.alt || product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl text-gray-300">
            📦
          </div>
        )}

        {/* Wishlist Heart Icon */}
        <button
          onClick={handleWishlistToggle}
          disabled={isWishlistLoading}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 shadow-sm z-10 ${
            isInWishlist
              ? 'bg-red-50 text-red-500 scale-110 border border-red-100 hover:bg-red-100'
              : 'bg-white/80 backdrop-blur-sm text-gray-400 hover:text-red-500 hover:bg-white'
          }`}
          aria-label={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <svg
            className={`w-4 h-4 transition-transform duration-300 ${isWishlistLoading ? 'animate-spin' : isInWishlist ? 'scale-110 fill-current animate-bounce-soft' : 'hover:scale-125'}`}
            fill={isInWishlist ? 'currentColor' : 'none'}
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
        </button>

        {/* Badges - top left */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {discount > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
              {discount}% OFF
            </span>
          )}
          {isNew && (
            <span className="bg-emerald-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
              NEW
            </span>
          )}
        </div>

        {/* Quick add to cart overlay */}
        {showAddToCart && (
          <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/50 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <button
              onClick={handleAddToCart}
              disabled={!firstVariant || product.stock === 0}
              className="w-full bg-white text-gray-900 py-2.5 rounded-xl font-semibold text-sm hover:bg-indigo-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        <p className="text-xs text-indigo-600 font-semibold uppercase tracking-wider mb-1">
          {typeof product.category === 'object' ? product.category.name : 'Product'}
        </p>
        <h3 className="text-sm font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-indigo-600 transition-colors leading-snug flex-1">
          {product.name}
        </h3>

        {/* Rating */}
        {product.averageRating > 0 ? (
          <div className="flex items-center gap-1 mb-2">
            <span className="text-amber-400 text-sm">
              {'★'.repeat(Math.round(product.averageRating))}
            </span>
            <span className="text-xs text-gray-400">({product.reviewCount})</span>
          </div>
        ) : (
          <div className="mb-2">
            <span className="text-xs text-gray-400">No reviews yet</span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-center justify-between mt-auto">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-gray-900">
              ₹{price?.toLocaleString('en-IN') ?? '—'}
            </span>
            {compareAtPrice && compareAtPrice > price && (
              <span className="text-sm text-gray-400 line-through">
                ₹{compareAtPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>
          {product.stock === 0 && (
            <span className="text-[10px] font-bold tracking-wider uppercase text-red-600 bg-red-50 border border-red-100 px-2 py-0.5 rounded">
              Out of Stock
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}