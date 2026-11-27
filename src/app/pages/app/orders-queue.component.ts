import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { ShopService } from '../../core/services/shop.service';
import { UiService } from '../../core/services/ui.service';
import { filterOrders, ordersByStatus } from '../../data/query';
import { ORDER_FLOW, STATUS_META } from '../../data/orders';
import type { Order, OrderStatus, OrderType } from '../../data/types';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { OrderCardComponent } from '../../components/foodtruck/order-card.component';
import { FilterBarComponent, type FilterSegment } from '../../components/foodtruck/filter-bar.component';
import { IconComponent } from '../../components/ui/icon-base.component';

@Component({
  selector: 'app-orders-queue-page',
  standalone: true,
  imports: [TranslocoModule, PageHeaderComponent, OrderCardComponent, FilterBarComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('kds.title')" [subtitle]="t('kds.subtitle')" />

      <div class="mb-5">
        <app-filter-bar
          [query]="query()"
          (queryChange)="query.set($event)"
          [searchPlaceholder]="t('kds.searchPlaceholder')"
          [segments]="segments()"
          (segmentChange)="onSegment($event)"
        />
      </div>

      <div class="flex gap-4 overflow-x-auto pb-4">
        @for (status of columns; track status) {
          @let list = grouped()[status];
          @let meta = statusMeta(status);
          <div class="flex w-80 shrink-0 flex-col rounded-2xl border border-themed surface-card p-3">
            <div class="mb-3 flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="flex h-7 w-7 items-center justify-center rounded-lg" [style.backgroundColor]="meta.color + '1a'" [style.color]="meta.color">
                  <app-icon [name]="meta.icon" [size]="15" />
                </span>
                <span class="text-sm font-semibold text-heading">{{ t('orderStatus.' + status) }}</span>
              </div>
              <span class="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-muted dark:bg-gray-800">{{ list.length }}</span>
            </div>

            <div class="flex flex-1 flex-col gap-3 overflow-y-auto no-scrollbar" style="min-height: 80px">
              @for (order of list; track order.code) {
                <app-order-card [order]="order" (advance)="handleAdvance($event)" (call)="handleCall($event)" />
              }
              @if (list.length === 0) {
                <div class="flex flex-1 items-center justify-center rounded-xl border border-dashed border-themed py-8 text-xs text-muted">
                  {{ t('kds.emptyColumn') }}
                </div>
              }
            </div>
          </div>
        }
      </div>
    </ng-container>
  `,
})
export class OrdersQueuePageComponent {
  private shop = inject(ShopService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly columns = ORDER_FLOW;
  readonly query = signal('');
  readonly typeFilter = signal<OrderType | 'all'>('all');

  readonly grouped = computed(() => {
    const filtered = filterOrders(this.shop.orders(), { query: this.query(), type: this.typeFilter() });
    return ordersByStatus(filtered);
  });

  readonly segments = computed<FilterSegment[]>(() => [
    {
      active: this.typeFilter(),
      options: [
        { value: 'all', label: this.transloco.translate('kds.allTypes') },
        { value: 'balcao', label: this.transloco.translate('orderType.balcao') },
        { value: 'retirada', label: this.transloco.translate('orderType.retirada') },
      ],
    },
  ]);

  constructor() {
    usePageTitle('kds.title');
  }

  statusMeta(status: OrderStatus) {
    return STATUS_META[status];
  }

  onSegment(e: { index: number; value: string }) {
    this.typeFilter.set(e.value as OrderType | 'all');
  }

  handleAdvance(code: string) {
    this.shop.advanceOrderStatus(code);
    this.ui.notifySuccess(this.transloco.translate('kds.advanced', { code }));
  }

  handleCall(order: Order) {
    this.ui.notifySuccess(this.transloco.translate('kds.called', { senha: order.senha }));
  }
}
