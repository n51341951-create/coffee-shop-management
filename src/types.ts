export type ScreenId =
  | 'home'
  | 'menu'
  | 'checkout'
  | 'reviews'
  | 'profile'
  | 'staff'
  | 'inventory'
  | 'owner';

export type Language = 'en' | 'ur';

export type MenuCategory = 'hot' | 'cold' | 'tea' | 'soup';

export type OrderType = 'dinein' | 'takeaway' | 'delivery';

export type OrderStatus = 'new' | 'preparing' | 'ready' | 'completed';

export type PaymentMethod = 'jazzcash' | 'easypaisa' | 'card' | 'cash';

export type TableStatus = 'available' | 'occupied' | 'reserved';

export type ReviewStatus = 'pending' | 'published' | 'hidden';

export interface SizeOption {
  label: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  nameUr: string;
  category: MenuCategory;
  description: string;
  descriptionUr: string;
  basePrice: number;
  sizes: SizeOption[];
  customizations: string[];
  imageUrl: string;
  available: boolean;
  orderCount: number;
}

export interface CartItem {
  id: string;
  menuItemId: string;
  name: string;
  sizeLabel: string;
  customization: string;
  unitPrice: number;
  quantity: number;
}

export interface CafeTable {
  id: string;
  name: string;
  seats: number;
  location: string;
  status: TableStatus;
}

export interface OrderItemLine {
  name: string;
  detail: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  orderType: OrderType;
  fulfillmentDetail: string;
  timeAgoLabel: string;
  items: OrderItemLine[];
  subtotal: number;
  loyaltyDiscount: number;
  tax: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'paid' | 'counter';
  status: OrderStatus;
}

export interface Review {
  id: string;
  orderId: string;
  orderLabel: string;
  authorId: string;
  authorName: string;
  orderTypeLabel: string;
  rating: number;
  comment: string;
  suggestions: string;
  status: ReviewStatus;
  teamReply: string;
  timeAgoLabel: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  availableQty: number;
  minStock: number;
  unit: 'kg' | 'L' | 'g';
  expiryDate: string;
  expiringSoon?: boolean;
  supplier: string;
  restockAmount: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  defaultAddress: string;
  role: 'customer' | 'staff' | 'owner';
  loyaltyPoints: number;
  completedOrders: number;
  memberSince: string;
  preferredLang: Language;
  orderAlerts: boolean;
  loyaltyAlerts: boolean;
  preferredWallet: string;
  avatarUrl: string;
}
