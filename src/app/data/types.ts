// ---- Menu ---------------------------------------------------------------

export type CategoryId = 'burgers' | 'porcoes' | 'bebidas' | 'sobremesas';

export interface Category {
  id: CategoryId;
  slug: CategoryId;
  icon: string;
  /** Order in tabs / sections */
  order: number;
}

export type ItemTag = 'veg' | 'picante' | 'novo';

/** A multi-select add-on (e.g. "Bacon extra", each adds its price). */
export interface AddOn {
  /** stable id used in translation keys: menu.addons.<id> */
  id: string;
  price: number;
}

export interface MenuItem {
  id: number;
  slug: string;
  category: CategoryId;
  /** base price */
  price: number;
  /** picsum seed -> photo */
  image: string;
  tags: ItemTag[];
  /** available to order */
  available: boolean;
  /** temporarily sold out (still listed, but cannot be ordered) */
  soldOut: boolean;
  /** optional extras */
  addOns: AddOn[];
}

// ---- Cart ---------------------------------------------------------------

export interface CartItem {
  /** unique per item + add-ons + note */
  id: string;
  itemId: number;
  slug: string;
  /** translation key (== slug) for the display name */
  nameKey: string;
  image: string;
  basePrice: number;
  /** selected add-on ids */
  addOns: string[];
  note: string;
  qty: number;
  /** unit price incl. add-ons, cached for display */
  unitPrice: number;
}

/** Counter (eat at the truck) or pickup (take away). */
export type OrderType = 'balcao' | 'retirada';

// ---- Orders -------------------------------------------------------------

export type OrderStatus = 'recebido' | 'preparando' | 'pronto' | 'entregue';

export interface OrderLine {
  itemId: number;
  nameKey: string;
  qty: number;
  unitPrice: number;
  addOns: string[];
  note: string;
}

export interface Order {
  /** short tracking code, e.g. "FD-128" */
  code: string;
  /** kitchen call number / "senha", e.g. 42 */
  senha: number;
  type: OrderType;
  status: OrderStatus;
  customer: string;
  lines: OrderLine[];
  total: number;
  /** ISO timestamp of creation */
  createdAt: string;
  /** estimated minutes to completion */
  etaMinutes: number;
}

// ---- Truck location / schedule -----------------------------------------

export type WeekDay = 'seg' | 'ter' | 'qua' | 'qui' | 'sex' | 'sab' | 'dom';

export interface TruckStop {
  id: number;
  day: WeekDay;
  /** place name (free text, not translated) */
  place: string;
  /** neighbourhood / city */
  area: string;
  /** opening time "11:00" */
  from: string;
  /** closing time "15:00" */
  to: string;
  /** lat/lng-ish label for the static map pin */
  mapLabel: string;
}

// ---- Dashboard ----------------------------------------------------------

export interface HourSeries {
  /** hour labels, e.g. "11h" */
  hours: string[];
  /** sales (currency) per hour */
  sales: number[];
  /** orders count per hour */
  orders: number[];
}

export interface TopItem {
  itemId: number;
  nameKey: string;
  sold: number;
  revenue: number;
}
