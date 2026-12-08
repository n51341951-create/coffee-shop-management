import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { WEEKLY_SALES } from '../data/seedData';

export function OwnerDashboardPage() {
  const {
    navigate,
    orders,
    inventory,
    reviews,
    menuItems,
    restockInventoryItem,
    moderateReview,
    firebaseUser,
    isOwnerOrStaff,
    signInWithGoogle,
    seedFirestoreStore,
    isCloudSeeded,
    seedingBusy,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [replyTargetId, setReplyTargetId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');

  const lowStockItems = inventory.filter((i) => i.availableQty < i.minStock);
  const pendingReviews = reviews.filter((r) => r.status === 'pending');
  const alertCount = lowStockItems.length + pendingReviews.length;

  const extraOrdersRevenue = orders
    .filter((o) => !['EMN-2050', 'EMN-2049', 'EMN-2048', 'EMN-2047', 'EMN-2046', 'EMN-2045'].includes(o.id))
    .reduce((sum, o) => sum + o.total, 0);

  const totalRevenue = 184500 + extraOrdersRevenue;
  const totalOrdersCount = 312 + Math.max(0, orders.length - 6);
  const activeOrdersCount =
    10 + orders.filter((o) => o.status !== 'completed').length;

  const popularItems = [...menuItems]
    .sort((a, b) => b.orderCount - a.orderCount)
    .slice(0, 4);

  const publishedReviews = reviews.filter((r) => r.status === 'published');
  const avgRating =
    publishedReviews.length > 0
      ? (
          publishedReviews.reduce((sum, r) => sum + r.rating, 0) /
          publishedReviews.length
        ).toFixed(1)
      : '4.9';

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface">
      {/* Persistent Owner Sidebar */}
      <aside
        className={`${
          mobileMenuOpen ? 'flex' : 'hidden'
        } lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-light-surface-container-lowest border-b lg:border-b-0 lg:border-r border-light-outline-variant p-6 justify-between lg:min-h-screen`}
      >
        <div className="flex flex-col gap-8">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
          >
            <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-light-primary text-light-on-primary">
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                coffee
              </span>
            </span>
            <div className="flex flex-col">
              <span className="font-headline text-lg font-semibold text-light-on-surface">
                EMAN
              </span>
              <span className="font-label text-xs font-medium text-light-on-surface-variant">
                Owner Portal
              </span>
            </div>
          </button>

          <nav aria-label="Owner navigation" className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => scrollToSection('overview')}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-sm font-semibold text-left"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                dashboard
              </span>
              <span>Overview</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('menu')}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface font-label text-sm font-semibold transition-colors text-left"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                restaurant_menu
              </span>
              <span>Menu &amp; Prices</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('inventory')}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface font-label text-sm font-semibold transition-colors text-left"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                inventory_2
              </span>
              <span>Inventory</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('owner-reviews')}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface font-label text-sm font-semibold transition-colors text-left"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                reviews
              </span>
              <span>Reviews</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('sales')}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface font-label text-sm font-semibold transition-colors text-left"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                bar_chart
              </span>
              <span>Sales Reports</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('staff')}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface font-label text-sm font-semibold transition-colors text-left"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                receipt_long
              </span>
              <span>Staff Queue</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('profile')}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface font-label text-sm font-semibold transition-colors text-left"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                manage_accounts
              </span>
              <span>Settings</span>
            </button>
          </nav>
        </div>

        <div className="mt-6 p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1">
          <span className="font-label text-xs font-medium text-light-on-surface-variant">
            Branch
          </span>
          <span className="font-label text-sm font-semibold text-light-on-surface">
            Gulberg III, Lahore
          </span>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
            <span className="font-label text-xs font-medium text-light-on-surface">
              99.5% Uptime · Online
            </span>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
          <div className="px-6 h-20 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle navigation menu"
                className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-light-surface-container text-light-on-surface border border-light-outline-variant"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  menu
                </span>
              </button>
              <div>
                <h1 className="font-headline text-xl font-semibold text-light-on-surface">
                  Owner Dashboard
                </h1>
                <p className="font-body text-sm text-light-on-surface-variant hidden sm:block">
                  Live operations, sales, stock alerts &amp; guest feedback
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 relative">
              {!firebaseUser && (
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="hidden sm:inline-flex items-center px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-xs font-semibold hover:bg-light-surface-container"
                >
                  Sign In to Sync Cloud
                </button>
              )}

              {isOwnerOrStaff && !isCloudSeeded && (
                <button
                  type="button"
                  disabled={seedingBusy}
                  onClick={() => void seedFirestoreStore()}
                  className="hidden sm:inline-flex items-center px-3.5 py-2 rounded bg-light-primary text-light-on-primary font-label text-xs font-semibold hover:bg-light-on-primary-container disabled:opacity-60"
                >
                  {seedingBusy ? 'Syncing...' : 'Sync Store to Cloud'}
                </button>
              )}

              <button
                type="button"
                onClick={() => setAlertsOpen((v) => !v)}
                aria-label={`View ${alertCount} stock and review alerts`}
                className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container text-light-on-surface border border-light-outline-variant hover:bg-light-secondary-container transition-colors"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  notifications
                </span>
                <span className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-xs font-medium tabular-nums">
                  {alertCount}
                </span>
              </button>

              {alertsOpen && (
                <div className="absolute right-0 top-14 w-80 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-4 z-50 flex flex-col gap-3">
                  <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
                    <span className="font-label text-sm font-semibold text-light-on-surface">
                      Active Alerts ({alertCount})
                    </span>
                    <button
                      type="button"
                      onClick={() => setAlertsOpen(false)}
                      className="text-xs font-label text-light-primary hover:underline"
                    >
                      Close
                    </button>
                  </div>
                  {alertCount === 0 ? (
                    <p className="text-sm font-body text-light-on-surface-variant">
                      All stock levels and review queues are clear.
                    </p>
                  ) : (
                    <ul className="flex flex-col gap-2 text-xs font-body">
                      {lowStockItems.map((item) => (
                        <li
                          key={item.id}
                          className="p-2 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-2"
                        >
                          <span className="text-error font-medium">
                            Low: {item.name} ({item.availableQty} {item.unit})
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setAlertsOpen(false);
                              navigate('inventory');
                            }}
                            className="text-light-primary font-semibold hover:underline shrink-0"
                          >
                            View
                          </button>
                        </li>
                      ))}
                      {pendingReviews.map((rev) => (
                        <li
                          key={rev.id}
                          className="p-2 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-2"
                        >
                          <span className="text-light-on-surface">
                            Pending review from {rev.authorName}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setAlertsOpen(false);
                              scrollToSection('owner-reviews');
                            }}
                            className="text-light-primary font-semibold hover:underline shrink-0"
                          >
                            Moderate
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <div className="flex items-center gap-2 pl-2 border-l border-light-outline-variant">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary text-light-on-primary font-label text-xs font-medium">
                  SK
                </span>
                <div className="hidden sm:flex flex-col">
                  <span className="font-label text-xs font-semibold text-light-on-surface">
                    Saad Khan
                  </span>
                  <span className="font-label text-xs text-light-on-surface-variant">Owner</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main id="overview" className="flex-1 p-6 flex flex-col gap-8 max-w-7xl w-full mx-auto">
          {/* KPI Summary Cards */}
          <section
            aria-label="Key business metrics"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch"
          >
            <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col justify-between gap-2 h-full">
              <div className="flex items-center justify-between">
                <span className="font-label text-sm font-semibold text-light-on-surface-variant">
                  Total Revenue
                </span>
                <span
                  className="material-symbols-outlined text-lg text-light-primary"
                  aria-hidden="true"
                >
                  payments
                </span>
              </div>
              <p className="font-headline text-2xl font-semibold text-light-on-surface tabular-nums">
                PKR {totalRevenue.toLocaleString('en-US')}
              </p>
              <span className="font-label text-xs font-medium text-success">
                +14.2% vs last week
              </span>
            </article>

            <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col justify-between gap-2 h-full">
              <div className="flex items-center justify-between">
                <span className="font-label text-sm font-semibold text-light-on-surface-variant">
                  Total Orders
                </span>
                <span
                  className="material-symbols-outlined text-lg text-light-primary"
                  aria-hidden="true"
                >
                  receipt_long
                </span>
              </div>
              <p className="font-headline text-2xl font-semibold text-light-on-surface tabular-nums">
                {totalOrdersCount}
              </p>
              <span className="font-label text-xs font-medium text-light-on-surface-variant">
                Dine-in · Takeaway · Delivery
              </span>
            </article>

            <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col justify-between gap-2 h-full">
              <div className="flex items-center justify-between">
                <span className="font-label text-sm font-semibold text-light-on-surface-variant">
                  Active Orders
                </span>
                <span
                  className="material-symbols-outlined text-lg text-light-primary"
                  aria-hidden="true"
                >
                  local_cafe
                </span>
              </div>
              <p className="font-headline text-2xl font-semibold text-light-on-surface tabular-nums">
                {activeOrdersCount}
              </p>
              <span className="font-label text-xs font-medium text-success">
                Avg prep time: 9 mins
              </span>
            </article>

            <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col justify-between gap-2 h-full">
              <div className="flex items-center justify-between">
                <span className="font-label text-sm font-semibold text-light-on-surface-variant">
                  Customers
                </span>
                <span
                  className="material-symbols-outlined text-lg text-light-primary"
                  aria-hidden="true"
                >
                  group
                </span>
              </div>
              <p className="font-headline text-2xl font-semibold text-light-on-surface tabular-nums">
                1,048
              </p>
              <span className="font-label text-xs font-medium text-light-on-surface-variant">
                412 loyalty members
              </span>
            </article>
          </section>

          {/* Sales Chart & Popular Products */}
          <div id="sales" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Weekly Sales Bar Chart */}
            <section className="lg:col-span-7 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col justify-between gap-6">
              <header className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                    Weekly Sales (PKR)
                  </h2>
                  <p className="font-body text-sm text-light-on-surface-variant">
                    Daily revenue across counter and online orders
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-light-surface-container text-light-primary font-label text-xs font-medium">
                  Last 7 Days
                </span>
              </header>

              <div className="grid grid-cols-7 gap-2 items-end h-52 pt-4 border-b border-light-outline-variant pb-2">
                {WEEKLY_SALES.map((bar) => (
                  <div
                    key={bar.day}
                    className="flex flex-col items-center gap-2 h-full justify-end"
                    title={`${bar.day}: PKR ${bar.amount.toLocaleString('en-US')}`}
                  >
                    <span className="font-label text-xs font-medium text-light-on-surface-variant tabular-nums">
                      {bar.label}
                    </span>
                    <div
                      className={`w-full max-w-[36px] rounded-t ${bar.heightClass} ${
                        bar.highlight ? 'bg-light-primary' : 'bg-light-secondary-container'
                      }`}
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2 text-center">
                {WEEKLY_SALES.map((bar) => (
                  <span
                    key={bar.day}
                    className={`font-label text-xs font-medium ${
                      bar.highlight ? 'text-light-primary' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {bar.day}
                  </span>
                ))}
              </div>
            </section>

            {/* Popular Products */}
            <section className="lg:col-span-5 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col gap-4">
              <header>
                <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                  Popular Products
                </h2>
                <p className="font-body text-sm text-light-on-surface-variant">
                  Top sellers by cup &amp; bowl volume
                </p>
              </header>

              <ul className="flex flex-col gap-4">
                {popularItems.map((item, idx) => {
                  const catLabel =
                    item.category === 'hot'
                      ? 'Hot Coffee'
                      : item.category === 'cold'
                        ? 'Cold Coffee'
                        : item.category === 'tea'
                          ? 'Tea'
                          : 'Soup';
                  const rev = item.orderCount * item.basePrice;
                  return (
                    <li
                      key={item.id}
                      className={`flex items-center justify-between gap-2 ${
                        idx < popularItems.length - 1
                          ? 'pb-2 border-b border-light-outline-variant'
                          : ''
                      }`}
                    >
                      <div>
                        <p className="font-label text-sm font-semibold text-light-on-surface">
                          {item.name}
                        </p>
                        <p className="font-body text-sm text-light-on-surface-variant tabular-nums">
                          {item.orderCount} orders · {catLabel}
                        </p>
                      </div>
                      <span className="font-label text-sm font-semibold text-light-primary tabular-nums">
                        PKR {rev.toLocaleString('en-US')}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          {/* Inventory Warnings & Review Moderation */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Inventory Warnings */}
            <section
              id="owner-inventory"
              className="lg:col-span-5 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col gap-4"
            >
              <header className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                    Inventory Warnings
                  </h2>
                  <p className="font-body text-sm text-light-on-surface-variant">
                    Ingredients below minimum threshold
                  </p>
                </div>
                <span
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full font-label text-xs font-medium tabular-nums ${
                    lowStockItems.length > 0
                      ? 'bg-error text-on-error'
                      : 'bg-success text-on-success'
                  }`}
                >
                  {lowStockItems.length} Low
                </span>
              </header>

              {lowStockItems.length === 0 ? (
                <div className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between">
                  <span className="font-body text-sm text-success">
                    All ingredients are above minimum threshold.
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('inventory')}
                    className="font-label text-xs font-semibold text-light-primary hover:underline"
                  >
                    Open Stock
                  </button>
                </div>
              ) : (
                <ul className="flex flex-col gap-4">
                  {lowStockItems.map((item) => (
                    <li
                      key={item.id}
                      className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-label text-sm font-semibold text-light-on-surface">
                          {item.name}
                        </p>
                        <p className="font-body text-sm text-error tabular-nums">
                          {item.availableQty} {item.unit} left (Min: {item.minStock} {item.unit})
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void restockInventoryItem(item.id)}
                        className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-xs font-medium hover:bg-light-on-primary-container transition-colors whitespace-nowrap"
                      >
                        Restock
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Recent Reviews & Moderation */}
            <section
              id="owner-reviews"
              className="lg:col-span-7 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col gap-4"
            >
              <header className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                    Recent Reviews
                  </h2>
                  <p className="font-body text-sm text-light-on-surface-variant">
                    Approve, hide, or reply to customer feedback
                  </p>
                </div>
                <span className="shrink-0 whitespace-nowrap font-label text-xs font-medium text-light-primary tabular-nums">
                  {avgRating} ★ Avg
                </span>
              </header>

              <div className="flex flex-col gap-4">
                {reviews.slice(0, 4).map((rev) => {
                  const statusClass =
                    rev.status === 'published'
                      ? 'bg-success text-on-success'
                      : rev.status === 'hidden'
                        ? 'bg-error text-on-error'
                        : 'bg-light-surface-container text-light-primary';
                  const statusLabel =
                    rev.status === 'published'
                      ? 'Published'
                      : rev.status === 'hidden'
                        ? 'Hidden'
                        : 'Pending';

                  return (
                    <article
                      key={rev.id}
                      className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="font-label text-sm font-semibold text-light-on-surface">
                            {rev.authorName}
                          </span>
                          <span className="font-label text-xs font-medium text-light-on-surface-variant ml-2 tabular-nums">
                            {rev.rating.toFixed(1)} ★ · {rev.orderTypeLabel.split(' · ')[0]}
                          </span>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-xs font-medium ${statusClass}`}
                        >
                          {statusLabel}
                        </span>
                      </div>

                      <p className="font-body text-sm text-light-on-surface-variant">
                        {rev.comment}
                      </p>

                      {rev.teamReply && (
                        <p className="font-body text-xs text-light-primary">
                          Reply: {rev.teamReply}
                        </p>
                      )}

                      {replyTargetId === rev.id ? (
                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="text"
                            value={replyDraft}
                            onChange={(e) => setReplyDraft(e.target.value)}
                            placeholder="Write reply from EMAN Team..."
                            className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-body text-xs text-light-on-surface"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              void moderateReview(rev.id, 'published', replyDraft);
                              setReplyTargetId(null);
                              setReplyDraft('');
                            }}
                            className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-xs font-medium"
                          >
                            Send Reply
                          </button>
                          <button
                            type="button"
                            onClick={() => setReplyTargetId(null)}
                            className="px-2.5 py-1.5 rounded border border-light-outline-variant text-light-on-surface font-label text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {rev.status !== 'published' && (
                            <button
                              type="button"
                              onClick={() => void moderateReview(rev.id, 'published')}
                              className="px-3 py-1.5 rounded bg-success text-on-success font-label text-xs font-medium hover:opacity-90 transition-opacity"
                            >
                              Approve
                            </button>
                          )}
                          {rev.status !== 'hidden' && (
                            <button
                              type="button"
                              onClick={() => void moderateReview(rev.id, 'hidden')}
                              className="px-3 py-1.5 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-xs font-medium hover:bg-light-surface-container transition-colors"
                            >
                              Hide
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setReplyTargetId(rev.id);
                              setReplyDraft(rev.teamReply || '');
                            }}
                            className="px-3 py-1.5 rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-xs font-medium hover:bg-light-surface-container transition-colors"
                          >
                            Reply
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
