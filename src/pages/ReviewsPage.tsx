import React, { useState } from 'react';
import { CustomerShell } from '../components/CustomerShell';
import { useStore } from '../context/StoreContext';

const RATING_LABELS: Record<number, string> = {
  1: '1 / 5 · Needs Work',
  2: '2 / 5 · Fair',
  3: '3 / 5 · Good',
  4: '4 / 5 · Very Good',
  5: '5 / 5 · Excellent',
};

const ELIGIBLE_ORDERS = [
  {
    id: 'EMN-2045',
    label: '#EMN-2045 · Classic Cappuccino & Kashmiri Chai (Dine-in)',
  },
  {
    id: 'EMN-2031',
    label: '#EMN-2031 · Iced Caramel Latte (Takeaway)',
  },
  {
    id: 'EMN-2019',
    label: '#EMN-2019 · Tomato Basil Soup (Delivery)',
  },
];

export function ReviewsPage() {
  const { reviews, submitReview, orders } = useStore();
  const [selectedOrderId, setSelectedOrderId] = useState(ELIGIBLE_ORDERS[0].id);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState(
    'The Kashmiri Chai was wonderfully aromatic and our table order arrived in under 10 minutes.'
  );
  const [suggestions, setSuggestions] = useState(
    'Would love to see a sugar-free cardamom option for the chai.'
  );
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const dynamicEligible = [
    ...orders
      .filter((o) => o.status === 'completed' || o.status === 'new')
      .slice(0, 3)
      .map((o) => ({
        id: o.id,
        label: `${o.orderNumber} · ${o.items.map((i) => i.name).join(' & ')} (${
          o.orderType === 'dinein'
            ? 'Dine-in'
            : o.orderType === 'takeaway'
              ? 'Takeaway'
              : 'Delivery'
        })`,
      })),
    ...ELIGIBLE_ORDERS,
  ].filter(
    (item, idx, arr) => arr.findIndex((x) => x.id === item.id) === idx
  );

  const publishedReviews = reviews.filter((r) => r.status === 'published');
  const avgRating =
    publishedReviews.length > 0
      ? (
          publishedReviews.reduce((sum, r) => sum + r.rating, 0) /
          publishedReviews.length
        ).toFixed(1)
      : '4.9';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() || submitting) return;
    setSubmitting(true);
    try {
      const chosen =
        dynamicEligible.find((o) => o.id === selectedOrderId) || dynamicEligible[0];
      await submitReview({
        orderId: chosen.id,
        orderLabel: chosen.label,
        rating,
        comment,
        suggestions,
      });
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CustomerShell activeNav="reviews">
      <main id="feedback" className="flex-1 max-w-7xl w-full mx-auto px-6 py-12">
        {/* Page Intro */}
        <div className="mb-8">
          <h1 className="font-headline text-2xl md:text-3xl font-semibold text-light-on-surface">
            Feedback &amp; Reviews
          </h1>
          <p className="font-body text-base text-light-on-surface-variant max-w-prose">
            Share how your coffee, tea, or soup tasted and help our Gulberg III team improve every
            visit.
          </p>
        </div>

        {/* Submission Confirmation Banner */}
        {submitted && (
          <div
            role="status"
            className="mb-8 bg-light-surface-container-lowest border border-success rounded-lg px-6 py-4 flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-success" aria-hidden="true">
              check_circle
            </span>
            <span className="font-body text-sm text-light-on-surface">
              Thank you! Your review has been submitted for moderation and 25 loyalty points have
              been queued.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Feedback Submission Form */}
          <section className="lg:col-span-7 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col gap-6">
            <header className="border-b border-light-outline-variant pb-4">
              <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                Rate Your Recent Order
              </h2>
              <p className="font-body text-sm text-light-on-surface-variant">
                Verified reviews appear publicly after quick team approval.
              </p>
            </header>

            <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
              {/* Eligible Order Selector */}
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="order-select"
                  className="font-label text-sm font-semibold text-light-on-surface"
                >
                  Select Completed Order
                </label>
                <select
                  id="order-select"
                  value={selectedOrderId}
                  onChange={(e) => setSelectedOrderId(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-sm text-light-on-surface focus:border-light-primary focus:ring-light-primary"
                >
                  {dynamicEligible.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Star Rating Selector */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-sm font-semibold text-light-on-surface">
                    Overall Rating
                  </span>
                  <span className="font-label text-xs font-medium text-light-primary tabular-nums">
                    {RATING_LABELS[rating]}
                  </span>
                </div>
                <div className="flex items-center gap-2" role="radiogroup" aria-label="Star rating">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const selected = star <= rating;
                    return (
                      <button
                        key={star}
                        type="button"
                        aria-label={`${star} star${star > 1 ? 's' : ''}`}
                        onClick={() => setRating(star)}
                        className={`w-10 h-10 rounded border flex items-center justify-center transition-colors ${
                          selected
                            ? 'border-light-primary bg-light-primary text-light-on-primary'
                            : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant hover:text-light-primary'
                        }`}
                      >
                        <span
                          className="material-symbols-outlined text-xl"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                          aria-hidden="true"
                        >
                          star
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Written Review */}
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="review-text"
                  className="font-label text-sm font-semibold text-light-on-surface"
                >
                  Your Review
                </label>
                <textarea
                  id="review-text"
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell us what you loved about the drinks, food, or service..."
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-light-primary"
                />
              </div>

              {/* Suggestions */}
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="suggestions-text"
                  className="font-label text-sm font-semibold text-light-on-surface"
                >
                  Suggestions for Us (Optional)
                </label>
                <textarea
                  id="suggestions-text"
                  rows={2}
                  value={suggestions}
                  onChange={(e) => setSuggestions(e.target.value)}
                  placeholder="Any menu additions, seating ideas, or service notes..."
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-light-primary"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting || !comment.trim()}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary font-label text-sm font-semibold transition-colors hover:bg-light-on-primary-container disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                >
                  <span>{submitting ? 'Submitting...' : 'Submit Review'}</span>
                </button>
              </div>
            </form>
          </section>

          {/* Right Column: Community Rating & Approved Reviews */}
          <aside className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                  Guest Rating
                </h2>
                <p className="font-body text-sm text-light-on-surface-variant tabular-nums">
                  Based on {126 + publishedReviews.length} verified orders
                </p>
              </div>
              <span className="shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-sm font-semibold tabular-nums">
                {avgRating} ★
              </span>
            </div>

            {publishedReviews.map((rev) => (
              <article
                key={rev.id}
                className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col gap-4"
              >
                <header className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-title text-lg font-semibold text-light-on-surface">
                      {rev.authorName}
                    </h3>
                    <p className="font-body text-sm text-light-on-surface-variant">
                      {rev.orderTypeLabel}
                    </p>
                  </div>
                  <span className="shrink-0 whitespace-nowrap px-3 py-1 rounded-full bg-light-surface-container text-light-primary font-label text-xs font-medium tabular-nums">
                    {rev.rating.toFixed(1)} ★
                  </span>
                </header>
                <p className="font-body text-sm text-light-on-surface-variant text-pretty">
                  {rev.comment}
                </p>
                {rev.teamReply && (
                  <div className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant">
                    <p className="font-label text-xs font-medium text-light-primary">
                      Reply from EMAN Team
                    </p>
                    <p className="font-body text-sm text-light-on-surface-variant">
                      {rev.teamReply}
                    </p>
                  </div>
                )}
              </article>
            ))}
          </aside>
        </div>
      </main>
    </CustomerShell>
  );
}
