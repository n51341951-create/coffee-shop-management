import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Order, OrderType, PaymentMethod } from '../types';

export function CheckoutPage() {
  const {
    navigate,
    cart,
    orderType,
    setOrderType,
    tables,
    selectedTableId,
    setSelectedTableId,
    userProfile,
    placeOrder,
    firebaseUser,
  } = useStore();

  const [pickupWindow, setPickupWindow] = useState('Ready in 15 minutes (ASAP)');
  const [deliveryAddress, setDeliveryAddress] = useState(userProfile.defaultAddress);
  const [customerName, setCustomerName] = useState(userProfile.displayName);
  const [customerPhone, setCustomerPhone] = useState(userProfile.phone);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('jazzcash');
  const [walletNumber, setWalletNumber] = useState('0321 4892210');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [redeemLoyalty, setRedeemLoyalty] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const availableTables = tables.filter((t) => t.status === 'available');
  const tableOptions = availableTables.length > 0 ? availableTables : tables.slice(0, 3);

  const subtotal = cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const discount = redeemLoyalty && userProfile.loyaltyPoints >= 150 ? 150 : 0;
  const net = Math.max(0, subtotal - discount);
  const tax = Math.round(net * 0.16);
  const total = net + tax;
  const totalCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  const handlePlaceOrder = async () => {
    if (cart.length === 0 || submitting) return;
    setSubmitting(true);
    try {
      const selectedTable = tables.find((t) => t.id === selectedTableId) || tableOptions[0];
      const fulfillmentDetail =
        orderType === 'dinein'
          ? selectedTable?.name || 'Table 04'
          : orderType === 'takeaway'
            ? pickupWindow
            : deliveryAddress;

      const created = await placeOrder({
        orderType,
        fulfillmentDetail,
        customerName,
        customerPhone,
        customerEmail: userProfile.email,
        paymentMethod,
        redeemLoyalty,
      });
      setConfirmedOrder(created);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  const paymentDisplayLabel = (m: PaymentMethod) =>
    m === 'jazzcash'
      ? 'JazzCash'
      : m === 'easypaisa'
        ? 'Easypaisa'
        : m === 'card'
          ? 'Card'
          : 'Cash';

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Contextual Task-Flow Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('menu')}
            className="inline-flex items-center gap-1 font-label text-sm font-semibold text-light-on-surface-variant hover:text-light-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Menu</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-light-primary text-light-on-primary">
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                coffee
              </span>
            </span>
            <span className="font-headline text-lg font-semibold text-light-on-surface">
              EMAN Checkout
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 font-label text-xs font-medium text-success">
            <span className="material-symbols-outlined text-sm" aria-hidden="true">
              lock
            </span>
            <span>Encrypted</span>
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-12">
        {/* Order Confirmed State */}
        {confirmedOrder && (
          <section
            role="status"
            className="bg-light-surface-container-lowest rounded-lg border border-success p-8 mb-8 flex flex-col gap-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-success text-on-success shrink-0">
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    check
                  </span>
                </span>
                <div>
                  <h1 className="font-headline text-2xl font-semibold text-light-on-surface">
                    Order {confirmedOrder.orderNumber} Confirmed
                  </h1>
                  <p className="font-body text-sm text-light-on-surface-variant">
                    Preparing now · Estimated ready time: 12 minutes
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('reviews')}
                  className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-xs font-semibold hover:bg-light-surface-container"
                >
                  Leave Review
                </button>
                <button
                  type="button"
                  onClick={() => navigate('menu')}
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-xs font-semibold hover:bg-light-on-primary-container"
                >
                  New Order
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-light-outline-variant">
              <div>
                <span className="font-label text-xs font-medium text-light-on-surface-variant">
                  Order Type
                </span>
                <p className="font-label text-sm font-semibold text-light-on-surface">
                  {confirmedOrder.orderType === 'dinein'
                    ? `Dine-in · ${confirmedOrder.fulfillmentDetail}`
                    : confirmedOrder.orderType === 'takeaway'
                      ? `Takeaway · ${confirmedOrder.fulfillmentDetail}`
                      : `Delivery · ${confirmedOrder.fulfillmentDetail}`}
                </p>
              </div>
              <div>
                <span className="font-label text-xs font-medium text-light-on-surface-variant">
                  Payment
                </span>
                <p className="font-label text-sm font-semibold text-light-on-surface">
                  {paymentDisplayLabel(confirmedOrder.paymentMethod)} ·{' '}
                  {confirmedOrder.paymentStatus === 'paid' ? 'Paid' : 'Pay at Counter'}
                </p>
              </div>
              <div>
                <span className="font-label text-xs font-medium text-light-on-surface-variant">
                  Receipt
                </span>
                <p className="font-label text-sm font-semibold text-light-primary">
                  Sent to {confirmedOrder.customerEmail}
                </p>
              </div>
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Customer, Fulfillment & Payment */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* 1. Order Type & Fulfillment */}
            <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col gap-4">
              <h1 className="font-headline text-xl font-semibold text-light-on-surface">
                1. Order Fulfillment
              </h1>

              <div className="grid grid-cols-3 gap-2">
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
                      className={`py-2.5 px-3 rounded border font-label text-sm font-semibold transition-colors ${
                        active
                          ? 'border-light-primary bg-light-primary text-light-on-primary'
                          : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container'
                      }`}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>

              {orderType === 'dinein' && (
                <div className="flex flex-col gap-1 pt-1">
                  <label
                    htmlFor="table-select"
                    className="font-label text-sm font-semibold text-light-on-surface"
                  >
                    Select Table
                  </label>
                  <select
                    id="table-select"
                    value={selectedTableId}
                    onChange={(e) => setSelectedTableId(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-sm text-light-on-surface focus:border-light-primary focus:ring-light-primary"
                  >
                    {tableOptions.map((tbl) => (
                      <option key={tbl.id} value={tbl.id}>
                        {tbl.name} — {tbl.location} ({tbl.status === 'available' ? 'Available' : tbl.status})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {orderType === 'takeaway' && (
                <div className="flex flex-col gap-1 pt-1">
                  <label
                    htmlFor="pickup-select"
                    className="font-label text-sm font-semibold text-light-on-surface"
                  >
                    Pickup Window
                  </label>
                  <select
                    id="pickup-select"
                    value={pickupWindow}
                    onChange={(e) => setPickupWindow(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-sm text-light-on-surface focus:border-light-primary focus:ring-light-primary"
                  >
                    <option>Ready in 15 minutes (ASAP)</option>
                    <option>In 30 minutes</option>
                    <option>In 45 minutes</option>
                  </select>
                </div>
              )}

              {orderType === 'delivery' && (
                <div className="flex flex-col gap-1 pt-1">
                  <label
                    htmlFor="delivery-address"
                    className="font-label text-sm font-semibold text-light-on-surface"
                  >
                    Delivery Address (Lahore)
                  </label>
                  <input
                    id="delivery-address"
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-sm text-light-on-surface focus:border-light-primary focus:ring-light-primary"
                  />
                </div>
              )}
            </section>

            {/* 2. Customer Information */}
            <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                  2. Customer Details
                </h2>
                <span className="font-label text-xs font-medium text-success">
                  {firebaseUser
                    ? `Signed in as ${userProfile.displayName.split(' ')[0]}`
                    : `Guest · ${userProfile.displayName.split(' ')[0]}`}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="cust-name"
                    className="font-label text-sm font-semibold text-light-on-surface"
                  >
                    Full Name
                  </label>
                  <input
                    id="cust-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-sm text-light-on-surface focus:border-light-primary focus:ring-light-primary"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="cust-phone"
                    className="font-label text-sm font-semibold text-light-on-surface"
                  >
                    Mobile Number
                  </label>
                  <input
                    id="cust-phone"
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-sm text-light-on-surface tabular-nums focus:border-light-primary focus:ring-light-primary"
                  />
                </div>
              </div>
            </section>

            {/* 3. Payment Method */}
            <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col gap-4">
              <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                3. Payment Method
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { id: 'jazzcash', label: 'JazzCash' },
                    { id: 'easypaisa', label: 'Easypaisa' },
                    { id: 'card', label: 'Card' },
                    { id: 'cash', label: 'Cash' },
                  ] as { id: PaymentMethod; label: string }[]
                ).map((m) => {
                  const active = paymentMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id)}
                      className={`py-2.5 px-3 rounded border font-label text-xs font-medium transition-colors ${
                        active
                          ? 'border-light-primary bg-light-primary text-light-on-primary'
                          : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container'
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>

              {(paymentMethod === 'jazzcash' || paymentMethod === 'easypaisa') && (
                <div className="flex flex-col gap-1 pt-1">
                  <label
                    htmlFor="wallet-number"
                    className="font-label text-sm font-semibold text-light-on-surface"
                  >
                    Mobile Wallet Number
                  </label>
                  <input
                    id="wallet-number"
                    type="tel"
                    value={walletNumber}
                    onChange={(e) => setWalletNumber(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-sm text-light-on-surface tabular-nums focus:border-light-primary focus:ring-light-primary"
                  />
                  <p className="font-body text-sm text-light-on-surface-variant">
                    You will receive an MPIN prompt on your phone to authorize payment.
                  </p>
                </div>
              )}

              {paymentMethod === 'card' && (
                <div className="flex flex-col gap-4 pt-1">
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="card-num"
                      className="font-label text-sm font-semibold text-light-on-surface"
                    >
                      Card Number
                    </label>
                    <input
                      id="card-num"
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4242 •••• •••• 4821"
                      className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-sm text-light-on-surface tabular-nums focus:border-light-primary focus:ring-light-primary"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="card-exp"
                        className="font-label text-sm font-semibold text-light-on-surface"
                      >
                        Expiry
                      </label>
                      <input
                        id="card-exp"
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="08/28"
                        className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-sm text-light-on-surface tabular-nums focus:border-light-primary focus:ring-light-primary"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="card-cvc"
                        className="font-label text-sm font-semibold text-light-on-surface"
                      >
                        CVC
                      </label>
                      <input
                        id="card-cvc"
                        type="text"
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                        placeholder="•••"
                        className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-sm text-light-on-surface tabular-nums focus:border-light-primary focus:ring-light-primary"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'cash' && (
                <div className="pt-1">
                  <p className="font-body text-sm text-light-on-surface-variant">
                    Pay in PKR at the counter or upon table service. Digital receipt will still be
                    generated.
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Order Summary */}
          <aside className="lg:col-span-5 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col gap-6">
            <header className="border-b border-light-outline-variant pb-4">
              <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                Order Summary
              </h2>
              <p className="font-body text-sm text-light-on-surface-variant">
                {totalCount} {totalCount === 1 ? 'item' : 'items'} · EMAN Gulberg III
              </p>
            </header>

            {cart.length === 0 ? (
              <div className="py-4 text-center border-b border-light-outline-variant">
                <p className="font-body text-sm text-light-on-surface-variant mb-3">
                  {confirmedOrder
                    ? 'Your order has been sent to the barista desk.'
                    : 'Your bag is currently empty.'}
                </p>
                <button
                  type="button"
                  onClick={() => navigate('menu')}
                  className="font-label text-sm font-semibold text-light-primary hover:underline"
                >
                  Return to Menu
                </button>
              </div>
            ) : (
              <ul className="flex flex-col gap-4 border-b border-light-outline-variant pb-4">
                {cart.map((item) => (
                  <li key={item.id} className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-label text-sm font-semibold text-light-on-surface">
                        {item.quantity}× {item.name}
                      </p>
                      <p className="font-body text-sm text-light-on-surface-variant">
                        {item.sizeLabel} · {item.customization}
                      </p>
                    </div>
                    <span className="font-label text-sm font-semibold text-light-on-surface tabular-nums">
                      PKR {(item.unitPrice * item.quantity).toLocaleString('en-US')}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {/* Loyalty & Promo */}
            <div className="flex items-center justify-between gap-2 p-4 rounded bg-light-surface-container-low border border-light-outline-variant">
              <div>
                <p className="font-label text-sm font-semibold text-light-on-surface">
                  Redeem 150 Loyalty Points
                </p>
                <p className="font-body text-sm text-light-on-surface-variant tabular-nums">
                  Save PKR 150 ({userProfile.loyaltyPoints} pts available)
                </p>
              </div>
              <input
                id="loyalty-toggle"
                type="checkbox"
                disabled={userProfile.loyaltyPoints < 150 || cart.length === 0}
                checked={redeemLoyalty}
                onChange={(e) => setRedeemLoyalty(e.target.checked)}
                aria-label="Redeem 150 Loyalty Points"
                className="h-5 w-5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
              />
            </div>

            {/* Totals */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="font-body text-sm text-light-on-surface-variant">Subtotal</span>
                <span className="font-body text-sm text-light-on-surface tabular-nums">
                  PKR {subtotal.toLocaleString('en-US')}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex items-center justify-between">
                  <span className="font-body text-sm text-success">Loyalty Discount</span>
                  <span className="font-body text-sm text-success tabular-nums">
                    -PKR {discount.toLocaleString('en-US')}
                  </span>
                </div>
              )}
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

            <button
              type="button"
              disabled={cart.length === 0 || submitting}
              onClick={handlePlaceOrder}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary font-label text-sm font-semibold transition-colors hover:bg-light-on-primary-container disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              <span>
                {submitting
                  ? 'Placing Order...'
                  : `Place Order · PKR ${total.toLocaleString('en-US')}`}
              </span>
            </button>
          </aside>
        </div>
      </main>

      {/* Footer */}
      <footer
        id="contact"
        className="bg-light-surface-container-lowest border-t border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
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
          </div>
        </div>
      </footer>
    </div>
  );
}
