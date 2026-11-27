import { Injectable, computed, effect, signal } from '@angular/core';
import type { CartItem, MenuItem, OrderType } from '../../data/types';

/** Unit price for a configured item: base + selected add-on prices. */
export function computeUnitPrice(item: MenuItem, addOns: string[]): number {
  let price = item.price;
  for (const id of addOns) {
    const add = item.addOns.find((a) => a.id === id);
    if (add) price += add.price;
  }
  return price;
}

/** Stable key so identical configurations stack into one line. */
function lineKey(itemId: number, addOns: string[], note: string): string {
  const add = [...addOns].sort().join(',');
  return [itemId, add, note.trim().toLowerCase()].join('|');
}

export interface AddInput {
  item: MenuItem;
  addOns: string[];
  note: string;
  qty: number;
}

const STORAGE_KEY = 'fd-cart';

interface Persisted {
  items: CartItem[];
  orderType: OrderType;
  lastOrderCode: string | null;
}

function loadPersisted(): Persisted {
  const fallback: Persisted = { items: [], orderType: 'balcao', lastOrderCode: null };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: Partial<Persisted> } & Partial<Persisted>;
      const s = parsed.state ?? parsed;
      return {
        items: s.items ?? [],
        orderType: s.orderType ?? 'balcao',
        lastOrderCode: s.lastOrderCode ?? null,
      };
    }
  } catch {}
  return fallback;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly items = signal<CartItem[]>([]);
  readonly orderType = signal<OrderType>('balcao');
  readonly lastOrderCode = signal<string | null>(null);

  readonly count = computed(() => this.items().reduce((s, i) => s + i.qty, 0));
  readonly subtotal = computed(() => this.items().reduce((s, i) => s + i.unitPrice * i.qty, 0));
  readonly total = computed(() => this.subtotal());

  constructor() {
    const persisted = loadPersisted();
    this.items.set(persisted.items);
    this.orderType.set(persisted.orderType);
    this.lastOrderCode.set(persisted.lastOrderCode);

    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            state: { items: this.items(), orderType: this.orderType(), lastOrderCode: this.lastOrderCode() },
          })
        );
      } catch {}
    });
  }

  addConfigured({ item, addOns, note, qty }: AddInput) {
    const unitPrice = computeUnitPrice(item, addOns);
    const id = lineKey(item.id, addOns, note);
    const existing = this.items().find((i) => i.id === id);
    if (existing) {
      this.items.update((arr) => arr.map((i) => (i.id === id ? { ...i, qty: i.qty + qty } : i)));
    } else {
      const line: CartItem = {
        id,
        itemId: item.id,
        slug: item.slug,
        nameKey: item.slug,
        image: item.image,
        basePrice: item.price,
        addOns,
        note,
        qty,
        unitPrice,
      };
      this.items.update((arr) => [...arr, line]);
    }
  }

  removeItem(id: string) {
    this.items.update((arr) => arr.filter((i) => i.id !== id));
  }

  setQty(id: string, qty: number) {
    this.items.update((arr) => arr.map((i) => (i.id === id ? { ...i, qty: Math.max(1, qty) } : i)));
  }

  increment(id: string) {
    const i = this.items().find((x) => x.id === id);
    if (i) this.setQty(id, i.qty + 1);
  }

  decrement(id: string) {
    const i = this.items().find((x) => x.id === id);
    if (i) this.setQty(id, i.qty - 1);
  }

  clear() {
    this.items.set([]);
  }

  setOrderType(type: OrderType) {
    this.orderType.set(type);
  }

  setLastOrderCode(code: string | null) {
    this.lastOrderCode.set(code);
  }
}
