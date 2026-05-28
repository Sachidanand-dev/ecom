import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getFeaturedProducts, getCategories, getProducts } from '../lib/api-services';
import ProductCard from '../components/ProductCard';
import type { Product, Category } from '../types';

// ── Helpers ──
const BUNDLE_LOAD_TIME = Date.now();

function isProductNew(createdAt: string | undefined): boolean {
  if (!createdAt) return false;
  const weekAgo = BUNDLE_LOAD_TIME - 7 * 24 * 60 * 60 * 1000;
  return new Date(createdAt).getTime() > weekAgo;
}

// ── Constants ──
const TRUST_STATS = [
  { value: '32+', label: 'Premium Products' },
  { value: '10K+', label: 'Happy Customers' },
  { value: '50+', label: 'Cities Delivered' },
  { value: '4.8★', label: 'Avg. Rating' },
];

const CATEGORY_EMOJIS: Record<string, string> = {
  electronics: '💻',
  fashion: '👗',
  'home-living': '🏠',
  'books-media': '📚',
  'sports-fitness': '⚽',
  'beauty-wellness': '✨',
  'food-beverages': '🍫',
  'toys-games': '🎮',
};

// ── Skeleton Loader ──
function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 animate-pulse">
      <div className="aspect-square bg-gray-200" />
      <div className="p-4 space-y-3">
        <div className="h-3 bg-gray-200 rounded w-1/3" />
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-200 rounded w-1/2" />
        <div className="flex gap-2">
          <div className="h-5 bg-gray-200 rounded w-20" />
          <div className="h-5 bg-gray-200 rounded w-14" />
        </div>
      </div>
    </div>
  );
}

// ── Scroll Reveal Wrapper ──
function ScrollReveal({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      } ${className}`}
    >
      {children}
    </div>
  );
}

// ────────────────────────────────────────
// HOME PAGE
// ────────────────────────────────────────
export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [deals, setDeals] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [promoDismissed, setPromoDismissed] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [featuredRes, categoriesRes, newArrivalsRes] = await Promise.allSettled([
          getFeaturedProducts(),
          getCategories(),
          getProducts({ sort: 'newest', limit: 8 }),
        ]);

        if (featuredRes.status === 'fulfilled') setFeaturedProducts(featuredRes.value);
        if (categoriesRes.status === 'fulfilled') setCategories(categoriesRes.value);
        if (newArrivalsRes.status === 'fulfilled') {
          const products = newArrivalsRes.value.data || [];
          setNewArrivals(products);
          // Derive deals: products with highest discount %
          const withDiscount = products
            .filter((p: Product) => {
              const v = p.variants?.[0];
              return v?.compareAtPrice && v.compareAtPrice > v.price;
            })
            .sort((a: Product, b: Product) => {
              const dA = a.variants[0].compareAtPrice
                ? (1 - a.variants[0].price / a.variants[0].compareAtPrice)
                : 0;
              const dB = b.variants[0].compareAtPrice
                ? (1 - b.variants[0].price / b.variants[0].compareAtPrice)
                : 0;
              return dB - dA;
            })
            .slice(0, 6);
          setDeals(withDiscount);
        }
      } catch {
        // Silently fail
      } finally {
        setIsLoading(false);
      }
    };
    void load();
  }, []);

  const getCatEmoji = (slug: string): string => {
    return CATEGORY_EMOJIS[slug] || '🛍️';
  };

  return (
    <div className="overflow-hidden">
      {/* ═══════════════════ PROMO BANNER ═══════════════════ */}
      {!promoDismissed && (
        <div className="bg-linear-to-r from-indigo-600 via-purple-600 to-pink-500 text-white">
          <div className="container-page flex items-center justify-between py-2.5 text-sm">
            <p className="flex-1 text-center font-medium tracking-wide">
              🎉 Free shipping on orders above ₹999 &nbsp;|&nbsp; Use code{' '}
              <span className="bg-white/20 px-2 py-0.5 rounded font-bold">WELCOME20</span> for 20% off
            </p>
            <button
              onClick={() => setPromoDismissed(true)}
              className="ml-3 p-1 hover:bg-white/10 rounded transition-colors shrink-0"
              aria-label="Dismiss"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* ═══════════════════ CATEGORY PILLS ═══════════════════ */}
      <section className="border-b border-gray-300">
        <div className="container-page py-4">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-1 px-1">
            <Link
              to="/products"
              className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              All
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/categories/${cat.slug}`}
                className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gray-100 text-gray-700 text-sm font-medium hover:bg-gray-200 hover:text-gray-900 transition-colors"
              >
                <span>{getCatEmoji(cat.slug)}</span>
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ HERO ═══════════════════ */}
      <section className="relative text-slate-800">
        <div className="absolute inset-0 opacity-[0.03]" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/15 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl" />

        <div className="container-page relative z-10 py-16 md:py-24 text-center">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight mb-4">
            Discover{' '}
            <span className="bg-linear-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Quality
            </span>{' '}
            Products
          </h1>
          <p className="text-lg text-gray-700 max-w-xl mx-auto mb-8">
            Curated collections, unbeatable prices, and lightning-fast delivery across India.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/products"
              className="bg-red-400 text-slate-900 px-8 py-3 rounded-xl font-semibold hover:scale-105 transition-all duration-300 shadow-lg shadow-white/10"
            >
              Shop Now
            </Link>
            <Link
              to="/products?sort=newest"
              className="text-slate-800 px-8 bg-slate-300 py-3 rounded-xl font-semibold hover:bg-blue-300 transition-all duration-300"
            >
              New Arrivals
            </Link>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-16 bg-linear-to-t from-gray-50 to-transparent" />
      </section>

      {/* ═══════════════════ DEALS OF THE DAY ═══════════════════ */}
      {deals.length > 0 && (
        <ScrollReveal>
          <section className="bg-white py-14 md:py-18">
            <div className="container-page">
              <div className="flex items-end justify-between mb-10">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-red-600 font-semibold text-sm uppercase tracking-wider">
                    <span>🔥</span> Limited Time
                  </span>
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mt-1">Deals of the Day</h2>
                </div>
                <Link
                  to="/products?sort=price_asc"
                  className="hidden sm:inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 font-medium text-sm transition-colors group"
                >
                  View All Deals
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </Link>
              </div>

              {isLoading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <ProductCardSkeleton key={i} />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  {deals.map((product) => (
                    <ProductCard key={product._id} product={product} showAddToCart isNew={isProductNew(product.createdAt)} />
                  ))}
                </div>
              )}
            </div>
          </section>
        </ScrollReveal>
      )}

      {/* ═══════════════════ FEATURED PRODUCTS ═══════════════════ */}
      <ScrollReveal>
        <section className="bg-gray-50 py-14 md:py-18">
          <div className="container-page">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
              <div>
                <span className="text-indigo-600 font-semibold text-sm uppercase tracking-wider">⭐ Featured</span>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mt-1">Trending Now</h2>
              </div>
              <Link
                to="/products"
                className="group inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 font-medium text-sm transition-colors"
              >
                View All Products
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </Link>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : featuredProducts.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
                <div className="text-5xl mb-4">📦</div>
                <p className="text-lg text-gray-500 font-medium">No featured products yet</p>
                <p className="text-sm text-gray-400 mt-1">Check back soon for exciting new arrivals</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
                {featuredProducts.map((product) => (
                  <ProductCard key={product._id} product={product} showAddToCart isNew={isProductNew(product.createdAt)} />
                ))}
              </div>
            )}
          </div>
        </section>
      </ScrollReveal>

      {/* ═══════════════════ NEW ARRIVALS ═══════════════════ */}
      <ScrollReveal>
        <section className="bg-white py-14 md:py-18">
          <div className="container-page">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
              <div>
                <span className="text-emerald-600 font-semibold text-sm uppercase tracking-wider">🆕 Just In</span>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mt-1">New Arrivals</h2>
              </div>
              <Link
                to="/products?sort=newest"
                className="group inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 font-medium text-sm transition-colors"
              >
                View All New
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </Link>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : newArrivals.length === 0 ? (
              <div className="text-center py-16 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <div className="text-5xl mb-4">📦</div>
                <p className="text-lg text-gray-500 font-medium">No new arrivals yet</p>
                <p className="text-sm text-gray-400 mt-1">Fresh products coming soon!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
                {newArrivals.slice(0, 8).map((product) => (
                  <ProductCard key={product._id} product={product} showAddToCart isNew={isProductNew(product.createdAt)} />
                ))}
              </div>
            )}
          </div>
        </section>
      </ScrollReveal>

      {/* ═══════════════════ CATEGORY SHOWCASE ═══════════════════ */}
      {categories.length > 0 && (
        <ScrollReveal>
          <section className="bg-gray-50 py-14 md:py-18">
            <div className="container-page">
              <div className="text-center mb-10">
                <span className="text-indigo-600 font-semibold text-sm uppercase tracking-wider">Categories</span>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mt-1">Shop by Category</h2>
                <p className="text-gray-500 mt-2 max-w-md mx-auto">
                  Browse our carefully curated categories to find exactly what you need
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
                {categories.map((cat) => (
                  <Link
                    key={cat._id}
                    to={`/categories/${cat.slug}`}
                    className="group relative bg-white rounded-2xl p-5 md:p-6 text-center hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 hover:-translate-y-1 border border-transparent hover:border-indigo-100"
                  >
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-linear-to-br from-indigo-50 to-purple-50 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform duration-300">
                      {cat.image ? (
                        <img src={cat.image} alt={cat.name} className="w-full h-full rounded-2xl object-cover" />
                      ) : (
                        getCatEmoji(cat.slug)
                      )}
                    </div>
                    <p className="text-sm font-semibold text-gray-800 group-hover:text-indigo-600 transition-colors">
                      {cat.name}
                    </p>
                    <p className="text-xs text-gray-400 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      Browse collection →
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </ScrollReveal>
      )}

      {/* ═══════════════════ TRUST / BENEFITS ═══════════════════ */}
      <section className="bg-white py-12 md:py-16 border-y border-gray-100">
        <div className="container-page">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {[
              { icon: '🚚', title: 'Free Shipping', desc: 'On orders above ₹999' },
              { icon: '🔒', title: 'Secure Payment', desc: '100% protected checkout' },
              { icon: '↩️', title: 'Easy Returns', desc: '30-day hassle-free return' },
              { icon: '💬', title: '24/7 Support', desc: 'Dedicated customer care' },
            ].map((benefit) => (
              <div key={benefit.title} className="text-center p-4 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="text-3xl mb-3">{benefit.icon}</div>
                <h4 className="font-semibold text-gray-900 text-sm">{benefit.title}</h4>
                <p className="text-xs text-gray-500 mt-1">{benefit.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ TRUST STATS ═══════════════════ */}
      <ScrollReveal>
        <section className="bg-linear-to-r from-indigo-600 via-purple-600 to-indigo-800 py-12 md:py-16">
          <div className="container-page">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {TRUST_STATS.map((stat) => (
                <div key={stat.label}>
                  <div className="text-3xl md:text-4xl font-extrabold text-white">{stat.value}</div>
                  <div className="text-sm text-indigo-200 mt-1 font-medium">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* ═══════════════════ NEWSLETTER ═══════════════════ */}
      <section className="bg-gray-50 py-14 md:py-18">
        <div className="container-page max-w-2xl text-center">
          <div className="text-4xl mb-4">📬</div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">Stay in the Loop</h2>
          <p className="text-gray-500 mb-8 max-w-md mx-auto">
            Subscribe to get exclusive deals, new arrivals, and discount codes straight to your inbox.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              // Newsletter signup — would connect to backend endpoint
            }}
            className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
          >
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
              required
            />
            <button
              type="submit"
              className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors text-sm whitespace-nowrap"
            >
              Subscribe
            </button>
          </form>
          <p className="text-xs text-gray-400 mt-3">No spam, unsubscribe anytime.</p>
        </div>
      </section>
    </div>
  );
}