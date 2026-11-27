import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { CartService } from '../../core/services/cart.service';
import { ShopService } from '../../core/services/shop.service';
import { UiService } from '../../core/services/ui.service';
import { formatCurrency } from '../../lib/format';
import { describeConfig } from '../../lib/cartLabels';
import type { CartItem, OrderType } from '../../data/types';
import { QuantityStepperComponent } from '../../components/ui/quantity-stepper.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { IconComponent } from '../../components/ui/icon-base.component';

@Component({
  selector: 'app-cart-page',
  standalone: true,
  imports: [RouterLink, FormsModule, TranslocoModule, QuantityStepperComponent, EmptyStateComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (cart.items().length === 0) {
        <div class="mx-auto max-w-3xl px-4 py-20">
          <app-empty-state icon="cart" [title]="t('cart.empty')" [description]="t('cart.emptyDesc')">
            <a routerLink="/cardapio" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
              {{ t('cart.browseMenu') }}
            </a>
          </app-empty-state>
        </div>
      } @else {
        <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <h1 class="mb-6 text-title-sm font-bold text-heading">{{ t('cart.title') }}</h1>

          <div class="grid gap-6 lg:grid-cols-[1fr_360px]">
            <!-- Items -->
            <div class="space-y-4">
              <!-- Order type toggle -->
              <div class="surface-card flex gap-2 rounded-2xl border p-2">
                @for (type of types; track type) {
                  <button
                    type="button"
                    (click)="cart.setOrderType(type)"
                    [class]="
                      'flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ' +
                      (cart.orderType() === type ? 'bg-brand-500 text-white' : 'text-body hover:bg-gray-50 dark:hover:bg-gray-800')
                    "
                  >
                    <app-icon [name]="type === 'retirada' ? 'shopping-bag' : 'utensils'" [size]="16" />
                    {{ t('orderType.' + type) }}
                  </button>
                }
              </div>

              @for (item of cart.items(); track item.id) {
                <div class="surface-card flex gap-4 rounded-2xl border p-4">
                  <a [routerLink]="['/item', item.slug]" class="shrink-0">
                    <img [src]="item.image" [alt]="t('menu.items.' + item.nameKey + '.name')" class="h-24 w-24 rounded-xl border border-themed object-cover" />
                  </a>
                  <div class="flex flex-1 flex-col">
                    <div class="flex justify-between gap-2">
                      <a [routerLink]="['/item', item.slug]" class="font-semibold text-heading hover:text-brand-600">
                        {{ t('menu.items.' + item.nameKey + '.name') }}
                      </a>
                      <button type="button" (click)="cart.removeItem(item.id)" class="text-gray-400 hover:text-error-500" [attr.aria-label]="t('common.delete')">
                        <app-icon name="trash" [size]="18" />
                      </button>
                    </div>
                    @if (config(item)) { <p class="mt-0.5 text-xs text-muted">+ {{ config(item) }}</p> }
                    @if (item.note) { <p class="text-xs italic text-muted">“{{ item.note }}”</p> }
                    <div class="mt-auto flex items-center justify-between pt-3">
                      <app-quantity-stepper [value]="item.qty" (changed)="cart.setQty(item.id, $event)" [min]="1" [max]="20" />
                      <span class="font-semibold text-heading">{{ price(item.unitPrice * item.qty, lang) }}</span>
                    </div>
                  </div>
                </div>
              }
            </div>

            <!-- Summary -->
            <aside class="surface-card h-fit rounded-2xl border p-6">
              <h2 class="text-lg font-semibold text-heading">{{ t('cart.summary') }}</h2>

              <div class="mt-4">
                <label for="customer" class="mb-1.5 block text-sm font-medium text-heading">{{ t('cart.customerName') }}</label>
                <input
                  id="customer"
                  name="customer"
                  [(ngModel)]="customer"
                  [placeholder]="t('cart.customerPlaceholder')"
                  class="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body placeholder:text-muted"
                />
                <p class="mt-1.5 text-xs text-muted">{{ t('cart.customerHint') }}</p>
              </div>

              <dl class="mt-5 space-y-2.5 border-t border-themed pt-4 text-sm">
                <div class="flex justify-between">
                  <dt class="text-muted">{{ t('orderType.' + cart.orderType()) }}</dt>
                  <dd class="font-medium text-heading">{{ cart.orderType() === 'retirada' ? t('cart.pickupNote') : t('cart.counterNote') }}</dd>
                </div>
              </dl>

              <div class="mt-4 flex items-center justify-between border-t border-themed pt-4">
                <span class="text-base font-semibold text-heading">{{ t('cart.total') }}</span>
                <span class="text-xl font-bold text-heading">{{ price(cart.total(), lang) }}</span>
              </div>

              <button
                type="button"
                (click)="handlePlaceOrder()"
                [disabled]="submitting()"
                class="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60"
              >
                {{ t('cart.placeOrder') }} <app-icon name="arrow-right" [size]="18" />
              </button>
              <a routerLink="/cardapio" class="mt-2 flex h-11 items-center justify-center rounded-xl text-sm font-medium text-muted hover:text-heading">
                {{ t('cart.browseMenu') }}
              </a>
            </aside>
          </div>
        </div>
      }
    </ng-container>
  `,
})
export class CartPageComponent {
  cart = inject(CartService);
  private shop = inject(ShopService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private router = inject(Router);

  readonly types: OrderType[] = ['balcao', 'retirada'];
  customer = '';
  readonly submitting = signal(false);

  get lang() {
    return this.transloco.getActiveLang();
  }

  constructor() {
    usePageTitle('nav.cart');
  }

  config(item: CartItem) {
    return describeConfig((k, p) => this.transloco.translate(k, p), item.addOns);
  }

  price(value: number, lang: string) {
    return formatCurrency(value, lang);
  }

  handlePlaceOrder() {
    this.submitting.set(true);
    const order = this.shop.placeOrder({
      customer: this.customer.trim(),
      type: this.cart.orderType(),
      lines: this.cart.items(),
      total: this.cart.total(),
    });
    this.cart.setLastOrderCode(order.code);
    this.cart.clear();
    this.ui.notify(this.transloco.translate('cart.orderPlaced', { senha: order.senha }), 'success');
    this.router.navigate(['/pedido', order.code]);
  }
}
