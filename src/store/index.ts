import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Types
export type UserRole = 'admin' | 'cashier' | 'staff';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  password?: string;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  price: number;
  stock: number;
  category: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  paidAmount: number;
  change: number;
  date: string;
  cashierId: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  userName: string;
  type: 'in' | 'out';
  timestamp: string;
}

// Auth Store
interface AuthState {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: (user) => set({ user }),
      logout: () => set({ user: null }),
    }),
    { name: 'auth-storage' }
  )
);

// Employee Store
interface EmployeeState {
  employees: User[];
  addEmployee: (employee: User) => void;
  deleteEmployee: (id: string) => void;
}

const initialEmployees: User[] = [
  { id: '1', username: 'admin', name: 'Admin Utama', role: 'admin', password: 'admin' },
  { id: '2', username: 'kasir', name: 'Kasir 1', role: 'cashier', password: 'kasir' },
];

export const useEmployeeStore = create<EmployeeState>()(
  persist(
    (set) => ({
      employees: initialEmployees,
      addEmployee: (employee) => set((state) => ({ employees: [...state.employees, employee] })),
      deleteEmployee: (id) => set((state) => ({ employees: state.employees.filter((e) => e.id !== id) })),
    }),
    { name: 'employee-storage' }
  )
);

// Settings Store
interface SettingsState {
  storeName: string;
  storeAddress: string;
  lateTime: string; // Format HH:mm
  setStoreName: (name: string) => void;
  setStoreAddress: (address: string) => void;
  setLateTime: (time: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      storeName: 'Elegance POS',
      storeAddress: 'Jl. Contoh Alamat No. 123, Kota',
      lateTime: '08:00',
      setStoreName: (storeName) => set({ storeName }),
      setStoreAddress: (storeAddress) => set({ storeAddress }),
      setLateTime: (lateTime) => set({ lateTime }),
    }),
    { name: 'settings-storage' }
  )
);

// Product Store
interface ProductState {
  products: Product[];
  addProduct: (product: Product) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  setProducts: (products: Product[]) => void;
}

const initialProducts: Product[] = [
  { id: '1', code: 'P001', name: 'Kopi Susu Gula Aren', price: 18000, stock: 50, category: 'Minuman' },
  { id: '2', code: 'P002', name: 'Americano', price: 15000, stock: 100, category: 'Minuman' },
  { id: '3', code: 'P003', name: 'Roti Bakar Coklat', price: 12000, stock: 30, category: 'Makanan' },
  { id: '4', code: 'P004', name: 'Kentang Goreng', price: 15000, stock: 40, category: 'Snack' },
];

export const useProductStore = create<ProductState>()(
  persist(
    (set) => ({
      products: initialProducts,
      addProduct: (product) => set((state) => ({ products: [...state.products, product] })),
      updateProduct: (id, updated) => set((state) => ({
        products: state.products.map((p) => (p.id === id ? { ...p, ...updated } : p)),
      })),
      deleteProduct: (id) => set((state) => ({
        products: state.products.filter((p) => p.id !== id),
      })),
      setProducts: (products) => set({ products }),
    }),
    { name: 'product-storage' }
  )
);

// Cart Store
interface CartState {
  items: CartItem[];
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  addItem: (product) => {
    const { items } = get();
    const existing = items.find((i) => i.id === product.id);
    if (existing) {
      set({
        items: items.map((i) =>
          i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        ),
      });
    } else {
      set({ items: [...items, { ...product, quantity: 1 }] });
    }
  },
  removeItem: (productId) => {
    set({ items: get().items.filter((i) => i.id !== productId) });
  },
  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(productId);
      return;
    }
    set({
      items: get().items.map((i) =>
        i.id === productId ? { ...i, quantity } : i
      ),
    });
  },
  clearCart: () => set({ items: [] }),
  getTotal: () => get().items.reduce((total, item) => total + item.price * item.quantity, 0),
}));

// Order Store (for Analytics)
interface OrderState {
  orders: Order[];
  addOrder: (order: Order) => void;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      orders: [],
      addOrder: (order) => set((state) => ({ orders: [order, ...state.orders] })),
    }),
    { name: 'order-storage' }
  )
);

// Chat Store
interface ChatState {
  messages: ChatMessage[];
  addMessage: (msg: ChatMessage) => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      messages: [],
      addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
    }),
    { name: 'chat-storage' }
  )
);

// Attendance Store
interface AttendanceState {
  records: AttendanceRecord[];
  addRecord: (record: AttendanceRecord) => void;
}

export const useAttendanceStore = create<AttendanceState>()(
  persist(
    (set) => ({
      records: [],
      addRecord: (record) => set((state) => ({ records: [record, ...state.records] })),
    }),
    { name: 'attendance-storage' }
  )
);
