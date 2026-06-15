export type ProductCategory = 'album' | 'photocard' | 'lightstick' | 'merchandise';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  group: string;
  price: number;
  stock: number;
  maxStock: number; // For demo restocking
  image: string;
  isPreOrder: boolean;
  preOrderEstimate?: string; // Estimated arrival e.g. "Estimated 2-3 Weeks after release"
  releaseDate?: string;
  description: string;
  features?: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  shippingAddress: string;
}

export type OrderStatus = 'pending_payment' | 'paid' | 'processing' | 'shipped' | 'delivered';

export type PaymentMethod = 
  | 'gopay' 
  | 'ovo' 
  | 'dana' 
  | 'qris' 
  | 'bca_va' 
  | 'mandiri_va' 
  | 'shopeepay';

export interface Order {
  id: string;
  user: UserProfile;
  items: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
    group: string;
    isPreOrder: boolean;
    preOrderEstimate?: string;
  }[];
  totalPrice: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentConfirmed: boolean;
  createdAt: string;
  deliveryEstimate: string;
  trackingNumber?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface RestockAlertSubscription {
  productId: string;
  productName: string;
  email: string;
  phone: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'alert' | 'update';
  createdAt: string;
  isRead: boolean;
}
