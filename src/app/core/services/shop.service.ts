import { Injectable, effect, signal } from '@angular/core';
import { MENU_ITEMS, photoUrl } from '../../data/menu';
import { ORDERS, TRUCK_STOPS, nextStatus } from '../../data/orders';
import type { CartItem, MenuItem, Order, OrderType, TruckStop } from '../../data/types';

const img = (seed: string) => photoUrl(seed, 0);

const STORAGE_KEY = 'fd-data';

export interface PlaceOrderInput {
  customer: string;
  type: OrderType;
  lines: CartItem[];
  total: number;
}

interface Persisted {
  items: MenuItem[];
  orders: Order[];
  stops: TruckStop[];
}

function load(): Persisted {
  const fallback: Persisted = { items: MENU_ITEMS, orders: ORDERS, stops: TRUCK_STOPS };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: Partial<Persisted> } & Partial<Persisted>;
      const s = parsed.state ?? parsed;
      return { items: s.items ?? MENU_ITEMS, orders: s.orders ?? ORDERS, stops: s.stops ?? TRUCK_STOPS };
    }
  } catch {}
  return fallback;
}

let itemSeq = 1000;
let orderSeq = 151;
let senhaSeq = 44;

@Injectable({ providedIn: 'root' })
export class ShopService {
  private initial = load();

  readonly items = signal<MenuItem[]>(this.initial.items);
  readonly orders = signal<Order[]>(this.initial.orders);
  readonly stops = signal<TruckStop[]>(this.initial.stops);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ state: { items: this.items(), orders: this.orders(), stops: this.stops() } })
        );
      } catch {}
    });
  }

  // Menu management
  addItem(data: Omit<MenuItem, 'id' | 'image' | 'addOns' | 'soldOut'>): MenuItem {
    const id = ++itemSeq;
    const item: MenuItem = {
      ...data,
      id,
      image: img(data.slug || `item${id}`),
      soldOut: false,
      addOns: [],
    };
    this.items.update((arr) => [item, ...arr]);
    return item;
  }

  updateItem(id: number, patch: Partial<MenuItem>) {
    this.items.update((arr) => arr.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  }

  toggleAvailable(id: number) {
    this.items.update((arr) => arr.map((i) => (i.id === id ? { ...i, available: !i.available } : i)));
  }

  toggleSoldOut(id: number) {
    this.items.update((arr) => arr.map((i) => (i.id === id ? { ...i, soldOut: !i.soldOut } : i)));
  }

  removeItem(id: number) {
    this.items.update((arr) => arr.filter((i) => i.id !== id));
  }

  // Orders / queue (KDS)
  /** Advance an order to the next status (recebido → preparando → pronto → entregue). */
  advanceOrderStatus(code: string) {
    this.orders.update((arr) =>
      arr.map((o) => {
        if (o.code !== code) return o;
        const next = nextStatus(o.status);
        return next ? { ...o, status: next } : o;
      })
    );
  }

  /** Place a new order from the cart; assigns code + senha (call number). */
  placeOrder(input: PlaceOrderInput): Order {
    const code = `FD-${++orderSeq}`;
    const senha = ++senhaSeq;
    const order: Order = {
      code,
      senha,
      type: input.type,
      status: 'recebido',
      customer: input.customer || 'Cliente',
      lines: input.lines.map((l) => ({
        itemId: l.itemId,
        nameKey: l.nameKey,
        qty: l.qty,
        unitPrice: l.unitPrice,
        addOns: l.addOns,
        note: l.note,
      })),
      total: input.total,
      createdAt: new Date().toISOString(),
      etaMinutes: input.type === 'retirada' ? 18 : 12,
    };
    this.orders.update((arr) => [order, ...arr]);
    return order;
  }

  // Location / schedule
  updateStop(id: number, patch: Partial<TruckStop>) {
    this.stops.update((arr) => arr.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  reset() {
    this.items.set(MENU_ITEMS);
    this.orders.set(ORDERS);
    this.stops.set(TRUCK_STOPS);
  }
}
