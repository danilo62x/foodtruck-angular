import { ChangeDetectionStrategy, Component, Input, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { ShopService } from '../../core/services/shop.service';
import { CartService, computeUnitPrice } from '../../core/services/cart.service';
import { UiService } from '../../core/services/ui.service';
import { getItem } from '../../data/menu';
import { formatCurrency } from '../../lib/format';
import type { MenuItem } from '../../data/types';
import { BreadcrumbComponent, type Crumb } from '../../components/ui/breadcrumb.component';
import { QuantityStepperComponent } from '../../components/ui/quantity-stepper.component';
import { MenuItemCardComponent } from '../../components/foodtruck/menu-item-card.component';
import { ItemModalComponent } from '../../components/foodtruck/item-modal.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { IconComponent } from '../../components/ui/icon-base.component';

@Component({
  selector: 'app-item-page',
  standalone: true,
  imports: [
    RouterLink, TranslocoModule, BreadcrumbComponent, QuantityStepperComponent,
    MenuItemCardComponent, ItemModalComponent, EmptyStateComponent, IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (item(); as it) {
        <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <app-breadcrumb [items]="crumbs()" />

          <div class="mt-6 grid gap-8 lg:grid-cols-2">
            <div class="relative overflow-hidden rounded-3xl bg-gray-100 dark:bg-gray-800">
              <img [src]="it.image" [alt]="t('menu.items.' + it.slug + '.name')" class="aspect-[4/3] w-full object-cover" />
              <div class="absolute left-4 top-4 flex gap-1.5">
                @for (tag of it.tags; track tag) {
                  <span class="rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-gray-700 dark:bg-gray-dark/90 dark:text-gray-200">
                    {{ t('tags.' + tag) }}
                  </span>
                }
              </div>
            </div>

            <div>
              <h1 class="text-title-sm font-bold text-heading">{{ t('menu.items.' + it.slug + '.name') }}</h1>
              <p class="mt-4 text-sm text-body">{{ t('menu.items.' + it.slug + '.desc') }}</p>
              <p class="mt-4 text-2xl font-bold text-heading">{{ price(it.price, lang) }}</p>

              @if (it.addOns.length > 0) {
                <div class="mt-6">
                  <p class="mb-2 text-sm font-semibold text-heading">{{ t('menu.addOnsTitle') }}</p>
                  <div class="space-y-2">
                    @for (a of it.addOns; track a.id) {
                      @let checked = addOns().includes(a.id);
                      <label
                        [class]="
                          'flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-sm transition ' +
                          (checked ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-themed')
                        "
                      >
                        <span class="flex items-center gap-2 text-body">
                          <input type="checkbox" [checked]="checked" (change)="toggleAddOn(a.id)" class="h-4 w-4 rounded accent-brand-500" />
                          {{ t('menu.addons.' + a.id) }}
                        </span>
                        <span class="text-xs font-medium text-muted">+ {{ price(a.price, lang) }}</span>
                      </label>
                    }
                  </div>
                </div>
              }

              <div class="mt-6">
                <label for="note" class="mb-1.5 block text-sm font-semibold text-heading">{{ t('menu.note') }}</label>
                <textarea
                  id="note"
                  rows="2"
                  [value]="note()"
                  (input)="note.set($any($event.target).value)"
                  [placeholder]="t('menu.notePlaceholder')"
                  class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body placeholder:text-muted"
                ></textarea>
              </div>

              <div class="mt-6 flex items-center gap-3">
                <app-quantity-stepper [value]="qty()" (changed)="qty.set($event)" [min]="1" [max]="20" />
                <button
                  type="button"
                  (click)="handleAdd()"
                  [disabled]="blocked()"
                  class="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-50"
                >
                  <app-icon name="cart" [size]="18" />
                  {{ blocked() ? t('menu.soldOut') : t('menu.addForPrice', { price: price(unitPrice() * qty(), lang) }) }}
                </button>
              </div>
            </div>
          </div>

          @if (related().length > 0) {
            <section class="mt-14">
              <h2 class="mb-5 text-lg font-bold text-heading">{{ t('menu.related') }}</h2>
              <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                @for (r of related(); track r.id) {
                  <app-menu-item-card [item]="r" (configure)="configure($event)" />
                }
              </div>
            </section>
          }

          <app-item-modal [item]="configItem()" [open]="modalOpen()" (closed)="modalOpen.set(false)" />
        </div>
      } @else {
        <div class="mx-auto max-w-3xl px-4 py-20">
          <app-empty-state icon="search" [title]="t('menu.notFound')">
            <a routerLink="/cardapio" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
              {{ t('nav.menu') }}
            </a>
          </app-empty-state>
        </div>
      }
    </ng-container>
  `,
})
export class ItemPageComponent {
  private shop = inject(ShopService);
  private cart = inject(CartService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  @Input() set slug(v: string) {
    this._slug.set(v);
  }
  private _slug = signal('');

  get lang() {
    return this.transloco.getActiveLang();
  }

  readonly item = computed<MenuItem | undefined>(() => {
    const slug = this._slug();
    return this.shop.items().find((i) => i.slug === slug) ?? (slug ? getItem(slug) : undefined);
  });

  readonly addOns = signal<string[]>([]);
  readonly note = signal('');
  readonly qty = signal(1);
  readonly configItem = signal<MenuItem | null>(null);
  readonly modalOpen = signal(false);

  readonly related = computed(() => {
    const it = this.item();
    if (!it) return [];
    return this.shop.items().filter((i) => i.category === it.category && i.id !== it.id).slice(0, 3);
  });

  readonly unitPrice = computed(() => {
    const it = this.item();
    return it ? computeUnitPrice(it, this.addOns()) : 0;
  });

  readonly crumbs = computed<Crumb[]>(() => {
    const it = this.item();
    return [
      { label: this.transloco.translate('nav.home'), href: '/' },
      { label: this.transloco.translate('nav.menu'), href: '/cardapio' },
      { label: it ? this.transloco.translate(`menu.items.${it.slug}.name`) : '' },
    ];
  });

  blocked() {
    const it = this.item();
    return !it || !it.available || it.soldOut;
  }

  constructor() {
    usePageTitle('menu.title');
    effect(() => {
      const it = this.item();
      void it;
      this.addOns.set([]);
      this.note.set('');
      this.qty.set(1);
    });
    effect(() => {
      const it = this.item();
      document.title = it
        ? `${this.transloco.translate(`menu.items.${it.slug}.name`)} · Food Truck — Cardápio & Pedidos`
        : 'Food Truck — Cardápio & Pedidos';
    });
  }

  toggleAddOn(id: string) {
    this.addOns.update((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  price(value: number, lang: string) {
    return formatCurrency(value, lang);
  }

  handleAdd() {
    const it = this.item();
    if (!it) return;
    this.cart.addConfigured({ item: it, addOns: this.addOns(), note: this.note().trim(), qty: this.qty() });
    this.ui.notifySuccess(this.transloco.translate('menu.added', { name: this.transloco.translate(`menu.items.${it.slug}.name`) }));
    this.ui.openCartDrawer();
  }

  configure(item: MenuItem) {
    this.configItem.set(item);
    this.modalOpen.set(true);
  }
}
