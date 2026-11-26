import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product } from '@/types';
import { products as fallbackProducts } from '@/data/products';

export const API_BASE = 'https://littlestar-backend.onrender.com/api';

const TOKEN_KEY = '@ls_token';
const GUEST_ID_KEY = '@ls_guest_id';

let memoryToken = '';
let memoryGuestId = '';

export function resolveImageUrl(path?: string): string {
  if (!path) {
    return 'https://images.unsplash.com/photo-1621452773781-0f992fd1f479?w=600&h=800&fit=crop';
  }
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  if (path.startsWith('/uploads/')) {
    return `https://littlestar-backend.onrender.com${path}`;
  }
  if (path.startsWith('/assets/')) {
    return `https://raw.githubusercontent.com/Rishavrk25/Littlestar/master/frontend/public${path}`;
  }
  return path;
}

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(message: string, status = 0, code = 'NETWORK_ERROR') {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export async function getStoredToken(): Promise<string> {
  if (memoryToken) return memoryToken;
  try {
    const token = await AsyncStorage.getItem(TOKEN_KEY);
    memoryToken = token || '';
    return memoryToken;
  } catch {
    return '';
  }
}

export async function setStoredToken(token: string | null): Promise<void> {
  memoryToken = token || '';
  try {
    if (token) {
      await AsyncStorage.setItem(TOKEN_KEY, token);
    } else {
      await AsyncStorage.removeItem(TOKEN_KEY);
    }
  } catch {}
}

export async function getStoredGuestId(): Promise<string> {
  if (memoryGuestId) return memoryGuestId;
  try {
    let id = await AsyncStorage.getItem(GUEST_ID_KEY);
    if (!id || !/^[a-f0-9-]{36}$/i.test(id)) {
      id = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = (Math.random() * 16) | 0;
        return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
      });
      await AsyncStorage.setItem(GUEST_ID_KEY, id);
    }
    memoryGuestId = id;
    return id;
  } catch {
    return '11111111-2222-3333-4444-555555555555';
  }
}

export async function api<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (options.body !== undefined && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const token = await getStoredToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const guestId = await getStoredGuestId();
  if (guestId && !headers.has('X-Guest-Id')) {
    headers.set('X-Guest-Id', guestId);
  }

  const url = `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;

  const response = await fetch(url, {
    ...options,
    headers,
  });

  let payload: any;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError('The server returned an unreadable response.', response.status);
  }

  if (!response.ok || payload.success === false) {
    throw new ApiError(
      payload.error?.message || 'The request could not be completed.',
      response.status,
      payload.error?.code
    );
  }

  return payload.data;
}

// ----------------- Product APIs -----------------

export interface ProductListQuery {
  category?: string;
  search?: string;
  age?: string;
  size?: string;
  color?: string;
  occasion?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export async function fetchProducts(query: ProductListQuery = {}): Promise<{ items: Product[]; total: number }> {
  try {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        params.set(key, String(value));
      }
    }
    if (!params.has('limit')) {
      params.set('limit', '100');
    }

    const data = await api<{ items: any[]; pagination?: { total: number } }>(
      `/products?${params.toString()}`
    );

    const items: Product[] = (data.items || []).map(p => ({
      id: p.legacyId || p.id || p._id,
      name: p.name,
      category: p.category,
      subCategory: p.subcategory || p.subCategory,
      description: p.description,
      price: p.price,
      originalPrice: p.originalPrice || Math.round(p.price * 1.2),
      discount: p.discount || 0,
      images: (p.images || []).map(resolveImageUrl),
      sizes: p.sizes || ['2-3Y', '3-4Y', '4-5Y'],
      colors: p.colors || ['Default'],
      ageRange: Array.isArray(p.ageRange) ? p.ageRange.join(', ') : p.ageRange || '2-8',
      occasion: Array.isArray(p.occasion) ? p.occasion[0] : p.occasion,
      material: p.material || '100% Cotton',
      rating: p.rating || 4.8,
      reviews: p.reviews || 24,
      featured: p.featured || false,
      newArrival: p.newArrival || false,
      stock: p.stock || 20,
      tags: p.tags || [],
    }));

    return { items, total: data.pagination?.total || items.length };
  } catch {
    // Graceful fallback to static products
    return { items: fallbackProducts, total: fallbackProducts.length };
  }
}

export async function fetchProductById(id: string): Promise<Product | null> {
  try {
    const data = await api<{ product: any }>(`/products/${id}`);
    const p = data.product;
    if (!p) return null;
    return {
      id: p.legacyId || p.id || p._id,
      name: p.name,
      category: p.category,
      subCategory: p.subcategory || p.subCategory,
      description: p.description,
      price: p.price,
      originalPrice: p.originalPrice || Math.round(p.price * 1.2),
      discount: p.discount || 0,
      images: (p.images || []).map(resolveImageUrl),
      sizes: p.sizes || ['2-3Y', '3-4Y', '4-5Y'],
      colors: p.colors || ['Default'],
      ageRange: Array.isArray(p.ageRange) ? p.ageRange.join(', ') : p.ageRange || '2-8',
      occasion: Array.isArray(p.occasion) ? p.occasion[0] : p.occasion,
      material: p.material || '100% Cotton',
      rating: p.rating || 4.8,
      reviews: p.reviews || 24,
      featured: p.featured || false,
      newArrival: p.newArrival || false,
      stock: p.stock || 20,
      tags: p.tags || [],
    };
  } catch {
    const fallback = fallbackProducts.find(p => String(p.id) === String(id));
    return fallback || null;
  }
}

// ----------------- Categories API -----------------

export async function fetchCategories(): Promise<{ name: string; slug: string }[]> {
  try {
    const data = await api<{ items: any[] }>('/categories');
    return data.items || [];
  } catch {
    return [
      { name: 'Girls', slug: 'girls' },
      { name: 'Boys', slug: 'boys' },
      { name: 'Baby', slug: 'baby' },
    ];
  }
}

// ----------------- Cart APIs -----------------

export async function fetchCartApi(): Promise<{
  items: any[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
}> {
  return api('/cart');
}

export async function addToCartApi(
  productId: string | number,
  size: string,
  color: string,
  quantity = 1
): Promise<any> {
  return api('/cart', {
    method: 'POST',
    body: JSON.stringify({
      productId: String(productId),
      size,
      color,
      quantity,
    }),
  });
}

export async function updateCartItemApi(itemId: string, quantity: number): Promise<any> {
  return api(`/cart/${itemId}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity }),
  });
}

export async function removeCartItemApi(itemId: string): Promise<any> {
  return api(`/cart/${itemId}`, {
    method: 'DELETE',
  });
}

export async function clearCartApi(): Promise<any> {
  return api('/cart', {
    method: 'DELETE',
  });
}

// ----------------- Wishlist APIs -----------------

export async function fetchWishlistApi(): Promise<{ items: any[]; ids: string[] }> {
  return api('/wishlist');
}

export async function addToWishlistApi(productId: string | number): Promise<any> {
  return api(`/wishlist/${productId}`, {
    method: 'POST',
  });
}

export async function removeFromWishlistApi(productId: string | number): Promise<any> {
  return api(`/wishlist/${productId}`, {
    method: 'DELETE',
  });
}

// ----------------- Auth APIs -----------------

export async function registerApi(name: string, email: string, phone: string, password?: string): Promise<any> {
  const data = await api('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, phone, password: password || 'Password@123' }),
  });
  if (data.token) {
    await setStoredToken(data.token);
  }
  return data;
}

export async function loginApi(email: string, password?: string): Promise<any> {
  const data = await api('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password: password || 'Password@123' }),
  });
  if (data.token) {
    await setStoredToken(data.token);
  }
  return data;
}

export async function loginWithGoogleApi(googleIdToken: string): Promise<any> {
  const data = await api('/auth/google', {
    method: 'POST',
    body: JSON.stringify({ token: googleIdToken }),
  });
  if (data.token) {
    await setStoredToken(data.token);
  }
  return data;
}

export async function getMeApi(): Promise<any> {
  return api('/auth/me');
}

export async function logoutApi(): Promise<any> {
  try {
    await api('/auth/logout', { method: 'POST' });
  } finally {
    await setStoredToken(null);
  }
}

// ----------------- Orders APIs -----------------

export interface CreateOrderPayload {
  name: string;
  email: string;
  phone: string;
  address: {
    line1: string;
    line2?: string;
    city: string;
    state?: string;
    pincode: string;
  };
  paymentMethod: 'cod' | 'razorpay';
}

export async function createOrderApi(payload: CreateOrderPayload): Promise<any> {
  const idempotencyKey = `ls-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

  const body = {
    name: payload.name,
    fullName: payload.name,
    email: payload.email,
    phone: payload.phone,
    paymentMethod: payload.paymentMethod,
    idempotencyKey,
    address: {
      fullName: payload.name,
      line1: payload.address.line1,
      line2: payload.address.line2 || '',
      city: payload.address.city,
      state: payload.address.state || 'Bihar',
      postalCode: payload.address.pincode,
      phone: payload.phone,
      country: 'India',
    },
  };

  return api('/orders', {
    method: 'POST',
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify(body),
  });
}

export async function fetchOrdersApi(): Promise<any[]> {
  try {
    const data = await api<{ items: any[] }>('/orders');
    return data.items || [];
  } catch {
    return [];
  }
}

// ----------------- Razorpay APIs -----------------

export async function fetchRazorpayConfigApi(): Promise<{ enabled: boolean; keyId: string }> {
  try {
    return await api('/payment/razorpay/config');
  } catch {
    return { enabled: false, keyId: '' };
  }
}

export async function verifyRazorpayPaymentApi(data: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): Promise<any> {
  return api('/payment/razorpay/verify', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function reportRazorpayFailureApi(data: {
  razorpay_order_id: string;
  reason?: string;
}): Promise<any> {
  return api('/payment/razorpay/failure', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// ----------------- Contact API -----------------

export async function submitContactApi(name: string, email: string, phone: string, message: string): Promise<any> {
  return api('/contact', {
    method: 'POST',
    body: JSON.stringify({ name, email, phone, message }),
  });
}
