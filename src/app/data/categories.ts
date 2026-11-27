import type { Category, CategoryId } from './types';

export const CATEGORIES: Category[] = [
  { id: 'burgers', slug: 'burgers', icon: 'burger', order: 1 },
  { id: 'porcoes', slug: 'porcoes', icon: 'fries', order: 2 },
  { id: 'bebidas', slug: 'bebidas', icon: 'cup', order: 3 },
  { id: 'sobremesas', slug: 'sobremesas', icon: 'cake', order: 4 },
];

export function getCategory(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}
