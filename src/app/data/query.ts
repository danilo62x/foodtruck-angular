import type { CategoryId, HourSeries, ItemTag, MenuItem, Order, OrderStatus, TopItem, TruckStop } from './types';
import { HOUR_SERIES, TOP_ITEMS, TRUCK_STOPS, todayStop } from './orders';

export interface MenuFilters {
  query?: string;
  category?: CategoryId | 'all';
  veg?: boolean;
}

/**
 * Filter the menu. Search matches the slug and the (already translated) name
 * passed via `names` (slug -> localized name) so search works in any language.
 */
export function filterMenu(items: MenuItem[], f: MenuFilters, names: Record<string, string> = {}): MenuItem[] {
  let out = items;
  if (f.category && f.category !== 'all') out = out.filter((i) => i.category === f.category);
  if (f.veg) out = out.filter((i) => i.tags.includes('veg'));
  if (f.query) {
    const q = f.query.trim().toLowerCase();
    out = out.filter(
      (i) => i.slug.toLowerCase().includes(q) || (names[i.slug] ?? '').toLowerCase().includes(q)
    );
  }
  return out;
}

export const TAGS: ItemTag[] = ['veg', 'picante', 'novo'];

/** Popular items — first N available, not sold out (mock proxy). */
export function popularItems(items: MenuItem[], limit = 6): MenuItem[] {
  return items.filter((i) => i.available && !i.soldOut).slice(0, limit);
}

// ---- Order grouping + pagination ----------------------------------------

export function ordersByStatus(orders: Order[]): Record<OrderStatus, Order[]> {
  return {
    recebido: orders.filter((o) => o.status === 'recebido'),
    preparando: orders.filter((o) => o.status === 'preparando'),
    pronto: orders.filter((o) => o.status === 'pronto'),
    entregue: orders.filter((o) => o.status === 'entregue'),
  };
}

export interface OrderFilters {
  query?: string;
  status?: OrderStatus | 'all';
  type?: Order['type'] | 'all';
}

export function filterOrders(orders: Order[], f: OrderFilters): Order[] {
  let out = orders;
  if (f.status && f.status !== 'all') out = out.filter((o) => o.status === f.status);
  if (f.type && f.type !== 'all') out = out.filter((o) => o.type === f.type);
  if (f.query) {
    const q = f.query.trim().toLowerCase();
    out = out.filter((o) => o.code.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q) || String(o.senha) === q);
  }
  return out;
}

export function paginate<T>(items: T[], page: number, perPage: number): { rows: T[]; totalPages: number } {
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const safe = Math.min(Math.max(1, page), totalPages);
  const start = (safe - 1) * perPage;
  return { rows: items.slice(start, start + perPage), totalPages };
}

// ---- Dashboard metrics --------------------------------------------------

export interface OrderMetrics {
  /** today's revenue (mock = sum of all seeded orders) */
  salesToday: number;
  ordersToday: number;
  avgTicket: number;
  /** orders not yet delivered = current queue size */
  queue: number;
}

export function computeMetrics(orders: Order[]): OrderMetrics {
  const today = new Date().toDateString();
  const todayOrders = orders.filter((o) => new Date(o.createdAt).toDateString() === today);
  const salesToday = todayOrders.reduce((s, o) => s + o.total, 0);
  const queue = orders.filter((o) => o.status !== 'entregue').length;
  return {
    salesToday,
    ordersToday: todayOrders.length,
    avgTicket: todayOrders.length ? salesToday / todayOrders.length : 0,
    queue,
  };
}

export function bestSellers(): TopItem[] {
  return TOP_ITEMS;
}

export function salesByHour(): HourSeries {
  return HOUR_SERIES;
}

export function todayLocation(stops: TruckStop[] = TRUCK_STOPS): TruckStop {
  return todayStop(stops);
}
