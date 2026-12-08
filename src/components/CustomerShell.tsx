import React from 'react';
import { useStore } from '../context/StoreContext';
import { UR_COPY } from '../data/seedData';
import { ScreenId } from '../types';

interface CustomerShellProps {
  activeNav: 'home' | 'menu' | 'reviews' | 'profile';
  children: React.ReactNode;
}

export function CustomerShell({ activeNav, children }: CustomerShellProps) {
  const {
    navigate,
    lang,
    toggleLang,
    cart,
    updateCartQty,
    cartDrawerOpen,
    setCartDrawerOpen,
    trackModalOpen,
    setTrackModalOpen,
    orders,
    firebaseUser,
    userProfile,
  } = useStore();

  const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const tax = Math.round(subtotal * 0.16);
  const total = subtotal + tax;

  const isUr = lang === 'ur';

  const scrollToVisit = () => {
    const el = document.getElementById('contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('home');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Top Navigation Shell */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-6">
          {/* Brand Mark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded shrink-0"
          >
            <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-light-primary text-light-on-primary shrink-0">
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                coffee
              </span>
            </span>
            <div className="flex flex-col">
              <span className="font-headline text-lg font-semibold text-light-on-surface tracking-tight whitespace-nowrap">
                EMAN
              </span>
              <span
                className={`font-label text-xs text-light-on-surface-variant whitespace-nowrap ${isUr ? 'font-urdu' : ''}`}
              >
                {isUr ? UR_COPY.brandSubtitle : 'Coffee & Kitchen'}
              </span>
            </div>
          </button>

          {/* Primary Nav */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-8">
            <button
              type="button"
              onClick={() => navigate('home')}
              className={`font-label text-sm font-semibold py-1 whitespace-nowrap shrink-0 transition-colors ${
                activeNav === 'home'
                  ? 'text-light-primary border-b-2 border-light-primary'
                  : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              {isUr ? UR_COPY.navHome : 'Home'}
            </button>
            <button
              type="button"
              onClick={() => navigate('menu')}
              className={`font-label text-sm font-semibold py-1 whitespace-nowrap shrink-0 transition-colors ${
                activeNav === 'menu'
                  ? 'text-light-primary border-b-2 border-light-primary'
                  : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              {isUr ? UR_COPY.navMenu : 'Menu'}
            </button>
            <button
              type="button"
              onClick={() => navigate('reviews')}
              className={`font-label text-sm font-semibold py-1 whitespace-nowrap shrink-0 transition-colors ${
                activeNav === 'reviews'
                  ? 'text-light-primary border-b-2 border-light-primary'
                  : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              {isUr ? UR_COPY.navReviews : 'Reviews'}
            </button>
            <button
              type="button"
              onClick={scrollToVisit}
              className="font-label text-sm font-semibold py-1 whitespace-nowrap shrink-0 text-light-on-surface-variant hover:text-light-primary transition-colors"
            >
              {isUr ? UR_COPY.navVisit : 'Visit Us'}
            </button>
          </nav>

          {/* Global Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              aria-label="Switch language between English and Urdu"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container text-light-on-surface border border-light-outline-variant font-label text-xs font-medium hover:bg-light-secondary-container transition-colors whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-sm" aria-hidden="true">
                translate
              </span>
              <span>{lang === 'en' ? 'EN / اردو' : 'اردو / EN'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label="Open shopping cart"
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container text-light-on-surface border border-light-outline-variant transition-colors hover:bg-light-secondary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary shrink-0"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                shopping_bag
              </span>
              <span className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-xs font-medium tabular-nums">
                {totalItems}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('profile')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-sm font-semibold transition-colors hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap shrink-0"
            >
              <span>
                {firebaseUser
                  ? userProfile.displayName.split(' ')[0]
                  : isUr
                    ? UR_COPY.signIn
                    : 'Sign In'}
              </span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col">{children}</div>

      {/* Footer & Contact Information */}
      <footer
        id="contact"
        className="bg-light-surface-container-lowest border-t border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="flex flex-col gap-2">
              <span className="font-headline text-lg font-semibold text-light-on-surface">
                EMAN Coffee Shop
              </span>
              <p className="font-body text-sm text-light-on-surface-variant max-w-prose">
                Gulberg III, Main Boulevard, Lahore · Open daily 8:00 AM – 11:30 PM
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label text-sm font-semibold text-light-on-surface">
                Accepted Payments
              </span>
              <p className="font-body text-sm text-light-on-surface-variant">
                Cash · Visa &amp; Mastercard · JazzCash · Easypaisa
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label text-sm font-semibold text-light-on-surface">
                Contact &amp; Support
              </span>
              <p className="font-body text-sm text-light-on-surface-variant tabular-nums">
                +92 300 412 8890 · hello@emancoffee.pk
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label text-sm font-semibold text-light-on-surface">
                Operations Portals
              </span>
              <div className="flex flex-wrap items-center gap-4 text-sm font-label">
                {(
                  [
                    { id: 'staff', label: 'Staff Queue' },
                    { id: 'owner', label: 'Owner Dashboard' },
                    { id: 'inventory', label: 'Inventory' },
                  ] as { id: ScreenId; label: string }[]
                ).map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => navigate(link.id)}
                    className="text-light-primary hover:underline whitespace-nowrap"
                  >
                    {link.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Slide-Over Cart Drawer */}
      {cartDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart drawer"
        >
          <div className="w-full max-w-md bg-light-surface-container-lowest h-full flex flex-col justify-between border-l border-light-outline-variant p-6 overflow-y-auto">
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between border-b border-light-outline-variant pb-4">
                <div>
                  <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                    Your Order
                  </h2>
                  <p className="font-body text-sm text-light-on-surface-variant tabular-nums">
                    {totalItems} {totalItems === 1 ? 'item' : 'items'} in bag
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCartDrawerOpen(false)}
                  aria-label="Close cart"
                  className="w-9 h-9 rounded-full bg-light-surface-container text-light-on-surface flex items-center justify-center hover:bg-light-secondary-container transition-colors"
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="py-12 text-center flex flex-col items-center gap-3">
                  <span
                    className="material-symbols-outlined text-4xl text-light-outline"
                    aria-hidden="true"
                  >
                    shopping_bag
                  </span>
                  <p className="font-body text-sm text-light-on-surface-variant">
                    Your bag is empty. Browse our espresso, chai, or warm soups.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('menu')}
                    className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-on-primary-container transition-colors"
                  >
                    Browse Menu
                  </button>
                </div>
              ) : (
                <ul className="flex flex-col gap-4">
                  {cart.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start justify-between gap-3 pb-4 border-b border-light-outline-variant"
                    >
                      <div className="flex flex-col">
                        <span className="font-label text-sm font-semibold text-light-on-surface">
                          {item.name}
                        </span>
                        <span className="font-body text-sm text-light-on-surface-variant">
                          {item.sizeLabel} · {item.customization}
                        </span>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <span className="font-label text-sm font-semibold text-light-on-surface tabular-nums">
                          PKR {(item.unitPrice * item.quantity).toLocaleString('en-US')}
                        </span>
                        <div className="inline-flex items-center gap-2 border border-light-outline-variant rounded px-2 py-0.5">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.name}`}
                            onClick={() => updateCartQty(item.id, -1)}
                            className="font-label text-xs text-light-on-surface-variant hover:text-light-primary px-1"
                          >
                            -
                          </button>
                          <span className="font-label text-xs tabular-nums">{item.quantity}</span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.name}`}
                            onClick={() => updateCartQty(item.id, 1)}
                            className="font-label text-xs text-light-on-surface-variant hover:text-light-primary px-1"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {cart.length > 0 && (
              <div className="pt-4 border-t border-light-outline-variant flex flex-col gap-4">
                <div className="flex flex-col gap-1.5 text-sm">
                  <div className="flex justify-between text-light-on-surface-variant">
                    <span>Subtotal</span>
                    <span className="tabular-nums text-light-on-surface">
                      PKR {subtotal.toLocaleString('en-US')}
                    </span>
                  </div>
                  <div className="flex justify-between text-light-on-surface-variant">
                    <span>GST (16%)</span>
                    <span className="tabular-nums text-light-on-surface">
                      PKR {tax.toLocaleString('en-US')}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-light-outline-variant font-title text-base font-semibold">
                    <span>Total</span>
                    <span className="tabular-nums text-light-primary">
                      PKR {total.toLocaleString('en-US')}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('menu')}
                    className="px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-sm font-semibold hover:bg-light-surface-container transition-colors"
                  >
                    Edit Menu
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('checkout')}
                    className="px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-on-primary-container transition-colors"
                  >
                    Checkout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Live Order Tracking Modal */}
      {trackModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Track order status"
        >
          <div className="max-w-lg w-full bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-4">
              <div>
                <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                  Live Order Tracking
                </h2>
                <p className="font-body text-sm text-light-on-surface-variant">
                  Recent orders at EMAN Gulberg III
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTrackModalOpen(false)}
                aria-label="Close order tracker"
                className="w-9 h-9 rounded-full bg-light-surface-container text-light-on-surface flex items-center justify-center hover:bg-light-secondary-container"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-3 max-h-80 overflow-y-auto">
              {orders.slice(0, 4).map((ord) => (
                <div
                  key={ord.id}
                  className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-title text-sm font-semibold text-light-on-surface tabular-nums">
                      {ord.orderNumber} · {ord.fulfillmentDetail}
                    </p>
                    <p className="font-body text-xs text-light-on-surface-variant">
                      {ord.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 px-2.5 py-1 rounded-full font-label text-xs font-medium capitalize ${
                      ord.status === 'ready'
                        ? 'bg-success text-on-success'
                        : ord.status === 'preparing'
                          ? 'bg-light-secondary text-light-on-secondary'
                          : ord.status === 'new'
                            ? 'bg-error text-on-error'
                            : 'bg-light-surface-container text-light-on-surface'
                    }`}
                  >
                    {ord.status}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => {
                  setTrackModalOpen(false);
                  navigate('reviews');
                }}
                className="font-label text-sm font-semibold text-light-primary hover:underline"
              >
                Leave Feedback on Order
              </button>
              <button
                type="button"
                onClick={() => {
                  setTrackModalOpen(false);
                  navigate('menu');
                }}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-on-primary-container"
              >
                Order Again
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
