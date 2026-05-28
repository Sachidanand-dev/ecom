import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Spinner, Button } from '../../components';
import { toastSuccess, toastError } from '../../lib/toast';
import api from '../../lib/api';
import type { Review } from '../../types';

export default function ReviewManager() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'approved' | 'pending'>('all');
  const [actionId, setActionId] = useState<string | null>(null);

  const fetchReviews = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter === 'approved') params.set('isApproved', 'true');
      else if (filter === 'pending') params.set('isApproved', 'false');
      const res = await api.get(`/reviews/admin?${params.toString()}`);
      setReviews(res.data.data.reviews);
    } catch { /* handled */ }
    finally { setIsLoading(false); }
  };

  useEffect(() => { fetchReviews(); }, [filter]);

  const handleApprove = async (id: string) => {
    setActionId(id);
    try {
      await api.put(`/reviews/${id}/approve`);
      toastSuccess('Review approved');
      fetchReviews();
    } catch {
      toastError('Failed to approve');
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this review?')) return;
    setActionId(id);
    try {
      await api.delete(`/reviews/${id}`);
      toastSuccess('Review deleted');
      fetchReviews();
    } catch {
      toastError('Failed to delete');
    } finally {
      setActionId(null);
    }
  };

  const renderStars = (rating: number) => (
    <span className="text-yellow-500">{'★'.repeat(rating)}{'☆'.repeat(5 - rating)}</span>
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Reviews</h1>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5">
        {(['all', 'pending', 'approved'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors ${filter === f ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'}`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="flex justify-center py-12"><Spinner size="lg" /></div>
        ) : reviews.length === 0 ? (
          <p className="text-center py-12 text-gray-400">No reviews found</p>
        ) : (
          reviews.map((review) => {
            const user = typeof review.user === 'object' ? review.user : null;
            const product = typeof review.product === 'object' ? review.product : null;
            return (
              <div key={review._id} className="bg-white rounded-xl shadow-sm p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-900">{user?.name || 'Unknown'}</span>
                      <span className="text-xs text-gray-400">•</span>
                      {product ? (
                        <Link to={`/products/${(product as { slug?: string }).slug || '#'}`} className="text-indigo-600 text-sm hover:underline">
                          {(product as { name?: string }).name}
                        </Link>
                      ) : (
                        <span className="text-gray-500 text-sm">Unknown product</span>
                      )}
                      {!review.isApproved && (
                        <span className="text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded">Pending</span>
                      )}
                    </div>
                    <div className="mb-1">{renderStars(review.rating)}</div>
                    {review.title && <p className="font-medium text-gray-800 text-sm mb-0.5">{review.title}</p>}
                    <p className="text-sm text-gray-600">{review.comment}</p>
                    <p className="text-xs text-gray-400 mt-1">{new Date(review.createdAt).toLocaleDateString('en-IN')}</p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    {!review.isApproved && (
                      <Button variant="primary" size="sm" onClick={() => handleApprove(review._id)} isLoading={actionId === review._id}>
                        Approve
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(review._id)}
                      isLoading={actionId === review._id}
                      className="text-red-600 hover:text-red-700"
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}