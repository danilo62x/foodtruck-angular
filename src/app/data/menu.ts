import type { MenuItem, AddOn } from './types';

// Curated Unsplash set — food truck / street food (IDs verificados). Determinístico por seed.
const IMG: Record<string, string[]> = {
  food: ['1550547660-d9450f859349', '1542574271-7f3b92e6c821', '1571091718767-18b5b1457add', '1550317138-10000687a72b', '1606131731446-5568d87113aa', '1414235077428-338989a2e8c0', '1546069901-ba9599a7e63c', '1484980972926-edee96e0960d', '1482049016688-2d3e1b311543', '1513104890138-7c749659a591'],
  people: ['1500648767791-00dcc994a43e', '1494790108377-be9c29b29330', '1507003211169-0a1dd7228f2d', '1438761681033-6461ffad8d80', '1633332755192-727a05c4013d', '1573496359142-b8d87734a5a2'],
};
function imgHash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
function imgCategory(seed: string): string {
  const s = seed.toLowerCase();
  if (/agent|client|user|person|team|member|author|testi|review|avatar|profile|staff/.test(s)) return 'people';
  return 'food';
}
function unsplash(id: string, w: number, h: number): string {
  return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format`;
}
export function photoUrl(slug: string, i: number, w = 640, h = 480): string {
  const ids = IMG[imgCategory(slug)] ?? IMG['food'];
  return unsplash(ids[imgHash(`${slug}-${i}`) % ids.length], w, h);
}
const img = (seed: string) => photoUrl(seed, 0);

// Shared add-on presets — translation keys live under menu.addons.*
const ADD_BACON: AddOn = { id: 'bacon', price: 5 };
const ADD_CHEESE: AddOn = { id: 'cheese', price: 4 };
const ADD_EGG: AddOn = { id: 'egg', price: 3 };
const ADD_ONION: AddOn = { id: 'onion', price: 3 };
const ADD_CHEDDAR: AddOn = { id: 'cheddar', price: 4 };
const ADD_JALAPENO: AddOn = { id: 'jalapeno', price: 3 };
const ADD_EXTRA_SAUCE: AddOn = { id: 'sauce', price: 2 };
const ADD_SCOOP: AddOn = { id: 'scoop', price: 5 };

export const MENU_ITEMS: MenuItem[] = [
  // --- Burgers ----------------------------------------------------------
  { id: 1, slug: 'classic-burger', category: 'burgers', price: 26.9, image: img('classic'), tags: ['novo'], available: true, soldOut: false, addOns: [ADD_BACON, ADD_CHEESE, ADD_EGG] },
  { id: 2, slug: 'cheese-bacon', category: 'burgers', price: 32.5, image: img('cheesebacon'), tags: [], available: true, soldOut: false, addOns: [ADD_BACON, ADD_CHEDDAR, ADD_EGG] },
  { id: 3, slug: 'double-smash', category: 'burgers', price: 38.0, image: img('smash'), tags: [], available: true, soldOut: false, addOns: [ADD_BACON, ADD_CHEDDAR, ADD_ONION] },
  { id: 4, slug: 'spicy-jalapeno', category: 'burgers', price: 34.0, image: img('spicy'), tags: ['picante'], available: true, soldOut: false, addOns: [ADD_JALAPENO, ADD_CHEDDAR, ADD_BACON] },
  { id: 5, slug: 'veggie-burger', category: 'burgers', price: 29.0, image: img('veggie'), tags: ['veg'], available: true, soldOut: false, addOns: [ADD_CHEESE, ADD_ONION, ADD_EXTRA_SAUCE] },
  { id: 6, slug: 'bbq-onion', category: 'burgers', price: 35.5, image: img('bbq'), tags: [], available: true, soldOut: false, addOns: [ADD_BACON, ADD_ONION, ADD_CHEDDAR] },
  { id: 7, slug: 'crispy-chicken', category: 'burgers', price: 31.0, image: img('chicken'), tags: ['novo'], available: true, soldOut: false, addOns: [ADD_CHEESE, ADD_JALAPENO] },
  { id: 8, slug: 'truck-monster', category: 'burgers', price: 44.0, image: img('monster'), tags: ['picante'], available: true, soldOut: true, addOns: [ADD_BACON, ADD_CHEDDAR, ADD_EGG, ADD_JALAPENO] },

  // --- Porções ----------------------------------------------------------
  { id: 9, slug: 'batata-frita', category: 'porcoes', price: 18.0, image: img('fries'), tags: ['veg'], available: true, soldOut: false, addOns: [ADD_CHEDDAR, ADD_BACON] },
  { id: 10, slug: 'batata-cheddar-bacon', category: 'porcoes', price: 26.0, image: img('cheddarfries'), tags: [], available: true, soldOut: false, addOns: [ADD_JALAPENO] },
  { id: 11, slug: 'onion-rings', category: 'porcoes', price: 22.0, image: img('onionrings'), tags: ['veg'], available: true, soldOut: false, addOns: [ADD_EXTRA_SAUCE] },
  { id: 12, slug: 'nuggets', category: 'porcoes', price: 24.0, image: img('nuggets'), tags: [], available: true, soldOut: false, addOns: [ADD_EXTRA_SAUCE] },
  { id: 13, slug: 'chicken-wings', category: 'porcoes', price: 32.0, image: img('wings'), tags: ['picante'], available: true, soldOut: false, addOns: [ADD_EXTRA_SAUCE, ADD_JALAPENO] },
  { id: 14, slug: 'mandioca-frita', category: 'porcoes', price: 20.0, image: img('mandioca'), tags: ['veg'], available: true, soldOut: false, addOns: [ADD_CHEDDAR] },

  // --- Bebidas ----------------------------------------------------------
  { id: 15, slug: 'refrigerante-lata', category: 'bebidas', price: 7.0, image: img('refri'), tags: [], available: true, soldOut: false, addOns: [] },
  { id: 16, slug: 'suco-natural', category: 'bebidas', price: 12.0, image: img('suco'), tags: ['veg'], available: true, soldOut: false, addOns: [] },
  { id: 17, slug: 'milkshake-chocolate', category: 'bebidas', price: 18.0, image: img('milkshake'), tags: ['novo'], available: true, soldOut: false, addOns: [ADD_SCOOP] },
  { id: 18, slug: 'cerveja-artesanal', category: 'bebidas', price: 16.0, image: img('cerveja'), tags: [], available: true, soldOut: false, addOns: [] },
  { id: 19, slug: 'agua-mineral', category: 'bebidas', price: 5.0, image: img('agua'), tags: [], available: true, soldOut: false, addOns: [] },
  { id: 20, slug: 'limonada-suica', category: 'bebidas', price: 13.0, image: img('limonada'), tags: ['veg'], available: true, soldOut: false, addOns: [] },

  // --- Sobremesas -------------------------------------------------------
  { id: 21, slug: 'brownie-sorvete', category: 'sobremesas', price: 19.0, image: img('brownie'), tags: ['veg', 'novo'], available: true, soldOut: false, addOns: [ADD_SCOOP] },
  { id: 22, slug: 'churros', category: 'sobremesas', price: 15.0, image: img('churros'), tags: ['veg'], available: true, soldOut: false, addOns: [ADD_EXTRA_SAUCE] },
  { id: 23, slug: 'petit-gateau', category: 'sobremesas', price: 22.0, image: img('gateau'), tags: ['veg'], available: true, soldOut: false, addOns: [ADD_SCOOP] },
  { id: 24, slug: 'milk-cookie', category: 'sobremesas', price: 14.0, image: img('cookie'), tags: ['veg'], available: true, soldOut: false, addOns: [] },
];

export function getItem(slug: string): MenuItem | undefined {
  return MENU_ITEMS.find((i) => i.slug === slug);
}

export function getItemById(id: number): MenuItem | undefined {
  return MENU_ITEMS.find((i) => i.id === id);
}
