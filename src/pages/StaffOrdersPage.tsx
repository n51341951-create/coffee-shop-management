import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { OrderStatus } from '../types';

export function StaffOrdersPage() {
  const {
    navigate,
    orders,
    tables,
    advanceOrderStatus,
    cycleTableStatus,
    firebaseUser,
    isOwnerOrStaff,
    signInWithGoogle,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');

  const counts = {
    all: orders.length,
    new: orders.filter((o) => o.status === 'new').length,
    preparing: orders.filter((o) => o.status === 'preparing').length,
    ready: orders.filter((o) => o.status === 'ready').length,
    completed: orders.filter((o) => o.status === 'completed').length,
  };

  const filteredOrders = orders.filter(
    (o) => statusFilter === 'all' || o.status === statusFilter
  );

  const tableCounts = {
    available: tables.filter((t) => t.status === 'available').length,
    occupied: tables.filter((t) => t.status === 'occupied').length,
    reserved: tables.filter((t) => t.status === 'reserved').length,
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface">
      {/* Persistent Staff Sidebar */}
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
                Staff Portal
              </span>
            </div>
          </button>

          <nav aria-label="Staff navigation" className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => scrollToSection('orders')}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-sm font-semibold text-left"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                receipt_long
              </span>
              <span>Live Orders</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('tables')}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface font-label text-sm font-semibold transition-colors text-left"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                table_restaurant
              </span>
              <span>Table Floor</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('menu')}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface font-label text-sm font-semibold transition-colors text-left"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                point_of_sale
              </span>
              <span>Counter POS</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('owner')}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface font-label text-sm font-semibold transition-colors text-left"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                dashboard
              </span>
              <span>Owner View</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface font-label text-sm font-semibold transition-colors text-left"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                storefront
              </span>
              <span>Customer Store</span>
            </button>
          </nav>
        </div>

        <div className="mt-6 p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1">
          <span className="font-label text-xs font-medium text-light-on-surface-variant">
            Shift Status
          </span>
          <span className="font-label text-sm font-semibold text-light-on-surface">
            Morning · Barista Desk
          </span>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
            <span className="font-label text-xs font-medium text-light-on-surface">
              {isOwnerOrStaff ? 'Cloud Sync Active' : 'POS Connected'}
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
                  Order &amp; Table Queue
                </h1>
                <p className="font-body text-sm text-light-on-surface-variant hidden sm:block">
                  Accept incoming orders, update prep status, and manage tables
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {!firebaseUser && (
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="hidden md:inline-flex items-center px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-xs font-semibold hover:bg-light-surface-container"
                >
                  Staff Sign In
                </button>
              )}

              <button
                type="button"
                onClick={() => navigate('menu')}
                className="hidden sm:inline-flex items-center justify-center gap-1 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-on-primary-container transition-colors whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  add
                </span>
                <span>New Counter Order</span>
              </button>

              <div className="flex items-center gap-2 pl-2 border-l border-light-outline-variant">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary text-light-on-primary font-label text-xs font-medium">
                  BA
                </span>
                <div className="hidden sm:flex flex-col">
                  <span className="font-label text-xs font-semibold text-light-on-surface">
                    Bilal Ahmed
                  </span>
                  <span className="font-label text-xs text-light-on-surface-variant">
                    Cashier &amp; Barista
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 flex flex-col gap-8 max-w-7xl w-full mx-auto">
          {/* Live Order Queue Section */}
          <section id="orders" className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div
                role="tablist"
                aria-label="Order status filters"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant self-start"
              >
                {(
                  [
                    { id: 'all', label: `All (${counts.all})` },
                    { id: 'new', label: `New (${counts.new})` },
                    { id: 'preparing', label: `Preparing (${counts.preparing})` },
                    { id: 'ready', label: `Ready (${counts.ready})` },
                    { id: 'completed', label: `Completed (${counts.completed})` },
                  ] as { id: OrderStatus | 'all'; label: string }[]
                ).map((tab) => {
                  const active = statusFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setStatusFilter(tab.id)}
                      className={`px-4 py-1.5 rounded-full font-label text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Order Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
              {filteredOrders.map((ord) => {
                const badgeClass =
                  ord.status === 'new'
                    ? 'bg-error text-on-error'
                    : ord.status === 'preparing'
                      ? 'bg-light-secondary text-light-on-secondary'
                      : ord.status === 'ready'
                        ? 'bg-success text-on-success'
                        : 'bg-light-surface-container text-light-on-surface';

                const badgeLabel =
                  ord.status === 'new'
                    ? 'New'
                    : ord.status === 'preparing'
                      ? 'Preparing'
                      : ord.status === 'ready'
                        ? 'Ready'
                        : 'Completed';

                const orderTypeLabel =
                  ord.orderType === 'dinein'
                    ? 'Dine-in'
                    : ord.orderType === 'takeaway'
                      ? 'Takeaway'
                      : 'Delivery';

                const payText =
                  ord.paymentStatus === 'paid'
                    ? `Paid · ${
                        ord.paymentMethod === 'jazzcash'
                          ? 'JazzCash'
                          : ord.paymentMethod === 'easypaisa'
                            ? 'Easypaisa'
                            : ord.paymentMethod === 'card'
                              ? 'Card'
                              : 'Cash'
                      }`
                    : 'Pay at Counter · Cash';

                return (
                  <article
                    key={ord.id}
                    className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col justify-between gap-4 h-full"
                  >
                    <div className="flex flex-col gap-2">
                      <header className="flex items-start justify-between gap-2">
                        <div>
                          <h2 className="font-title text-lg font-semibold text-light-on-surface tabular-nums">
                            {ord.orderNumber}
                          </h2>
                          <p className="font-body text-sm text-light-on-surface-variant">
                            {orderTypeLabel} · {ord.fulfillmentDetail} · {ord.timeAgoLabel}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full font-label text-xs font-medium ${badgeClass}`}
                        >
                          {badgeLabel}
                        </span>
                      </header>
                      <ul className="flex flex-col gap-1 py-2 border-y border-light-outline-variant font-body text-sm text-light-on-surface">
                        {ord.items.map((line, i) => (
                          <li key={i}>
                            {line.quantity}× {line.name} ({line.detail})
                          </li>
                        ))}
                      </ul>
                    </div>

                    <footer className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-label text-sm font-semibold text-light-primary tabular-nums">
                          PKR {ord.total.toLocaleString('en-US')}
                        </span>
                        <p
                          className={`font-label text-xs font-medium ${
                            ord.paymentStatus === 'paid'
                              ? 'text-success'
                              : 'text-light-on-surface-variant'
                          }`}
                        >
                          {payText}
                        </p>
                      </div>

                      {ord.status === 'completed' ? (
                        <span className="font-label text-xs font-medium text-success">Served</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void advanceOrderStatus(ord.id)}
                          className={`px-4 py-2 rounded font-label text-sm font-semibold transition-colors whitespace-nowrap ${
                            ord.status === 'ready'
                              ? 'bg-light-surface-container text-light-primary border border-light-outline-variant hover:bg-light-secondary-container'
                              : 'bg-light-primary text-light-on-primary hover:bg-light-on-primary-container'
                          }`}
                        >
                          {ord.status === 'new'
                            ? 'Accept'
                            : ord.status === 'preparing'
                              ? 'Mark Ready'
                              : 'Complete'}
                        </button>
                      )}
                    </footer>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Table Availability Floor View */}
          <section
            id="tables"
            className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col gap-6"
          >
            <header className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                  Table Availability
                </h2>
                <p className="font-body text-sm text-light-on-surface-variant">
                  Tap any table to cycle between Available, Occupied, and Reserved.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 font-label text-xs font-medium">
                <span className="inline-flex items-center gap-1.5 text-light-on-surface tabular-nums">
                  <span className="w-2.5 h-2.5 rounded-full bg-success" aria-hidden="true" />
                  Available ({tableCounts.available})
                </span>
                <span className="inline-flex items-center gap-1.5 text-light-on-surface tabular-nums">
                  <span className="w-2.5 h-2.5 rounded-full bg-light-primary" aria-hidden="true" />
                  Occupied ({tableCounts.occupied})
                </span>
                <span className="inline-flex items-center gap-1.5 text-light-on-surface tabular-nums">
                  <span
                    className="w-2.5 h-2.5 rounded-full bg-light-secondary"
                    aria-hidden="true"
                  />
                  Reserved ({tableCounts.reserved})
                </span>
              </div>
            </header>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {tables.map((tbl) => {
                const isOccupied = tbl.status === 'occupied';
                const isReserved = tbl.status === 'reserved';
                const cardClass = isOccupied
                  ? 'border-light-primary bg-light-primary-container text-light-on-primary-container'
                  : isReserved
                    ? 'border-light-outline-variant bg-light-secondary-container text-light-on-secondary-container'
                    : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:border-light-primary';
                const dotClass = isOccupied
                  ? 'bg-light-primary'
                  : isReserved
                    ? 'bg-light-secondary'
                    : 'bg-success';
                const statusWord =
                  tbl.status === 'available'
                    ? 'Available'
                    : tbl.status === 'occupied'
                      ? 'Occupied'
                      : 'Reserved';

                return (
                  <button
                    key={tbl.id}
                    type="button"
                    onClick={() => void cycleTableStatus(tbl.id)}
                    className={`p-4 rounded-lg border text-left flex flex-col gap-1 transition-colors ${cardClass}`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="font-title text-lg font-semibold tabular-nums">
                        {tbl.name}
                      </span>
                      <span className={`w-2.5 h-2.5 rounded-full ${dotClass}`} aria-hidden="true" />
                    </div>
                    <span className="font-body text-sm opacity-90">
                      {tbl.seats} Seats · {statusWord}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
