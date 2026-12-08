import { useState } from 'react';
import { CustomerShell } from '../components/CustomerShell';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { MenuCategory, MenuItem, OrderType } from '../types';

function MenuCard({ item, isUr }: { item: MenuItem; isUr: boolean }) {
  const { addToCart } = useStore();
  const [selectedSizeIdx, setSelectedSizeIdx] = useState(0);
  const [selectedCustom, setSelectedCustom] = useState(item.customizations[0] || 'Standard');
  const [justAdded, setJustAdded] = useState(false);

  const chosenSize = item.sizes[selectedSizeIdx] || item.sizes[0];
  const currentPrice = chosenSize ? chosenSize.price : item.basePrice;

  const handleAdd = () => {
    if (!item.available) return;
    addToCart(item, chosenSize?.label, currentPrice, selectedCustom);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 800);
  };

  return (
    <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant overflow-hidden flex flex-col justify-between h-full">
      <div>
        <SafeImage
          src={item.imageUrl}
          alt={item.name}
          className={`w-full h-44 object-cover ${!item.available ? 'opacity-75' : ''}`}
        />
        <div className="p-4 flex flex-col gap-2">
          <header className="flex items-start justify-between gap-2">
            <h2 className="font-title text-lg font-semibold text-light-on-surface">
              {isUr ? item.nameUr : item.name}
            </h2>
            {item.available ? (
              <span className="font-label text-xs font-medium text-success shrink-0">
                Available
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full bg-error text-on-error font-label text-xs font-medium shrink-0">
                Sold Out
              </span>
            )}
          </header>
          <p className="font-body text-sm text-light-on-surface-variant text-balance">
            {isUr ? item.descriptionUr : item.description}
          </p>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <select
              disabled={!item.available}
              aria-label={`${item.name} size`}
              value={selectedSizeIdx}
              onChange={(e) => setSelectedSizeIdx(Number(e.target.value))}
              className={`rounded border border-light-outline-variant px-2.5 py-1.5 font-label text-xs font-medium ${
                item.available
                  ? 'bg-light-surface-container-low text-light-on-surface'
                  : 'bg-light-surface-container text-light-on-surface-variant'
              }`}
            >
              {item.sizes.map((s, idx) => (
                <option key={s.label} value={idx}>
                  {s.label} · PKR {s.price.toLocaleString('en-US')}
                </option>
              ))}
            </select>

            <select
              disabled={!item.available}
              aria-label={`${item.name} customization`}
              value={selectedCustom}
              onChange={(e) => setSelectedCustom(e.target.value)}
              className={`rounded border border-light-outline-variant px-2.5 py-1.5 font-label text-xs font-medium ${
                item.available
                  ? 'bg-light-surface-container-low text-light-on-surface'
                  : 'bg-light-surface-container text-light-on-surface-variant'
              }`}
            >
              {item.customizations.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <footer className="px-4 pb-4 pt-2 flex items-center justify-between gap-2">
        <span
          className={`font-label text-sm font-semibold tabular-nums ${
            item.available ? 'text-light-primary' : 'text-light-on-surface-variant'
          }`}
        >
          PKR {currentPrice.toLocaleString('en-US')}
        </span>

        {item.available ? (
          <button
            type="button"
            onClick={handleAdd}
            className={`inline-flex items-center gap-1 px-4 py-2 rounded font-label text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              justAdded
                ? 'bg-success text-on-success'
                : 'bg-light-primary text-light-on-primary hover:bg-light-on-primary-container'
            }`}
          >
            <span>{justAdded ? 'Added' : 'Add to Order'}</span>
          </button>
        ) : (
          <button
            type="button"
            disabled
            className="inline-flex items-center gap-1 px-4 py-2 rounded bg-light-surface-container-high text-light-on-surface font-label text-sm font-semibold cursor-not-allowed whitespace-nowrap shrink-0"
          >
            <span>Sold Out</span>
          </button>
        )}
      </footer>
    </article>
  );
}

export function MenuOrderingPage() {
  const {
    menuItems,
    menuCategoryFilter,
    setMenuCategoryFilter,
    cart,
    updateCartQty,
    orderType,
    setOrderType,
    navigate,
    lang,
    tables,
    selectedTableId,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const isUr = lang === 'ur';

  const filteredItems = menuItems.filter((item) => {
    const matchesCat = menuCategoryFilter === 'all' || item.category === menuCategoryFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const itemCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const tax = Math.round(subtotal * 0.16);
  const total = subtotal + tax;

  const selectedTable = tables.find((t) => t.id === selectedTableId);
  const orderSubtitle =
    orderType === 'dinein'
      ? `${selectedTable?.name || 'Table 04'} · Dine-in`
      : orderType === 'takeaway'
        ? 'Counter Pickup · Takeaway'
        : 'Gulberg III · Delivery';

  return (
    <CustomerShell activeNav="menu">
      <main id="menu" className="flex-1 max-w-7xl w-full mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Search, Category Filters & Product Grid */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h1 className="font-headline text-2xl md:text-3xl font-semibold text-light-on-surface">
                  Order from the Menu
                </h1>
                <p className="font-body text-sm text-light-on-surface-variant text-balance">
                  Customize size, milk, and sweetness. All prices in PKR.
                </p>
              </div>

              <div className="relative w-full sm:w-64">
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
                  placeholder="Search drinks or soup..."
                  aria-label="Search menu items"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </div>
            </div>

            {/* Category Tabs */}
            <div
              role="tablist"
              aria-label="Menu categories"
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant self-start"
            >
              {(
                [
                  { id: 'all', label: `All (${menuItems.length})` },
                  { id: 'hot', label: 'Hot Coffee' },
                  { id: 'cold', label: 'Cold Coffee' },
                  { id: 'tea', label: 'Tea' },
                  { id: 'soup', label: 'Soup' },
                ] as { id: MenuCategory | 'all'; label: string }[]
              ).map((tab) => {
                const active = menuCategoryFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setMenuCategoryFilter(tab.id)}
                    className={`px-4 py-1.5 rounded-full font-label text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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

            {/* Product Cards Grid */}
            {filteredItems.length === 0 ? (
              <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-12 text-center flex flex-col items-center gap-3">
                <p className="font-body text-sm text-light-on-surface-variant">
                  No menu items matched "{searchQuery}".
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setMenuCategoryFilter('all');
                  }}
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-sm font-semibold"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-stretch">
                {filteredItems.map((item) => (
                  <MenuCard key={item.id} item={item} isUr={isUr} />
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Sticky Order Summary / Cart */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col gap-6">
            <header className="flex items-center justify-between border-b border-light-outline-variant pb-4">
              <div>
                <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                  Your Order
                </h2>
                <p className="font-body text-sm text-light-on-surface-variant">
                  {orderSubtitle}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-light-surface-container text-light-primary font-label text-xs font-medium tabular-nums">
                {itemCount} {itemCount === 1 ? 'item' : 'items'}
              </span>
            </header>

            {/* Order Type Switcher */}
            <div className="grid grid-cols-3 gap-1 p-1 rounded bg-light-surface-container">
              {(
                [
                  { id: 'dinein', label: 'Dine-in' },
                  { id: 'takeaway', label: 'Takeaway' },
                  { id: 'delivery', label: 'Delivery' },
                ] as { id: OrderType; label: string }[]
              ).map((mode) => {
                const active = orderType === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setOrderType(mode.id)}
                    className={`py-1.5 rounded font-label text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {mode.label}
                  </button>
                );
              })}
            </div>

            {/* Cart Items */}
            {cart.length === 0 ? (
              <p className="font-body text-sm text-light-on-surface-variant py-6 text-center border-b border-light-outline-variant">
                Your order bag is empty. Add items from the menu to begin.
              </p>
            ) : (
              <ul className="flex flex-col gap-4 border-b border-light-outline-variant pb-4">
                {cart.map((item) => (
                  <li key={item.id} className="flex items-start justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="font-label text-sm font-semibold text-light-on-surface">
                        {item.name}
                      </span>
                      <span className="font-body text-sm text-light-on-surface-variant">
                        {item.sizeLabel} · {item.customization}
                      </span>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="font-label text-sm font-semibold text-light-on-surface tabular-nums">
                        PKR {(item.unitPrice * item.quantity).toLocaleString('en-US')}
                      </span>
                      <div className="inline-flex items-center gap-2 border border-light-outline-variant rounded px-2 py-0.5">
                        <button
                          type="button"
                          aria-label={`Decrease ${item.name} quantity`}
                          onClick={() => updateCartQty(item.id, -1)}
                          className="font-label text-xs text-light-on-surface-variant hover:text-light-primary"
                        >
                          -
                        </button>
                        <span className="font-label text-xs tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Increase ${item.name} quantity`}
                          onClick={() => updateCartQty(item.id, 1)}
                          className="font-label text-xs text-light-on-surface-variant hover:text-light-primary"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {/* Totals Breakdown */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="font-body text-sm text-light-on-surface-variant">Subtotal</span>
                <span className="font-body text-sm text-light-on-surface tabular-nums">
                  PKR {subtotal.toLocaleString('en-US')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body text-sm text-light-on-surface-variant">GST (16%)</span>
                <span className="font-body text-sm text-light-on-surface tabular-nums">
                  PKR {tax.toLocaleString('en-US')}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
                <span className="font-title text-lg font-semibold text-light-on-surface">
                  Total
                </span>
                <span className="font-title text-lg font-semibold text-light-primary tabular-nums">
                  PKR {total.toLocaleString('en-US')}
                </span>
              </div>
            </div>

            {/* Checkout CTA */}
            <button
              type="button"
              disabled={cart.length === 0}
              onClick={() => navigate('checkout')}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary font-label text-sm font-semibold transition-colors hover:bg-light-on-primary-container disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              <span>Proceed to Checkout</span>
            </button>
          </aside>
        </div>
      </main>
    </CustomerShell>
  );
}
