import type { OrderLine } from '../data/types';

/** A minimal translate function compatible with TranslocoService.translate. */
export type TranslateFn = (key: string, params?: Record<string, unknown>) => string;

/**
 * Build a short, localized "bacon · cheddar" description for a cart line or
 * order line from its selected add-ons. Add-ons map to menu.addons.<id>.
 */
export function describeConfig(t: TranslateFn, addOns: string[]): string {
  return addOns.map((id) => t(`menu.addons.${id}`)).join(' · ');
}

export function describeLine(t: TranslateFn, line: Pick<OrderLine, 'addOns'>): string {
  return describeConfig(t, line.addOns);
}
