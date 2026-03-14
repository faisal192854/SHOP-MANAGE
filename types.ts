export type TaskStatus = 'TODO' | 'DOING' | 'REVIEW' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface Project {
  id: string;
  name: string;
  brandName?: string;
  logo?: string;
  logoDescription?: string;
  whatsappNumber?: string;
  slug?: string;
  isPublished?: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority?: TaskPriority;
  color?: string;
  projectId: string;
  imageUrl?: string;
  dueDate?: Date;
  headline?: string;
  subHeadline?: string;
  link?: string;
  linkText?: string;
  tag?: string;
  icon?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  description?: string;
  color?: string;
  projectId: string;
}

export type OrderStatus = 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
export type PaymentStatus = 'UNPAID' | 'PAID' | 'REFUNDED';

export interface Order {
  id: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  customerNote?: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  deliveryDate?: string; // YYYY-MM-DD
  createdAt: string; // ISO string
  productPrice?: number;
  deliveryCharge?: number;
  projectId: string;
}

export interface Note {
  id: string;
  title: string;
  headline: string;
  subHeadline: string;
  description?: string;
  image?: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  tag: string;
  createdAt: string;
  projectId: string;
  link?: string;
  linkText?: string;
  icon?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image?: string;
  category?: string;
  stock: number;
  projectId: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
