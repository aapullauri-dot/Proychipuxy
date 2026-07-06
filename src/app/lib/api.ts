const BASE = import.meta.env.DEV ? "http://localhost:8080" : "";

const TOKEN_KEY = "plastex_token";
const USER_KEY  = "plastex_user";

export const session = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  getUser:  (): UserInfo | null => {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  },
  save: (token: string, user: UserInfo) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  setUser: (user: UserInfo) => localStorage.setItem(USER_KEY, JSON.stringify(user)),
  clear: () => { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); },
  isValid: (): boolean => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return false;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.exp * 1000 > Date.now();
    } catch { return false; }
  },
};

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = session.getToken();
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `Error ${res.status}`);
  }
  return res.json();
}

export const api = {
  auth: {
    login: async (email: string, password: string) => {
      const data = await request<{ token: string; user: UserInfo }>("/api/auth/login", {
        method: "POST", body: JSON.stringify({ email, password }),
      });
      session.save(data.token, data.user);
      return data;
    },
    me: () => request<UserInfo>("/api/auth/me"),
    logout: () => session.clear(),
  },
  inventory: {
    getAll:  () => request<InventoryItem[]>("/api/inventory"),
    create:  (item: Omit<InventoryItem, "_id">) =>
      request<{ insertedId: string }>("/api/inventory", { method: "POST", body: JSON.stringify(item) }),
    update:  (id: string, data: Partial<InventoryItem>) =>
      request<{ modifiedCount: number }>(`/api/inventory?id=${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete:  (id: string) =>
      request<{ deletedCount: number }>(`/api/inventory?id=${id}`, { method: "DELETE" }),
    restock: (itemId: string, quantity: number, notes: string, user: string) =>
      request<{ newQuantity: number; newStatus: string }>("/api/inventory/restock", {
        method: "POST", body: JSON.stringify({ itemId, quantity, notes, user }),
      }),
  },
  movements: {
    getAll: () => request<StockMovement[]>("/api/movements"),
  },
  notifications: {
    getAll:   () => request<Notification[]>("/api/notifications"),
    markRead: () => request<void>("/api/notifications", { method: "PUT" }),
  },
  users: {
    getAll: () => request<AdminUser[]>("/api/users"),
    create: (data: { email: string; password: string; name: string; role: string }) =>
      request<{ insertedId: string; initials: string }>("/api/users", { method: "POST", body: JSON.stringify(data) }),
    update: (data: { targetEmail: string; name?: string; newEmail?: string; password?: string; role?: string; active?: boolean }) =>
      request<{ modifiedCount: number }>("/api/users/update", { method: "PUT", body: JSON.stringify(data) }),
    updateProfile: (data: { name: string; initials: string; avatar?: string }) =>
      request<{ ok: string; name: string; initials: string }>("/api/users/profile", {
        method: "PUT", body: JSON.stringify(data),
      }),
  },
  reconstructions: {
    getAll: () => request<ReconstructionRecord[]>("/api/reconstructions"),
    create: (rec: Omit<ReconstructionRecord, "_id">) =>
      request<{ insertedId: string }>("/api/reconstructions", { method: "POST", body: JSON.stringify(rec) }),
  },
  reports: {
    get: () => request<{ monthlyMovement: MonthlyMovement[]; categoryDistribution: CategoryDistribution[]; topProducts: TopProduct[] }>("/api/reports"),
  },
  audit: {
    getAll: () => request<AuditEntry[]>("/api/audit"),
  },
  contact: {
    send: (form: ContactForm) => request<{ message: string }>("/api/contact", { method: "POST", body: JSON.stringify(form) }),
  },
};

// ── Tipos ──────────────────────────────────────────────────────────────────

export interface UserInfo {
  email: string; name: string; role: string; initials: string; avatar?: string;
}
export interface InventoryItem {
  _id?: string; id: string; product: string; sku: string; category: string;
  quantity: number; minStock: number; maxStock: number; location: string;
  lastUpdate: string; status: "ok" | "low" | "critical" | "excess";
  unitPrice: number; totalValue: number; supplier: string; unit: string;
}
export interface StockMovement {
  _id?: string; productId: string; productName: string;
  type: "entrada" | "salida"; quantity: number; unit: string;
  prevStock: number; newStock: number; user: string; userEmail?: string;
  date: string; time: string; notes?: string;
}
export interface Notification {
  _id?: string; user: string; action: string; product: string;
  detail: string; date: string; time: string; read: boolean;
}
export interface ReconstructionRecord {
  _id?: string; id: string; date: string; baseInventory: string;
  createdBy: string; changesCount: number; totalVariation: string;
  status: "completed" | "in-progress";
}
export interface MonthlyMovement { month: string; entradas: number; salidas: number; stock: number; }
export interface CategoryDistribution { name: string; value: number; fill: string; }
export interface TopProduct { product: string; movement: number; }
export interface AdminUser {
  id: string; email: string; name: string; role: string;
  initials: string; avatar?: string; active: boolean;
}
export interface AuditEntry {
  id: number; adminEmail: string; adminName: string;
  action: string; targetUser: string; detail: string;
  ip: string; createdAt: string;
}
export interface ContactForm { name: string; email: string; phone: string; company: string; subject: string; message: string; }
