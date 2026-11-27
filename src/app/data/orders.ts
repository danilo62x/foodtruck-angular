import type { HourSeries, Order, OrderStatus, TopItem, TruckStop } from './types';

/** Ordered queue flow. advanceOrderStatus walks this array. */
export const ORDER_FLOW: OrderStatus[] = ['recebido', 'preparando', 'pronto', 'entregue'];

export const STATUS_META: Record<OrderStatus, { icon: string; color: string }> = {
  recebido: { icon: 'inbox', color: '#0ba5ec' },
  preparando: { icon: 'flame', color: '#f79009' },
  pronto: { icon: 'bell', color: '#12b76a' },
  entregue: { icon: 'check', color: '#475467' },
};

/** Next status in the flow, or null if already delivered. */
export function nextStatus(status: OrderStatus): OrderStatus | null {
  const i = ORDER_FLOW.indexOf(status);
  if (i < 0 || i >= ORDER_FLOW.length - 1) return null;
  return ORDER_FLOW[i + 1];
}

const minsAgo = (m: number) => new Date(Date.now() - m * 60000).toISOString();

// ~24 orders spread across statuses with senha (call number) + items.
export const ORDERS: Order[] = [
  { code: 'FD-128', senha: 42, type: 'balcao', status: 'preparando', customer: 'Marina', createdAt: minsAgo(4), etaMinutes: 12, total: 67.8,
    lines: [ { itemId: 1, nameKey: 'classic-burger', qty: 1, unitPrice: 31.9, addOns: ['bacon'], note: 'sem cebola' }, { itemId: 9, nameKey: 'batata-frita', qty: 1, unitPrice: 18, addOns: [], note: '' }, { itemId: 15, nameKey: 'refrigerante-lata', qty: 2, unitPrice: 7, addOns: [], note: '' } ] },
  { code: 'FD-129', senha: 43, type: 'retirada', status: 'recebido', customer: 'Carlos', createdAt: minsAgo(2), etaMinutes: 15, total: 56.5,
    lines: [ { itemId: 2, nameKey: 'cheese-bacon', qty: 1, unitPrice: 36.5, addOns: ['bacon'], note: '' }, { itemId: 11, nameKey: 'onion-rings', qty: 1, unitPrice: 22, addOns: [], note: '' } ] },
  { code: 'FD-130', senha: 44, type: 'balcao', status: 'recebido', customer: 'Ana', createdAt: minsAgo(1), etaMinutes: 18, total: 44,
    lines: [ { itemId: 4, nameKey: 'spicy-jalapeno', qty: 1, unitPrice: 38, addOns: ['cheddar'], note: 'bem picante' }, { itemId: 19, nameKey: 'agua-mineral', qty: 1, unitPrice: 5, addOns: [], note: '' } ] },
  { code: 'FD-131', senha: 41, type: 'balcao', status: 'pronto', customer: 'Roberto', createdAt: minsAgo(9), etaMinutes: 10, total: 51,
    lines: [ { itemId: 3, nameKey: 'double-smash', qty: 1, unitPrice: 38, addOns: [], note: '' }, { itemId: 16, nameKey: 'suco-natural', qty: 1, unitPrice: 12, addOns: [], note: '' } ] },
  { code: 'FD-132', senha: 40, type: 'retirada', status: 'pronto', customer: 'Juliana', createdAt: minsAgo(11), etaMinutes: 10, total: 37,
    lines: [ { itemId: 5, nameKey: 'veggie-burger', qty: 1, unitPrice: 29, addOns: [], note: '' }, { itemId: 22, nameKey: 'churros', qty: 1, unitPrice: 15, addOns: [], note: '' } ] },
  { code: 'FD-133', senha: 39, type: 'balcao', status: 'entregue', customer: 'Felipe', createdAt: minsAgo(22), etaMinutes: 12, total: 73,
    lines: [ { itemId: 6, nameKey: 'bbq-onion', qty: 1, unitPrice: 35.5, addOns: ['bacon'], note: '' }, { itemId: 10, nameKey: 'batata-cheddar-bacon', qty: 1, unitPrice: 26, addOns: [], note: '' }, { itemId: 15, nameKey: 'refrigerante-lata', qty: 1, unitPrice: 7, addOns: [], note: '' } ] },
  { code: 'FD-134', senha: 38, type: 'retirada', status: 'entregue', customer: 'Beatriz', createdAt: minsAgo(28), etaMinutes: 12, total: 40,
    lines: [ { itemId: 7, nameKey: 'crispy-chicken', qty: 1, unitPrice: 31, addOns: [], note: '' }, { itemId: 16, nameKey: 'suco-natural', qty: 1, unitPrice: 12, addOns: [], note: '' } ] },
  { code: 'FD-135', senha: 37, type: 'balcao', status: 'entregue', customer: 'Diego', createdAt: minsAgo(34), etaMinutes: 14, total: 62,
    lines: [ { itemId: 13, nameKey: 'chicken-wings', qty: 1, unitPrice: 32, addOns: ['sauce'], note: '' }, { itemId: 18, nameKey: 'cerveja-artesanal', qty: 1, unitPrice: 16, addOns: [], note: '' }, { itemId: 24, nameKey: 'milk-cookie', qty: 1, unitPrice: 14, addOns: [], note: '' } ] },
  { code: 'FD-136', senha: 36, type: 'balcao', status: 'entregue', customer: 'Patrícia', createdAt: minsAgo(41), etaMinutes: 11, total: 48,
    lines: [ { itemId: 1, nameKey: 'classic-burger', qty: 1, unitPrice: 26.9, addOns: [], note: '' }, { itemId: 17, nameKey: 'milkshake-chocolate', qty: 1, unitPrice: 18, addOns: [], note: '' } ] },
  { code: 'FD-137', senha: 35, type: 'retirada', status: 'entregue', customer: 'Rafael', createdAt: minsAgo(47), etaMinutes: 13, total: 58,
    lines: [ { itemId: 2, nameKey: 'cheese-bacon', qty: 1, unitPrice: 32.5, addOns: ['cheddar'], note: '' }, { itemId: 9, nameKey: 'batata-frita', qty: 1, unitPrice: 18, addOns: [], note: '' } ] },
  { code: 'FD-138', senha: 34, type: 'balcao', status: 'entregue', customer: 'Camila', createdAt: minsAgo(53), etaMinutes: 12, total: 35,
    lines: [ { itemId: 5, nameKey: 'veggie-burger', qty: 1, unitPrice: 29, addOns: [], note: '' }, { itemId: 19, nameKey: 'agua-mineral', qty: 1, unitPrice: 5, addOns: [], note: '' } ] },
  { code: 'FD-139', senha: 33, type: 'balcao', status: 'entregue', customer: 'Lucas', createdAt: minsAgo(58), etaMinutes: 14, total: 70,
    lines: [ { itemId: 3, nameKey: 'double-smash', qty: 1, unitPrice: 38, addOns: ['bacon'], note: '' }, { itemId: 13, nameKey: 'chicken-wings', qty: 1, unitPrice: 32, addOns: [], note: '' } ] },
  { code: 'FD-140', senha: 32, type: 'retirada', status: 'entregue', customer: 'Sofia', createdAt: minsAgo(64), etaMinutes: 12, total: 41,
    lines: [ { itemId: 7, nameKey: 'crispy-chicken', qty: 1, unitPrice: 31, addOns: [], note: '' }, { itemId: 24, nameKey: 'milk-cookie', qty: 1, unitPrice: 14, addOns: [], note: '' } ] },
  { code: 'FD-141', senha: 31, type: 'balcao', status: 'entregue', customer: 'Gustavo', createdAt: minsAgo(70), etaMinutes: 13, total: 66,
    lines: [ { itemId: 6, nameKey: 'bbq-onion', qty: 1, unitPrice: 35.5, addOns: [], note: '' }, { itemId: 10, nameKey: 'batata-cheddar-bacon', qty: 1, unitPrice: 26, addOns: [], note: '' } ] },
  { code: 'FD-142', senha: 30, type: 'balcao', status: 'entregue', customer: 'Larissa', createdAt: minsAgo(76), etaMinutes: 11, total: 38,
    lines: [ { itemId: 4, nameKey: 'spicy-jalapeno', qty: 1, unitPrice: 34, addOns: [], note: '' }, { itemId: 19, nameKey: 'agua-mineral', qty: 1, unitPrice: 5, addOns: [], note: '' } ] },
  { code: 'FD-143', senha: 29, type: 'retirada', status: 'entregue', customer: 'Thiago', createdAt: minsAgo(82), etaMinutes: 12, total: 53,
    lines: [ { itemId: 2, nameKey: 'cheese-bacon', qty: 1, unitPrice: 32.5, addOns: [], note: '' }, { itemId: 11, nameKey: 'onion-rings', qty: 1, unitPrice: 22, addOns: [], note: '' } ] },
  { code: 'FD-144', senha: 28, type: 'balcao', status: 'entregue', customer: 'Isabela', createdAt: minsAgo(88), etaMinutes: 14, total: 49,
    lines: [ { itemId: 1, nameKey: 'classic-burger', qty: 1, unitPrice: 31.9, addOns: ['bacon'], note: '' }, { itemId: 17, nameKey: 'milkshake-chocolate', qty: 1, unitPrice: 18, addOns: [], note: '' } ] },
  { code: 'FD-145', senha: 27, type: 'balcao', status: 'entregue', customer: 'Pedro', createdAt: minsAgo(95), etaMinutes: 13, total: 60,
    lines: [ { itemId: 3, nameKey: 'double-smash', qty: 1, unitPrice: 38, addOns: [], note: '' }, { itemId: 16, nameKey: 'suco-natural', qty: 1, unitPrice: 12, addOns: [], note: '' }, { itemId: 24, nameKey: 'milk-cookie', qty: 1, unitPrice: 14, addOns: [], note: '' } ] },
  { code: 'FD-146', senha: 26, type: 'retirada', status: 'entregue', customer: 'Helena', createdAt: minsAgo(102), etaMinutes: 12, total: 44,
    lines: [ { itemId: 7, nameKey: 'crispy-chicken', qty: 1, unitPrice: 31, addOns: [], note: '' }, { itemId: 18, nameKey: 'cerveja-artesanal', qty: 1, unitPrice: 16, addOns: [], note: '' } ] },
  { code: 'FD-147', senha: 25, type: 'balcao', status: 'entregue', customer: 'Bruno', createdAt: minsAgo(110), etaMinutes: 11, total: 33,
    lines: [ { itemId: 9, nameKey: 'batata-frita', qty: 1, unitPrice: 18, addOns: ['cheddar'], note: '' }, { itemId: 20, nameKey: 'limonada-suica', qty: 1, unitPrice: 13, addOns: [], note: '' } ] },
  { code: 'FD-148', senha: 24, type: 'balcao', status: 'entregue', customer: 'Manuela', createdAt: minsAgo(118), etaMinutes: 12, total: 57,
    lines: [ { itemId: 6, nameKey: 'bbq-onion', qty: 1, unitPrice: 35.5, addOns: [], note: '' }, { itemId: 22, nameKey: 'churros', qty: 1, unitPrice: 15, addOns: [], note: '' } ] },
  { code: 'FD-149', senha: 23, type: 'retirada', status: 'entregue', customer: 'André', createdAt: minsAgo(126), etaMinutes: 13, total: 50,
    lines: [ { itemId: 4, nameKey: 'spicy-jalapeno', qty: 1, unitPrice: 34, addOns: ['cheddar'], note: '' }, { itemId: 15, nameKey: 'refrigerante-lata', qty: 2, unitPrice: 7, addOns: [], note: '' } ] },
  { code: 'FD-150', senha: 22, type: 'balcao', status: 'entregue', customer: 'Vitória', createdAt: minsAgo(134), etaMinutes: 12, total: 41,
    lines: [ { itemId: 5, nameKey: 'veggie-burger', qty: 1, unitPrice: 29, addOns: [], note: '' }, { itemId: 21, nameKey: 'brownie-sorvete', qty: 1, unitPrice: 19, addOns: [], note: '' } ] },
  { code: 'FD-151', senha: 21, type: 'balcao', status: 'entregue', customer: 'Eduardo', createdAt: minsAgo(142), etaMinutes: 14, total: 64,
    lines: [ { itemId: 2, nameKey: 'cheese-bacon', qty: 1, unitPrice: 32.5, addOns: ['cheddar', 'egg'], note: '' }, { itemId: 13, nameKey: 'chicken-wings', qty: 1, unitPrice: 32, addOns: [], note: '' } ] },
];

// ---- Dashboard series (mock, sales by hour + top items) -----------------

export const HOUR_SERIES: HourSeries = {
  hours: ['11h', '12h', '13h', '14h', '15h', '18h', '19h', '20h', '21h', '22h'],
  sales: [180, 640, 920, 510, 240, 380, 880, 1240, 1060, 620],
  orders: [4, 14, 21, 11, 6, 8, 19, 27, 23, 13],
};

export const TOP_ITEMS: TopItem[] = [
  { itemId: 1, nameKey: 'classic-burger', sold: 84, revenue: 2259 },
  { itemId: 3, nameKey: 'double-smash', sold: 71, revenue: 2698 },
  { itemId: 9, nameKey: 'batata-frita', sold: 96, revenue: 1728 },
  { itemId: 2, nameKey: 'cheese-bacon', sold: 58, revenue: 1885 },
  { itemId: 17, nameKey: 'milkshake-chocolate', sold: 47, revenue: 846 },
];

// ---- Truck schedule (where the truck parks this week) -------------------

export const TRUCK_STOPS: TruckStop[] = [
  { id: 1, day: 'seg', place: 'Parque Ibirapuera', area: 'Moema, SP', from: '11:00', to: '15:00', mapLabel: 'Av. Pedro Álvares Cabral, s/n' },
  { id: 2, day: 'ter', place: 'Faria Lima', area: 'Itaim Bibi, SP', from: '11:30', to: '15:00', mapLabel: 'Av. Brigadeiro Faria Lima, 2000' },
  { id: 3, day: 'qua', place: 'Vila Madalena', area: 'Pinheiros, SP', from: '18:00', to: '23:00', mapLabel: 'Rua Aspicuelta, 500' },
  { id: 4, day: 'qui', place: 'Largo da Batata', area: 'Pinheiros, SP', from: '18:00', to: '23:00', mapLabel: 'Praça dos Omaguás' },
  { id: 5, day: 'sex', place: 'Parque Villa-Lobos', area: 'Alto de Pinheiros, SP', from: '17:00', to: '23:00', mapLabel: 'Av. Prof. Fonseca Rodrigues, 2001' },
  { id: 6, day: 'sab', place: 'Feira da Benedito', area: 'Vila Mariana, SP', from: '12:00', to: '22:00', mapLabel: 'Rua Benedito Calixto' },
  { id: 7, day: 'dom', place: 'Praça Pôr do Sol', area: 'Alto de Pinheiros, SP', from: '15:00', to: '20:00', mapLabel: 'Praça Cel. Custódio Fernandes Pinheiro' },
];

const DAY_ORDER: TruckStop['day'][] = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];

/** Today's stop based on the current weekday. */
export function todayStop(stops: TruckStop[] = TRUCK_STOPS): TruckStop {
  const today = DAY_ORDER[new Date().getDay()];
  return stops.find((s) => s.day === today) ?? stops[0];
}
