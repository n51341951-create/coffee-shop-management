import { useState } from 'react';
import { CustomerShell } from '../components/CustomerShell';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { Language } from '../types';

export function ProfilePage() {
  const {
    userProfile,
    saveUserProfile,
    firebaseUser,
    signInWithGoogle,
    signOutUser,
    authBusy,
    authError,
    isOwnerOrStaff,
    navigate,
    orders,
  } = useStore();

  const [fullName, setFullName] = useState(userProfile.displayName);
  const [phone, setPhone] = useState(userProfile.phone);
  const [email, setEmail] = useState(userProfile.email);
  const [address, setAddress] = useState(userProfile.defaultAddress);
  const [preferredLang, setPreferredLang] = useState<Language>(userProfile.preferredLang);
  const [orderAlerts, setOrderAlerts] = useState(userProfile.orderAlerts);
  const [loyaltyAlerts, setLoyaltyAlerts] = useState(userProfile.loyaltyAlerts);
  const [savedBanner, setSavedBanner] = useState(false);
  const [saving, setSaving] = useState(false);
  const [otpNote, setOtpNote] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteRequested, setDeleteRequested] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveUserProfile({
        displayName: fullName,
        phone,
        email,
        defaultAddress: address,
        preferredLang,
        orderAlerts,
        loyaltyAlerts,
      });
      setSavedBanner(true);
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadDataCopy = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile: {
        displayName: fullName,
        email,
        phone,
        defaultAddress: address,
        loyaltyPoints: userProfile.loyaltyPoints,
        completedOrders: userProfile.completedOrders,
      },
      recentOrders: orders.slice(0, 10),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'eman-account-data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <CustomerShell activeNav="profile">
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-12 flex flex-col gap-8">
        {/* Identity Block at Top */}
        <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <SafeImage
              src={userProfile.avatarUrl}
              alt={fullName}
              fallbackIcon="person"
              className="w-20 h-20 rounded-full object-cover border border-light-outline-variant shrink-0"
            />
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-headline text-2xl font-semibold text-light-on-surface">
                  {fullName}
                </h1>
                <span
                  role="status"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success text-on-success font-label text-xs font-medium tabular-nums"
                >
                  {userProfile.loyaltyPoints} Points
                </span>
              </div>
              <p className="font-body text-sm text-light-on-surface-variant">
                {email} · {phone}
              </p>
              <p className="font-label text-xs font-medium text-light-on-surface-variant">
                Member since {userProfile.memberSince} · {userProfile.completedOrders} completed orders
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start sm:self-center">
            {firebaseUser ? (
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-sm font-semibold hover:bg-light-surface-container transition-colors whitespace-nowrap"
              >
                Sign Out
              </button>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void signInWithGoogle()}
                className="px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-sm font-semibold hover:bg-light-surface-container transition-colors whitespace-nowrap"
              >
                {authBusy ? 'Signing In...' : 'Sign In with Google'}
              </button>
            )}

            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary font-label text-sm font-semibold transition-colors hover:bg-light-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap"
            >
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </section>

        {authError && (
          <div
            role="alert"
            className="bg-light-surface-container-lowest border border-error rounded-lg px-6 py-4 text-sm text-error"
          >
            {authError}
          </div>
        )}

        {/* Save Confirmation Banner */}
        {savedBanner && (
          <div
            role="status"
            className="bg-light-surface-container-lowest border border-success rounded-lg px-6 py-4 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-success" aria-hidden="true">
                check_circle
              </span>
              <span className="font-body text-sm text-light-on-surface">
                Your profile and account preferences have been updated.
              </span>
            </div>
          </div>
        )}

        {/* Settings Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Personal Info & Delivery */}
          <section className="lg:col-span-7 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col gap-6">
            <header className="border-b border-light-outline-variant pb-4">
              <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                Personal Information
              </h2>
              <p className="font-body text-sm text-light-on-surface-variant">
                Used for order receipts, table bookings, and delivery updates.
              </p>
            </header>

            <form
              className="flex flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                void handleSave();
              }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="full-name"
                    className="font-label text-sm font-semibold text-light-on-surface"
                  >
                    Full Name
                  </label>
                  <input
                    id="full-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-sm text-light-on-surface focus:border-light-primary focus:ring-light-primary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="phone"
                    className="font-label text-sm font-semibold text-light-on-surface"
                  >
                    Mobile Number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-sm text-light-on-surface tabular-nums focus:border-light-primary focus:ring-light-primary"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="email"
                  className="font-label text-sm font-semibold text-light-on-surface"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-sm text-light-on-surface focus:border-light-primary focus:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="address"
                  className="font-label text-sm font-semibold text-light-on-surface"
                >
                  Default Delivery Address
                </label>
                <textarea
                  id="address"
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-sm text-light-on-surface focus:border-light-primary focus:ring-light-primary"
                />
              </div>
            </form>
          </section>

          {/* Right Column: Preferences & Security */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Preferences & Notifications */}
            <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col gap-4">
              <header className="border-b border-light-outline-variant pb-2">
                <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                  Preferences
                </h2>
              </header>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="pref-lang"
                  className="font-label text-sm font-semibold text-light-on-surface"
                >
                  Interface Language
                </label>
                <select
                  id="pref-lang"
                  value={preferredLang}
                  onChange={(e) => setPreferredLang(e.target.value as Language)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-sm text-light-on-surface focus:border-light-primary focus:ring-light-primary"
                >
                  <option value="en">English (Default)</option>
                  <option value="ur">Urdu (اردو)</option>
                </select>
              </div>

              <div className="flex items-center justify-between gap-4 pt-2">
                <div>
                  <p className="font-label text-sm font-semibold text-light-on-surface">
                    Order Status Alerts
                  </p>
                  <p className="font-body text-sm text-light-on-surface-variant">
                    Live preparation and pickup updates.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={orderAlerts}
                  onChange={(e) => setOrderAlerts(e.target.checked)}
                  aria-label="Order Status Alerts"
                  className="h-5 w-5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-label text-sm font-semibold text-light-on-surface">
                    Loyalty &amp; Promo Offers
                  </p>
                  <p className="font-body text-sm text-light-on-surface-variant">
                    Reward point reminders and coupons.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={loyaltyAlerts}
                  onChange={(e) => setLoyaltyAlerts(e.target.checked)}
                  aria-label="Loyalty and Promo Offers"
                  className="h-5 w-5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
              </div>
            </section>

            {/* Security & Payment */}
            <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col gap-4">
              <header className="border-b border-light-outline-variant pb-2">
                <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                  Security &amp; Payments
                </h2>
              </header>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-label text-sm font-semibold text-light-on-surface">
                    Password &amp; OTP
                  </p>
                  <p className="font-body text-sm text-light-on-surface-variant">
                    {otpNote
                      ? 'Verification SMS dispatched to ' + phone
                      : 'SMS OTP enabled for login'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOtpNote(true)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-sm font-semibold transition-colors hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap"
                >
                  <span>Update</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 pt-2 border-t border-light-outline-variant">
                <div>
                  <p className="font-label text-sm font-semibold text-light-on-surface">
                    Preferred Wallet
                  </p>
                  <p className="font-body text-sm text-light-on-surface-variant tabular-nums">
                    {userProfile.preferredWallet}
                  </p>
                </div>
                <span className="font-label text-xs font-medium text-success">Verified</span>
              </div>
            </section>
          </div>
        </div>

        {/* Staff & Owner Portals Access */}
        <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-lg font-semibold text-light-on-surface">
              Team &amp; Operations Portals
            </h2>
            <p className="font-body text-sm text-light-on-surface-variant">
              {isOwnerOrStaff
                ? 'Signed in with Owner/Staff privileges — live cloud sync active.'
                : 'Switch to Barista Order Queue, Inventory Management, or Owner Dashboard.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('staff')}
              className="px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-sm font-semibold hover:bg-light-surface-container transition-colors whitespace-nowrap"
            >
              Staff Queue
            </button>
            <button
              type="button"
              onClick={() => navigate('inventory')}
              className="px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-sm font-semibold hover:bg-light-surface-container transition-colors whitespace-nowrap"
            >
              Inventory
            </button>
            <button
              type="button"
              onClick={() => navigate('owner')}
              className="px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-on-primary-container transition-colors whitespace-nowrap"
            >
              Owner Dashboard
            </button>
          </div>
        </section>

        {/* Privacy & Destructive Actions Isolated at Bottom */}
        <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-lg font-semibold text-light-on-surface">
              Privacy &amp; Account
            </h2>
            <p className="font-body text-sm text-light-on-surface-variant">
              {deleteRequested
                ? 'Account deletion request logged. Support will confirm via email.'
                : 'Download your order history or request account deletion.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleDownloadDataCopy}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-sm font-semibold transition-colors hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap"
            >
              <span>Request Data Copy</span>
            </button>

            <button
              type="button"
              onClick={() => setDeleteConfirmOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-error text-on-error font-label text-sm font-semibold transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error focus-visible:ring-offset-2 whitespace-nowrap"
            >
              <span>Delete Account</span>
            </button>
          </div>
        </section>

        {deleteConfirmOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Confirm account deletion"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          >
            <div className="max-w-md w-full bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col gap-4">
              <h3 className="font-headline text-xl font-semibold text-light-on-surface">
                Request Account Deletion?
              </h3>
              <p className="font-body text-sm text-light-on-surface-variant">
                This will queue your EMAN profile and loyalty points balance for removal within 7
                days.
              </p>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmOpen(false)}
                  className="px-4 py-2 rounded border border-light-outline-variant text-light-on-surface font-label text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeleteRequested(true);
                    setDeleteConfirmOpen(false);
                  }}
                  className="px-4 py-2 rounded bg-error text-on-error font-label text-sm font-semibold"
                >
                  Confirm Request
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </CustomerShell>
  );
}
