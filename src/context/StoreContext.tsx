import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  OWNER_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import {
  DEFAULT_USER_PROFILE,
  SEED_INVENTORY,
  SEED_MENU_ITEMS,
  SEED_ORDERS,
  SEED_REVIEWS,
  SEED_TABLES,
} from '../data/seedData';
import {
  CafeTable,
  CartItem,
  InventoryItem,
  Language,
  MenuCategory,
  MenuItem,
  Order,
  OrderStatus,
  OrderType,
  PaymentMethod,
  Review,
  ReviewStatus,
  ScreenId,
  TableStatus,
  UserProfile,
} from '../types';

interface PlaceOrderInput {
  orderType: OrderType;
  fulfillmentDetail: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  paymentMethod: PaymentMethod;
  redeemLoyalty: boolean;
}

interface SubmitReviewInput {
  orderId: string;
  orderLabel: string;
  rating: number;
  comment: string;
  suggestions: string;
}

interface StoreContextValue {
  screen: ScreenId;
  navigate: (screen: ScreenId, options?: { menuCategory?: MenuCategory | 'all' }) => void;
  menuCategoryFilter: MenuCategory | 'all';
  setMenuCategoryFilter: (cat: MenuCategory | 'all') => void;
  lang: Language;
  toggleLang: () => void;
  setLang: (lang: Language) => void;
  authReady: boolean;
  firebaseUser: User | null;
  isOwnerOrStaff: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  authBusy: boolean;
  authError: string | null;
  userProfile: UserProfile;
  saveUserProfile: (updates: Partial<UserProfile>) => Promise<void>;
  menuItems: MenuItem[];
  tables: CafeTable[];
  orders: Order[];
  reviews: Review[];
  inventory: InventoryItem[];
  cart: CartItem[];
  orderType: OrderType;
  setOrderType: (t: OrderType) => void;
  selectedTableId: string;
  setSelectedTableId: (id: string) => void;
  addToCart: (item: MenuItem, sizeLabel?: string, price?: number, customization?: string) => void;
  updateCartQty: (cartItemId: string, delta: number) => void;
  clearCart: () => void;
  lastConfirmedOrder: Order | null;
  placeOrder: (input: PlaceOrderInput) => Promise<Order>;
  submitReview: (input: SubmitReviewInput) => Promise<void>;
  advanceOrderStatus: (orderId: string) => Promise<void>;
  cycleTableStatus: (tableId: string) => Promise<void>;
  restockInventoryItem: (itemId: string) => Promise<void>;
  moderateReview: (reviewId: string, status: ReviewStatus, teamReply?: string) => Promise<void>;
  seedFirestoreStore: () => Promise<void>;
  isCloudSeeded: boolean;
  seedingBusy: boolean;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  trackModalOpen: boolean;
  setTrackModalOpen: (open: boolean) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const LOCAL_CART_KEY = 'eman_cart_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_CART_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CartItem[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [
    {
      id: 'classic-cappuccino__Regular__Whole Milk',
      menuItemId: 'classic-cappuccino',
      name: 'Classic Cappuccino',
      sizeLabel: 'Regular',
      customization: 'Whole Milk',
      unitPrice: 550,
      quantity: 1,
    },
    {
      id: 'kashmiri-pink-chai__Cup__Regular Sugar',
      menuItemId: 'kashmiri-pink-chai',
      name: 'Kashmiri Pink Chai',
      sizeLabel: 'Cup',
      customization: 'Regular Sugar',
      unitPrice: 420,
      quantity: 1,
    },
  ];
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [screen, setScreen] = useState<ScreenId>('home');
  const [menuCategoryFilter, setMenuCategoryFilter] = useState<MenuCategory | 'all'>('all');
  const [lang, setLangState] = useState<Language>('en');
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isOwnerOrStaff, setIsOwnerOrStaff] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(SEED_MENU_ITEMS);
  const [tables, setTables] = useState<CafeTable[]>(SEED_TABLES);
  const [orders, setOrders] = useState<Order[]>(SEED_ORDERS);
  const [reviews, setReviews] = useState<Review[]>(SEED_REVIEWS);
  const [inventory, setInventory] = useState<InventoryItem[]>(SEED_INVENTORY);
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [orderType, setOrderType] = useState<OrderType>('dinein');
  const [selectedTableId, setSelectedTableId] = useState<string>('table-04');
  const [lastConfirmedOrder, setLastConfirmedOrder] = useState<Order | null>(null);
  const [isCloudSeeded, setIsCloudSeeded] = useState(false);
  const [seedingBusy, setSeedingBusy] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [trackModalOpen, setTrackModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  const navigate = useCallback(
    (nextScreen: ScreenId, options?: { menuCategory?: MenuCategory | 'all' }) => {
      if (options?.menuCategory) {
        setMenuCategoryFilter(options.menuCategory);
      }
      setScreen(nextScreen);
      setCartDrawerOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    setUserProfile((prev) => ({ ...prev, preferredLang: nextLang }));
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next = prev === 'en' ? 'ur' : 'en';
      setUserProfile((p) => ({ ...p, preferredLang: next }));
      return next;
    });
  }, []);

  // Load public catalog, tables, and published reviews once on mount
  useEffect(() => {
    let active = true;
    async function fetchPublicData() {
      try {
        const menuSnap = await getDocs(query(collection(db, 'menuItems'), limit(50)));
        if (active && !menuSnap.empty) {
          const loaded = menuSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as MenuItem);
          setMenuItems(loaded);
        }
      } catch {
        // Fallback to seed data if offline or unseeded
      }

      try {
        const tableSnap = await getDocs(query(collection(db, 'tables'), limit(24)));
        if (active && !tableSnap.empty) {
          const loaded = tableSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as CafeTable);
          loaded.sort((a, b) => a.name.localeCompare(b.name));
          setTables(loaded);
        }
      } catch {
        // Fallback to seed tables
      }

      try {
        const revSnap = await getDocs(
          query(collection(db, 'reviews'), where('status', '==', 'published'), limit(25))
        );
        if (active && !revSnap.empty) {
          const loaded = revSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as Review);
          setReviews((prev) => {
            const pending = prev.filter((r) => r.status !== 'published');
            const byId = new Map<string, Review>();
            [...pending, ...loaded].forEach((r) => byId.set(r.id, r));
            return Array.from(byId.values());
          });
        }
      } catch {
        // Fallback to seed reviews
      }
    }
    void fetchPublicData();
    return () => {
      active = false;
    };
  }, []);

  // Auth listener & user/role initialization
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setIsOwnerOrStaff(false);
        setAuthReady(true);
        return;
      }

      let staffOrAdmin = user.email === OWNER_EMAIL && user.emailVerified;
      if (!staffOrAdmin && user.emailVerified) {
        try {
          const [adminDoc, staffDoc] = await Promise.all([
            getDoc(doc(db, 'admins', user.uid)),
            getDoc(doc(db, 'staff', user.uid)),
          ]);
          staffOrAdmin = adminDoc.exists() || staffDoc.exists();
        } catch {
          staffOrAdmin = false;
        }
      }
      setIsOwnerOrStaff(staffOrAdmin);

      // Load or bootstrap user profile safely
      try {
        const pubRef = doc(db, 'users', user.uid);
        const privRef = doc(db, 'users', user.uid, 'private', 'profile');
        const [pubSnap, privSnap] = await Promise.all([getDoc(pubRef), getDoc(privRef)]);

        if (pubSnap.exists()) {
          const pubData = pubSnap.data();
          const privData = privSnap.exists() ? privSnap.data() : {};
          setUserProfile((prev) => ({
            ...prev,
            uid: user.uid,
            displayName: (pubData.displayName as string) || user.displayName || prev.displayName,
            role: (pubData.role as UserProfile['role']) || (staffOrAdmin ? 'owner' : 'customer'),
            loyaltyPoints: typeof pubData.loyaltyPoints === 'number' ? pubData.loyaltyPoints : prev.loyaltyPoints,
            completedOrders: typeof pubData.completedOrders === 'number' ? pubData.completedOrders : prev.completedOrders,
            memberSince: (pubData.memberSince as string) || prev.memberSince,
            preferredLang: (pubData.preferredLang as Language) || prev.preferredLang,
            email: (privData.email as string) || user.email || prev.email,
            phone: (privData.phone as string) || prev.phone,
            defaultAddress: (privData.defaultAddress as string) || prev.defaultAddress,
            orderAlerts: typeof privData.orderAlerts === 'boolean' ? privData.orderAlerts : prev.orderAlerts,
            loyaltyAlerts: typeof privData.loyaltyAlerts === 'boolean' ? privData.loyaltyAlerts : prev.loyaltyAlerts,
            preferredWallet: (privData.preferredWallet as string) || prev.preferredWallet,
            avatarUrl: user.photoURL || prev.avatarUrl,
          }));
        } else if (user.emailVerified) {
          const initialRole = staffOrAdmin ? 'owner' : 'customer';
          const displayName = user.displayName || 'Ayesha Siddiqui';
          await setDoc(pubRef, {
            displayName,
            role: initialRole,
            loyaltyPoints: 420,
            completedOrders: 14,
            memberSince: 'March 2025',
            preferredLang: 'en',
            updatedAt: serverTimestamp(),
          });
          await setDoc(privRef, {
            email: user.email || 'ayesha.siddiqui@gmail.com',
            phone: '+92 321 489 2210',
            defaultAddress: 'House 42-B, Block K, Gulberg III, Lahore',
            orderAlerts: true,
            loyaltyAlerts: true,
            preferredWallet: 'JazzCash · 0321-••••210',
            updatedAt: serverTimestamp(),
          });
          setUserProfile((prev) => ({
            ...prev,
            uid: user.uid,
            displayName,
            email: user.email || prev.email,
            role: initialRole,
            avatarUrl: user.photoURL || prev.avatarUrl,
          }));
        }

        if (staffOrAdmin) {
          const seedDoc = await getDoc(doc(db, 'meta', 'seedState'));
          setIsCloudSeeded(seedDoc.exists() && seedDoc.data()?.seeded === true);
        }
      } catch (err) {
        console.warn('Profile sync skipped:', err);
      }

      setAuthReady(true);
    });

    return unsubscribe;
  }, []);

  // Protected live sync for Staff/Owner portals ONLY when authenticated as staff/owner
  useEffect(() => {
    if (!authReady || !firebaseUser || !isOwnerOrStaff) return;

    const unsubOrders = onSnapshot(
      query(collection(db, 'orders'), limit(50)),
      (snap) => {
        if (!snap.empty) {
          const loaded = snap.docs.map((d) => ({
            id: d.id,
            timeAgoLabel: 'Live',
            ...(d.data() as Omit<Order, 'id' | 'timeAgoLabel'>),
          }));
          setOrders(loaded);
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'orders');
      }
    );

    const unsubInventory = onSnapshot(
      query(collection(db, 'inventory'), limit(50)),
      (snap) => {
        if (!snap.empty) {
          const loaded = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<InventoryItem, 'id'>),
          }));
          setInventory(loaded);
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'inventory');
      }
    );

    const unsubReviews = onSnapshot(
      query(collection(db, 'reviews'), limit(50)),
      (snap) => {
        if (!snap.empty) {
          const loaded = snap.docs.map((d) => ({
            id: d.id,
            timeAgoLabel: 'Recent',
            ...(d.data() as Omit<Review, 'id' | 'timeAgoLabel'>),
          }));
          setReviews(loaded);
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'reviews');
      }
    );

    return () => {
      unsubOrders();
      unsubInventory();
      unsubReviews();
    };
  }, [authReady, firebaseUser, isOwnerOrStaff]);

  // Customer own-orders query when signed in as non-staff customer
  useEffect(() => {
    if (!authReady || !firebaseUser || isOwnerOrStaff) return;
    const q = query(
      collection(db, 'orders'),
      where('customerId', '==', firebaseUser.uid),
      limit(20)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (!snap.empty) {
          const mine = snap.docs.map((d) => ({
            id: d.id,
            timeAgoLabel: 'Just now',
            ...(d.data() as Omit<Order, 'id' | 'timeAgoLabel'>),
          }));
          setOrders((prev) => {
            const byId = new Map(prev.map((o) => [o.id, o]));
            mine.forEach((o) => byId.set(o.id, o));
            return Array.from(byId.values());
          });
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'orders');
      }
    );
    return unsub;
  }, [authReady, firebaseUser, isOwnerOrStaff]);

  const signInWithGoogle = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign-in failed';
      if (!message.includes('popup-closed-by-user')) {
        setAuthError(message);
      }
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setUserProfile(DEFAULT_USER_PROFILE);
    setIsOwnerOrStaff(false);
  }, []);

  const addToCart = useCallback(
    (item: MenuItem, sizeLabel?: string, price?: number, customization?: string) => {
      if (!item.available) return;
      const chosenSize = sizeLabel || item.sizes[0]?.label || 'Regular';
      const chosenPrice =
        typeof price === 'number'
          ? price
          : item.sizes.find((s) => s.label === chosenSize)?.price ?? item.basePrice;
      const chosenCustom = customization || item.customizations[0] || 'Standard';
      const cartItemId = `${item.id}__${chosenSize}__${chosenCustom}`;

      setCart((prev) => {
        const existing = prev.find((c) => c.id === cartItemId);
        if (existing) {
          return prev.map((c) =>
            c.id === cartItemId ? { ...c, quantity: c.quantity + 1 } : c
          );
        }
        return [
          ...prev,
          {
            id: cartItemId,
            menuItemId: item.id,
            name: item.name,
            sizeLabel: chosenSize,
            customization: chosenCustom,
            unitPrice: chosenPrice,
            quantity: 1,
          },
        ];
      });
    },
    []
  );

  const updateCartQty = useCallback((cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === cartItemId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const placeOrder = useCallback(
    async (input: PlaceOrderInput): Promise<Order> => {
      const subtotal = cart.reduce((sum, c) => sum + c.unitPrice * c.quantity, 0);
      const discount = input.redeemLoyalty && userProfile.loyaltyPoints >= 150 ? 150 : 0;
      const net = Math.max(0, subtotal - discount);
      const tax = Math.round(net * 0.16);
      const total = net + tax;
      const numCode = Math.floor(2051 + Math.random() * 7900);
      const orderId = `EMN-${numCode}`;
      const orderNumber = `#${orderId}`;

      const newOrder: Order = {
        id: orderId,
        orderNumber,
        customerId: firebaseUser?.uid || userProfile.uid,
        customerName: input.customerName.trim() || userProfile.displayName,
        customerPhone: input.customerPhone.trim() || userProfile.phone,
        customerEmail: input.customerEmail.trim() || userProfile.email,
        orderType: input.orderType,
        fulfillmentDetail: input.fulfillmentDetail,
        timeAgoLabel: 'Just now',
        items: cart.map((c) => ({
          name: c.name,
          detail: `${c.sizeLabel} · ${c.customization}`,
          quantity: c.quantity,
          price: c.unitPrice * c.quantity,
        })),
        subtotal,
        loyaltyDiscount: discount,
        tax,
        total,
        paymentMethod: input.paymentMethod,
        paymentStatus: input.paymentMethod === 'cash' ? 'counter' : 'paid',
        status: 'new',
      };

      setOrders((prev) => [newOrder, ...prev]);
      setLastConfirmedOrder(newOrder);

      if (discount > 0) {
        setUserProfile((prev) => ({
          ...prev,
          loyaltyPoints: Math.max(0, prev.loyaltyPoints - discount),
          completedOrders: prev.completedOrders + 1,
        }));
      } else {
        setUserProfile((prev) => ({
          ...prev,
          completedOrders: prev.completedOrders + 1,
        }));
      }

      if (firebaseUser && firebaseUser.emailVerified) {
        try {
          await setDoc(doc(db, 'orders', orderId), {
            orderNumber: newOrder.orderNumber,
            customerId: firebaseUser.uid,
            customerName: newOrder.customerName.slice(0, 80),
            customerPhone: newOrder.customerPhone.slice(0, 24),
            customerEmail: newOrder.customerEmail.slice(0, 120),
            orderType: newOrder.orderType,
            fulfillmentDetail: newOrder.fulfillmentDetail.slice(0, 160),
            items: newOrder.items.slice(0, 20),
            subtotal: newOrder.subtotal,
            loyaltyDiscount: newOrder.loyaltyDiscount,
            tax: newOrder.tax,
            total: newOrder.total,
            paymentMethod: newOrder.paymentMethod,
            paymentStatus: newOrder.paymentStatus,
            status: 'new',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          const nextPts = Math.max(0, userProfile.loyaltyPoints - discount);
          await updateDoc(doc(db, 'users', firebaseUser.uid), {
            loyaltyPoints: nextPts,
            completedOrders: userProfile.completedOrders + 1,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}`);
        }
      }

      setCart([]);
      return newOrder;
    },
    [cart, firebaseUser, userProfile]
  );

  const submitReview = useCallback(
    async (input: SubmitReviewInput) => {
      const reviewId = `rev-${Date.now()}`;
      const cleanOrderId = input.orderId.replace(/^#/, '');
      const newReview: Review = {
        id: reviewId,
        orderId: cleanOrderId,
        orderLabel: input.orderLabel,
        authorId: firebaseUser?.uid || userProfile.uid,
        authorName: userProfile.displayName,
        orderTypeLabel: input.orderLabel.includes('Takeaway')
          ? 'Takeaway · Verified'
          : input.orderLabel.includes('Delivery')
            ? 'Delivery · Verified'
            : 'Dine-in · Verified',
        rating: input.rating,
        comment: input.comment.trim(),
        suggestions: input.suggestions.trim(),
        status: 'pending',
        teamReply: '',
        timeAgoLabel: 'Just now',
      };

      setReviews((prev) => [newReview, ...prev]);
      setUserProfile((prev) => ({ ...prev, loyaltyPoints: prev.loyaltyPoints + 25 }));

      if (firebaseUser && firebaseUser.emailVerified) {
        try {
          await setDoc(doc(db, 'reviews', reviewId), {
            orderId: cleanOrderId.slice(0, 128),
            orderLabel: input.orderLabel.slice(0, 120),
            authorId: firebaseUser.uid,
            authorName: userProfile.displayName.slice(0, 80),
            orderTypeLabel: newReview.orderTypeLabel.slice(0, 80),
            rating: input.rating,
            comment: input.comment.trim().slice(0, 600),
            suggestions: input.suggestions.trim().slice(0, 400),
            status: 'pending',
            teamReply: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          await updateDoc(doc(db, 'users', firebaseUser.uid), {
            loyaltyPoints: userProfile.loyaltyPoints + 25,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `reviews/${reviewId}`);
        }
      }
    },
    [firebaseUser, userProfile]
  );

  const advanceOrderStatus = useCallback(
    async (orderId: string) => {
      let nextStatus: OrderStatus = 'completed';
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId) return o;
          if (o.status === 'new') nextStatus = 'preparing';
          else if (o.status === 'preparing') nextStatus = 'ready';
          else if (o.status === 'ready') nextStatus = 'completed';
          else nextStatus = 'completed';
          return { ...o, status: nextStatus };
        })
      );

      if (firebaseUser && isOwnerOrStaff) {
        try {
          await updateDoc(doc(db, 'orders', orderId), {
            status: nextStatus,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
        }
      }
    },
    [firebaseUser, isOwnerOrStaff]
  );

  const cycleTableStatus = useCallback(
    async (tableId: string) => {
      let nextStatus: TableStatus = 'available';
      setTables((prev) =>
        prev.map((t) => {
          if (t.id !== tableId) return t;
          if (t.status === 'available') nextStatus = 'occupied';
          else if (t.status === 'occupied') nextStatus = 'reserved';
          else nextStatus = 'available';
          return { ...t, status: nextStatus };
        })
      );

      if (firebaseUser && isOwnerOrStaff) {
        try {
          await updateDoc(doc(db, 'tables', tableId), {
            status: nextStatus,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `tables/${tableId}`);
        }
      }
    },
    [firebaseUser, isOwnerOrStaff]
  );

  const restockInventoryItem = useCallback(
    async (itemId: string) => {
      let nextQty = 0;
      setInventory((prev) =>
        prev.map((item) => {
          if (item.id !== itemId) return item;
          nextQty = Number((item.availableQty + item.restockAmount).toFixed(1));
          return { ...item, availableQty: nextQty };
        })
      );

      if (firebaseUser && isOwnerOrStaff) {
        try {
          await updateDoc(doc(db, 'inventory', itemId), {
            availableQty: nextQty,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `inventory/${itemId}`);
        }
      }
    },
    [firebaseUser, isOwnerOrStaff]
  );

  const moderateReview = useCallback(
    async (reviewId: string, status: ReviewStatus, teamReply?: string) => {
      setReviews((prev) =>
        prev.map((r) =>
          r.id === reviewId
            ? { ...r, status, teamReply: teamReply !== undefined ? teamReply : r.teamReply }
            : r
        )
      );

      if (firebaseUser && isOwnerOrStaff) {
        try {
          const payload: Record<string, unknown> = {
            status,
            updatedAt: serverTimestamp(),
          };
          if (teamReply !== undefined) {
            payload.teamReply = teamReply.slice(0, 400);
          }
          await updateDoc(doc(db, 'reviews', reviewId), payload);
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `reviews/${reviewId}`);
        }
      }
    },
    [firebaseUser, isOwnerOrStaff]
  );

  const saveUserProfile = useCallback(
    async (updates: Partial<UserProfile>) => {
      const merged = { ...userProfile, ...updates };
      setUserProfile(merged);
      if (updates.preferredLang) {
        setLangState(updates.preferredLang);
      }

      if (firebaseUser && firebaseUser.emailVerified) {
        try {
          await updateDoc(doc(db, 'users', firebaseUser.uid), {
            displayName: merged.displayName.slice(0, 80),
            preferredLang: merged.preferredLang,
            updatedAt: serverTimestamp(),
          });
          await setDoc(doc(db, 'users', firebaseUser.uid, 'private', 'profile'), {
            email: merged.email.slice(0, 120),
            phone: merged.phone.slice(0, 24),
            defaultAddress: merged.defaultAddress.slice(0, 240),
            orderAlerts: merged.orderAlerts,
            loyaltyAlerts: merged.loyaltyAlerts,
            preferredWallet: merged.preferredWallet.slice(0, 60),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
        }
      }
    },
    [firebaseUser, userProfile]
  );

  const seedFirestoreStore = useCallback(async () => {
    if (!firebaseUser || !isOwnerOrStaff) return;
    setSeedingBusy(true);
    try {
      const seedDocRef = doc(db, 'meta', 'seedState');
      const seedSnap = await getDoc(seedDocRef);
      if (seedSnap.exists() && seedSnap.data()?.seeded === true) {
        setIsCloudSeeded(true);
        setSeedingBusy(false);
        return;
      }

      const batch = writeBatch(db);
      SEED_MENU_ITEMS.slice(0, 8).forEach((item) => {
        batch.set(doc(db, 'menuItems', item.id), {
          name: item.name,
          category: item.category,
          description: item.description,
          basePrice: item.basePrice,
          sizes: item.sizes,
          customizations: item.customizations,
          imageUrl: item.imageUrl,
          available: item.available,
          orderCount: item.orderCount,
          updatedAt: serverTimestamp(),
        });
      });

      SEED_TABLES.slice(0, 8).forEach((tbl) => {
        batch.set(doc(db, 'tables', tbl.id), {
          name: tbl.name,
          seats: tbl.seats,
          location: tbl.location,
          status: tbl.status,
          updatedAt: serverTimestamp(),
        });
      });

      SEED_INVENTORY.slice(0, 8).forEach((inv) => {
        batch.set(doc(db, 'inventory', inv.id), {
          name: inv.name,
          availableQty: inv.availableQty,
          minStock: inv.minStock,
          unit: inv.unit,
          expiryDate: inv.expiryDate,
          supplier: inv.supplier,
          restockAmount: inv.restockAmount,
          updatedAt: serverTimestamp(),
        });
      });

      SEED_REVIEWS.slice(0, 5).forEach((rev) => {
        batch.set(doc(db, 'reviews', rev.id), {
          orderId: rev.orderId,
          orderLabel: rev.orderLabel,
          authorId: rev.authorId,
          authorName: rev.authorName,
          orderTypeLabel: rev.orderTypeLabel,
          rating: rev.rating,
          comment: rev.comment,
          suggestions: rev.suggestions,
          status: rev.status,
          teamReply: rev.teamReply,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      SEED_ORDERS.slice(0, 6).forEach((ord) => {
        batch.set(doc(db, 'orders', ord.id), {
          orderNumber: ord.orderNumber,
          customerId: ord.customerId,
          customerName: ord.customerName,
          customerPhone: ord.customerPhone,
          customerEmail: ord.customerEmail,
          orderType: ord.orderType,
          fulfillmentDetail: ord.fulfillmentDetail,
          items: ord.items,
          subtotal: ord.subtotal,
          loyaltyDiscount: ord.loyaltyDiscount,
          tax: ord.tax,
          total: ord.total,
          paymentMethod: ord.paymentMethod,
          paymentStatus: ord.paymentStatus,
          status: ord.status,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      batch.set(seedDocRef, { seeded: true, updatedAt: serverTimestamp() });
      await batch.commit();
      setIsCloudSeeded(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'batch/seedStore');
    } finally {
      setSeedingBusy(false);
    }
  }, [firebaseUser, isOwnerOrStaff]);

  const value = useMemo<StoreContextValue>(
    () => ({
      screen,
      navigate,
      menuCategoryFilter,
      setMenuCategoryFilter,
      lang,
      toggleLang,
      setLang,
      authReady,
      firebaseUser,
      isOwnerOrStaff,
      signInWithGoogle,
      signOutUser,
      authBusy,
      authError,
      userProfile,
      saveUserProfile,
      menuItems,
      tables,
      orders,
      reviews,
      inventory,
      cart,
      orderType,
      setOrderType,
      selectedTableId,
      setSelectedTableId,
      addToCart,
      updateCartQty,
      clearCart,
      lastConfirmedOrder,
      placeOrder,
      submitReview,
      advanceOrderStatus,
      cycleTableStatus,
      restockInventoryItem,
      moderateReview,
      seedFirestoreStore,
      isCloudSeeded,
      seedingBusy,
      cartDrawerOpen,
      setCartDrawerOpen,
      trackModalOpen,
      setTrackModalOpen,
    }),
    [
      screen,
      navigate,
      menuCategoryFilter,
      lang,
      toggleLang,
      setLang,
      authReady,
      firebaseUser,
      isOwnerOrStaff,
      signInWithGoogle,
      signOutUser,
      authBusy,
      authError,
      userProfile,
      saveUserProfile,
      menuItems,
      tables,
      orders,
      reviews,
      inventory,
      cart,
      orderType,
      selectedTableId,
      addToCart,
      updateCartQty,
      clearCart,
      lastConfirmedOrder,
      placeOrder,
      submitReview,
      advanceOrderStatus,
      cycleTableStatus,
      restockInventoryItem,
      moderateReview,
      seedFirestoreStore,
      isCloudSeeded,
      seedingBusy,
      cartDrawerOpen,
      trackModalOpen,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
