import { ChangeDetectionStrategy, Component, Input, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ShopService } from '../../core/services/shop.service';
import { formatCurrency, formatTime } from '../../lib/format';
import { describeLine } from '../../lib/cartLabels';
import type { Order, OrderLine } from '../../data/types';
import { OrderStatusTimelineComponent } from '../../components/foodtruck/order-status-timeline.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { IconComponent } from '../../components/ui/icon-base.component';

@Component({
  selector: 'app-track-order-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, OrderStatusTimelineComponent, EmptyStateComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (order(); as o) {
        <div class="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          <!-- Senha highlight -->
          <div class="surface-card mb-6 flex flex-col items-center gap-2 rounded-2xl border bg-gradient-to-br from-brand-50 to-white p-8 text-center dark:from-brand-500/10 dark:to-transparent">
            <p class="text-sm font-medium text-muted">{{ t('track.yourSenha') }}</p>
            <p class="text-title-xl font-bold text-brand-600 dark:text-brand-400">{{ o.senha }}</p>
            <p class="text-sm text-muted">{{ t('track.senhaHint') }}</p>
          </div>

          <div class="surface-card rounded-2xl border p-6 sm:p-8">
            <div class="flex flex-wrap items-center justify-between gap-3 border-b border-themed pb-5">
              <div>
                <p class="text-sm text-muted">{{ t('track.orderCode') }}</p>
                <h1 class="text-title-sm font-bold text-heading">{{ o.code }}</h1>
              </div>
              <div class="text-right">
                <p class="flex items-center gap-1.5 text-sm font-medium text-brand-600">
                  <app-icon name="clock" [size]="16" /> {{ t('track.eta', { min: o.etaMinutes }) }}
                </p>
                <p class="mt-0.5 text-xs text-muted">{{ time(o.createdAt, lang) }}</p>
              </div>
            </div>

            <div class="grid gap-8 pt-6 lg:grid-cols-2">
              <div>
                <h2 class="mb-5 text-base font-semibold text-heading">{{ t('track.statusTitle') }}</h2>
                <app-order-status-timeline [status]="o.status" />
              </div>

              <div>
                <h2 class="mb-4 text-base font-semibold text-heading">{{ t('track.itemsTitle') }}</h2>
                <ul class="space-y-3">
                  @for (line of o.lines; track $index) {
                    <li class="flex justify-between gap-3 text-sm">
                      <div>
                        <span class="font-medium text-heading">{{ line.qty }}× {{ t('menu.items.' + line.nameKey + '.name') }}</span>
                        @if (config(line)) { <span class="block text-xs text-muted">+ {{ config(line) }}</span> }
                        @if (line.note) { <span class="block text-xs italic text-muted">“{{ line.note }}”</span> }
                      </div>
                      <span class="font-medium text-heading">{{ price(line.unitPrice * line.qty, lang) }}</span>
                    </li>
                  }
                </ul>

                <div class="mt-5 flex items-center justify-between border-t border-themed pt-4 text-base">
                  <span class="font-semibold text-heading">{{ t('cart.total') }}</span>
                  <span class="font-bold text-heading">{{ price(o.total, lang) }}</span>
                </div>

                <div class="mt-5 space-y-1.5 rounded-xl bg-gray-50 p-4 text-sm dark:bg-gray-900/40">
                  <p class="flex items-center gap-2 text-muted">
                    <app-icon [name]="o.type === 'retirada' ? 'shopping-bag' : 'utensils'" [size]="15" /> {{ t('orderType.' + o.type) }}
                  </p>
                  <p class="flex items-center gap-2 text-muted"><app-icon name="user" [size]="15" /> {{ o.customer }}</p>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-6 text-center">
            <a routerLink="/cardapio" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('track.orderMore') }}</a>
          </div>
        </div>
      } @else {
        <div class="mx-auto max-w-3xl px-4 py-20">
          <app-empty-state icon="search" [title]="t('track.notFound')" [description]="t('track.notFoundDesc')">
            <a routerLink="/cardapio" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
              {{ t('nav.menu') }}
            </a>
          </app-empty-state>
        </div>
      }
    </ng-container>
  `,
})
export class TrackOrderPageComponent {
  private shop = inject(ShopService);
  private transloco = inject(TranslocoService);

  @Input() set code(v: string) {
    this._code.set(v);
  }
  private _code = signal('');

  get lang() {
    return this.transloco.getActiveLang();
  }

  readonly order = computed<Order | undefined>(() => this.shop.orders().find((o) => o.code === this._code()));

  constructor() {
    effect(() => {
      const code = this._code();
      const base = this.transloco.translate('track.title');
      document.title = `${code ? `${base} ${code}` : base} · Food Truck — Cardápio & Pedidos`;
    });
  }

  config(line: OrderLine) {
    return describeLine((k, p) => this.transloco.translate(k, p), line);
  }

  time(iso: string, lang: string) {
    return formatTime(iso, lang);
  }

  price(value: number, lang: string) {
    return formatCurrency(value, lang);
  }
}
