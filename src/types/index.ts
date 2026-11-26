export interface Product {
  id: string | number;
  name: string;
  category: string;
  subCategory?: string;
  description: string;
  price: number;
  originalPrice: number;
  discount: number;
  images: string[];
  sizes: string[];
  colors: string[];
  ageRange: string;
  occasion?: string;
  material?: string;
  rating: number;
  reviews: number;
  featured?: boolean;
  newArrival?: boolean;
  stock: number;
  tags?: string[];
}

export interface CartItem {
  id: string | number;
  name: string;
  price: number;
  originalPrice: number;
  image: string;
  size: string;
  color?: string;
  quantity: number;
  category: string;
  itemId?: string;
}

export interface Category {
  id: string;
  name: string;
  emoji: string;
  description: string;
  image: string;
  color: string;
  accentColor: string;
}

export interface AgeGroup {
  id: string;
  label: string;
  emoji: string;
  description: string;
  color: string;
}

export interface Occasion {
  id: string;
  name: string;
  emoji: string;
  image: string;
}

export interface Address {
  id: number;
  label: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
}

export interface User {
  id: string | number;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  addresses: Address[];
}

export interface Order {
  id: string;
  date: string;
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  total: number;
  items: CartItem[];
  address: string;
}
