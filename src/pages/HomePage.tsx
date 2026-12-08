import { useState } from 'react';
import { CustomerShell } from '../components/CustomerShell';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { HERO_IMAGE_URL, UR_COPY } from '../data/seedData';
import { MenuCategory } from '../types';

export function HomePage() {
  const {
    navigate,
    menuItems,
    reviews,
    addToCart,
    lang,
    setTrackModalOpen,
  } = useStore();

  const [favCategory, setFavCategory] = useState<MenuCategory | 'all'>('all');
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const isUr = lang === 'ur';

  const categories = [
    {
      id: 'hot' as MenuCategory,
      title: 'Hot Coffee',
      meta: '8 brews · From PKR 420',
      image: menuItems.find((m) => m.id === 'classic-cappuccino')?.imageUrl || '',
    },
    {
      id: 'cold' as MenuCategory,
      title: 'Cold Coffee',
      meta: '6 iced blends · From PKR 590',
      image: menuItems.find((m) => m.id === 'iced-caramel-latte')?.imageUrl || '',
    },
    {
      id: 'tea' as MenuCategory,
      title: 'Tea',
      meta: '5 loose-leaf · From PKR 360',
      image: menuItems.find((m) => m.id === 'kashmiri-pink-chai')?.imageUrl || '',
    },
    {
      id: 'soup' as MenuCategory,
      title: 'Soup',
      meta: '4 warm bowls · From PKR 750',
      image: menuItems.find((m) => m.id === 'tomato-basil-soup')?.imageUrl || '',
    },
  ];

  const featuredIds = [
    'classic-cappuccino',
    'iced-caramel-latte',
    'kashmiri-pink-chai',
    'tomato-basil-soup',
  ];
  const featuredItems = featuredIds
    .map((id) => menuItems.find((m) => m.id === id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m))
    .filter((m) => favCategory === 'all' || m.category === favCategory);

  const visibleReviews = reviews
    .filter((r) => r.status !== 'hidden')
    .slice(0, 3);

  const handleQuickAdd = (item: (typeof menuItems)[number]) => {
    addToCart(item);
    setRecentlyAddedId(item.id);
    window.setTimeout(() => {
      setRecentlyAddedId((cur) => (cur === item.id ? null : cur));
    }, 900);
  };

  return (
    <CustomerShell activeNav="home">
      <main id="top" className="flex-1">
        {/* Hero Welcome Section */}
        <section className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 flex flex-col gap-6">
              <div className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant">
                <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
                <span
                  className={`font-label text-xs font-medium text-light-on-surface-variant ${isUr ? 'font-urdu' : ''}`}
                >
                  {isUr ? UR_COPY.openNow : 'Open Now · Dine-in, Takeaway & Delivery'}
                </span>
              </div>

              <h1
                className={`font-display text-3xl md:text-5xl font-bold tracking-tight text-light-on-surface text-balance leading-tight ${
                  isUr ? 'font-urdu leading-relaxed' : ''
                }`}
              >
                {isUr
                  ? UR_COPY.heroTitle
                  : 'Crafted espresso, steeped chai & warm bowls.'}
              </h1>

              <p
                className={`font-body text-base text-light-on-surface-variant max-w-prose text-pretty leading-relaxed ${
                  isUr ? 'font-urdu' : ''
                }`}
              >
                {isUr
                  ? UR_COPY.heroSubtitle
                  : 'Order fresh from your table or online for quick pickup. Pay effortlessly with Cash, Card, JazzCash, or Easypaisa and earn EMAN rewards on every cup.'}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('menu')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary font-label text-sm font-semibold transition-colors hover:bg-light-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    restaurant_menu
                  </span>
                  <span>{isUr ? UR_COPY.exploreMenu : 'Explore Menu'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTrackModalOpen(true)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-sm font-semibold transition-colors hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap shrink-0"
                >
                  <span>{isUr ? UR_COPY.trackOrder : 'Track Order'}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest">
                <SafeImage
                  src={HERO_IMAGE_URL}
                  alt="EMAN Coffee Shop espresso bar with freshly poured latte art"
                  className="w-full h-80 md:h-[420px] object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Menu Categories */}
        <section className="max-w-7xl mx-auto px-6 pb-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-headline text-2xl md:text-3xl font-semibold text-light-on-surface">
                {isUr ? UR_COPY.browseCategory : 'Browse by Category'}
              </h2>
              <p className="font-body text-sm text-light-on-surface-variant">
                {isUr
                  ? UR_COPY.browseCategorySub
                  : 'Four signature sections prepared fresh to order.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate('menu', { menuCategory: cat.id })}
                className="group text-left bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-4 flex items-center gap-4 h-full transition-colors hover:border-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <SafeImage
                  src={cat.image}
                  alt={cat.title}
                  className="w-16 h-16 rounded object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-title text-lg font-semibold text-light-on-surface group-hover:text-light-primary transition-colors">
                    {cat.title}
                  </h3>
                  <p className="font-body text-sm text-light-on-surface-variant tabular-nums">
                    {cat.meta}
                  </p>
                </div>
                <span
                  className="material-symbols-outlined text-light-outline group-hover:text-light-primary transition-colors"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Featured Products */}
        <section id="menu" className="max-w-7xl mx-auto px-6 pb-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-headline text-2xl md:text-3xl font-semibold text-light-on-surface">
                {isUr ? UR_COPY.houseFavorites : 'House Favorites'}
              </h2>
              <p className="font-body text-sm text-light-on-surface-variant">
                {isUr
                  ? UR_COPY.houseFavoritesSub
                  : 'Most ordered across dine-in and online pickup.'}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter featured products"
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant self-start md:self-auto"
            >
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'hot', label: 'Hot Coffee' },
                  { id: 'cold', label: 'Cold Coffee' },
                  { id: 'tea', label: 'Tea' },
                  { id: 'soup', label: 'Soup' },
                ] as { id: MenuCategory | 'all'; label: string }[]
              ).map((tab) => {
                const active = favCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setFavCategory(tab.id)}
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
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {featuredItems.map((item) => {
              const sizeSummary =
                item.sizes.length > 1
                  ? item.sizes.map((s) => s.label).join(' · ')
                  : item.sizes[0]?.label || 'Single Bowl';
              const added = recentlyAddedId === item.id;
              return (
                <article
                  key={item.id}
                  className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant overflow-hidden flex flex-col justify-between h-full"
                >
                  <div>
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-4 flex flex-col gap-1">
                      <header className="flex flex-col gap-1">
                        <h3 className="font-title text-lg font-semibold text-light-on-surface">
                          {isUr ? item.nameUr : item.name}
                        </h3>
                        <span className="font-label text-xs font-medium text-success">
                          {sizeSummary}
                        </span>
                      </header>
                      <p className="font-body text-sm text-light-on-surface-variant text-balance">
                        {isUr ? item.descriptionUr : item.description}
                      </p>
                    </div>
                  </div>
                  <footer className="px-4 pb-4 pt-2 flex items-center justify-between gap-2">
                    <span className="font-label text-sm font-semibold text-light-primary tabular-nums">
                      PKR {item.basePrice.toLocaleString('en-US')}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(item)}
                      className={`inline-flex items-center gap-1 px-3.5 py-2 rounded font-label text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        added
                          ? 'bg-success text-on-success'
                          : 'bg-light-primary text-light-on-primary hover:bg-light-on-primary-container'
                      }`}
                    >
                      <span>{added ? 'Added' : 'Add'}</span>
                    </button>
                  </footer>
                </article>
              );
            })}
          </div>
        </section>

        {/* Customer Reviews */}
        <section id="reviews" className="max-w-7xl mx-auto px-6 pb-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-headline text-2xl md:text-3xl font-semibold text-light-on-surface">
                {isUr ? UR_COPY.guestReviews : 'Guest Reviews'}
              </h2>
              <p className="font-body text-sm text-light-on-surface-variant">
                {isUr
                  ? UR_COPY.guestReviewsSub
                  : 'Verified feedback from recent dine-in and takeaway orders.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('reviews')}
              className="self-start sm:self-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-sm font-semibold transition-colors hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap shrink-0"
            >
              <span>{isUr ? UR_COPY.leaveReview : 'Leave a Review'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {visibleReviews.map((rev) => (
              <article
                key={rev.id}
                className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 flex flex-col justify-between gap-4 h-full"
              >
                <div className="flex flex-col gap-4">
                  <header className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="font-title text-lg font-semibold text-light-on-surface">
                        {rev.authorName}
                      </h3>
                      <p className="font-body text-sm text-light-on-surface-variant">
                        {rev.orderTypeLabel}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-surface-container text-light-primary font-label text-xs font-medium tabular-nums shrink-0 whitespace-nowrap">
                      {rev.rating.toFixed(1)} ★
                    </span>
                  </header>
                  <p className="font-body text-sm text-light-on-surface-variant text-pretty">
                    {rev.comment}
                  </p>
                </div>
                <p className="font-label text-xs font-medium text-light-on-surface-variant">
                  {rev.timeAgoLabel}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </CustomerShell>
  );
}
