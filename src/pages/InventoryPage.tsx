import { useState } from 'react';
import { useStore } from '../context/StoreContext';

export function InventoryPage() {
  const {
    navigate,
    inventory,
    restockInventoryItem,
    firebaseUser,
    signInWithGoogle,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'low' | 'ok'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const lowItems = inventory.filter((i) => i.availableQty < i.minStock);
  const okItems = inventory.filter((i) => i.availableQty >= i.minStock);
  const expiringCount = inventory.filter((i) => i.expiringSoon).length;
  const activeSuppliers = new Set(inventory.map((i) => i.supplier)).size;

  const filtered = inventory.filter((item) => {
    const isLow = item.availableQty < item.minStock;
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'low' && isLow) ||
      (statusFilter === 'ok' && !isLow);
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.supplier.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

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
              onClick={() => navigate('owner')}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface font-label text-sm font-semibold transition-colors text-left"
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
              className="flex items-center gap-2 px-3.5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-sm font-semibold text-left"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                inventory_2
              </span>
              <span>Inventory</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('owner')}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface font-label text-sm font-semibold transition-colors text-left"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                reviews
              </span>
              <span>Reviews</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('owner')}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface font-label text-sm font-semibold transition-colors text-left"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                bar_chart
              </span>
              <span>Sales Reports</span>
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
                  Inventory Management
                </h1>
                <p className="font-body text-sm text-light-on-surface-variant hidden sm:block">
                  Track ingredient stock levels, expiry dates, and suppliers
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {!firebaseUser && (
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="hidden sm:inline-flex items-center px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-xs font-semibold hover:bg-light-surface-container"
                >
                  Sign In
                </button>
              )}

              <button
                type="button"
                onClick={() => setStatusFilter('low')}
                aria-label={`View ${lowItems.length} stock alerts`}
                className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container text-light-on-surface border border-light-outline-variant hover:bg-light-secondary-container transition-colors"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  notifications
                </span>
                <span className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-xs font-medium tabular-nums">
                  {lowItems.length}
                </span>
              </button>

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

        <main id="inventory" className="flex-1 p-6 flex flex-col gap-8 max-w-7xl w-full mx-auto">
          {/* Summary Metrics */}
          <section
            aria-label="Inventory summary"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch"
          >
            <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col justify-between gap-2 h-full">
              <span className="font-label text-sm font-semibold text-light-on-surface-variant">
                Tracked Ingredients
              </span>
              <p className="font-headline text-2xl font-semibold text-light-on-surface tabular-nums">
                {inventory.length + 16}
              </p>
              <span className="font-label text-xs font-medium text-light-on-surface-variant">
                Coffee · Dairy · Tea · Kitchen
              </span>
            </article>

            <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col justify-between gap-2 h-full">
              <span className="font-label text-sm font-semibold text-light-on-surface-variant">
                Low Stock Alerts
              </span>
              <p
                className={`font-headline text-2xl font-semibold tabular-nums ${
                  lowItems.length > 0 ? 'text-error' : 'text-success'
                }`}
              >
                {lowItems.length}
              </p>
              <span
                className={`font-label text-xs font-medium ${
                  lowItems.length > 0 ? 'text-error' : 'text-success'
                }`}
              >
                {lowItems.length > 0 ? 'Reorder needed today' : 'All stock healthy'}
              </span>
            </article>

            <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col justify-between gap-2 h-full">
              <span className="font-label text-sm font-semibold text-light-on-surface-variant">
                Expiring Within 7d
              </span>
              <p className="font-headline text-2xl font-semibold text-light-on-surface tabular-nums">
                {expiringCount}
              </p>
              <span className="font-label text-xs font-medium text-light-on-surface-variant">
                Dairy &amp; fresh herbs
              </span>
            </article>

            <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col justify-between gap-2 h-full">
              <span className="font-label text-sm font-semibold text-light-on-surface-variant">
                Active Suppliers
              </span>
              <p className="font-headline text-2xl font-semibold text-light-on-surface tabular-nums">
                {activeSuppliers}
              </p>
              <span className="font-label text-xs font-medium text-success">
                All verified vendors
              </span>
            </article>
          </section>

          {/* Controls & Stock Table */}
          <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col gap-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div
                role="tablist"
                aria-label="Stock status filter"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-light-surface-container self-start md:self-auto"
              >
                {(
                  [
                    { id: 'all', label: `All (${inventory.length})` },
                    { id: 'low', label: `Low Stock (${lowItems.length})` },
                    { id: 'ok', label: `In Stock (${okItems.length})` },
                  ] as { id: 'all' | 'low' | 'ok'; label: string }[]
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

              <div className="relative w-full md:w-64">
                <span
                  className="material-symbols-outlined text-lg text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ingredient or supplier..."
                  aria-label="Search inventory"
                  className="w-full pl-10 pr-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-body text-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-xs font-medium">
                    <th className="py-3 pr-4">Ingredient</th>
                    <th className="py-3 px-4">Available</th>
                    <th className="py-3 px-4">Min Stock</th>
                    <th className="py-3 px-4">Expiry</th>
                    <th className="py-3 px-4">Supplier</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 pl-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant font-body text-sm">
                  {filtered.map((item) => {
                    const isLow = item.availableQty < item.minStock;
                    return (
                      <tr key={item.id}>
                        <td className="py-3.5 pr-4 font-label text-sm font-semibold text-light-on-surface">
                          {item.name}
                        </td>
                        <td className="py-3.5 px-4 tabular-nums">
                          {item.unit === 'g'
                            ? `${item.availableQty} g`
                            : `${item.availableQty.toFixed(1)} ${item.unit}`}
                        </td>
                        <td className="py-3.5 px-4 tabular-nums text-light-on-surface-variant">
                          {item.unit === 'g'
                            ? `${item.minStock} g`
                            : `${item.minStock.toFixed(1)} ${item.unit}`}
                        </td>
                        <td
                          className={`py-3.5 px-4 tabular-nums ${
                            item.expiringSoon ? 'text-error' : 'text-light-on-surface-variant'
                          }`}
                        >
                          {item.expiryDate}
                        </td>
                        <td className="py-3.5 px-4 text-light-on-surface-variant">
                          {item.supplier}
                        </td>
                        <td className="py-3.5 px-4">
                          {isLow ? (
                            <span className="shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full bg-error text-on-error font-label text-xs font-medium">
                              Low Stock
                            </span>
                          ) : (
                            <span className="shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full bg-success text-on-success font-label text-xs font-medium">
                              In Stock
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 pl-4 text-right">
                          {isLow ? (
                            <button
                              type="button"
                              onClick={() => void restockInventoryItem(item.id)}
                              className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-xs font-medium hover:bg-light-on-primary-container transition-colors whitespace-nowrap"
                            >
                              +{item.restockAmount} {item.unit}
                            </button>
                          ) : (
                            <span className="font-label text-xs font-medium text-light-on-surface-variant">
                              Healthy
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
