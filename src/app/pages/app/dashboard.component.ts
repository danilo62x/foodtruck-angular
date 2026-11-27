import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ApexOptions } from 'apexcharts';
import { usePageTitle } from '../../core/page-title';
import { AuthService } from '../../core/services/auth.service';
import { ShopService } from '../../core/services/shop.service';
import { bestSellers, computeMetrics, salesByHour, todayLocation } from '../../data/query';
import { formatCurrency, formatCompact, formatTime } from '../../lib/format';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { KpiCardComponent } from '../../components/foodtruck/kpi-card.component';
import { ApexChartComponent } from '../../components/ui/apex-chart.component';
import { StatusPillComponent } from '../../components/foodtruck/status-pill.component';
import { IconComponent } from '../../components/ui/icon-base.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, PageHeaderComponent, KpiCardComponent, ApexChartComponent, StatusPillComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('dashboard.title')" [subtitle]="t('dashboard.welcome', { name: auth.user()?.name ?? '' })" />

      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <app-kpi-card [title]="t('dashboard.kpis.orders')" [value]="metrics().ordersToday" icon="inbox" accent="info" trend="up" trendValue="11%" />
        <app-kpi-card [title]="t('dashboard.kpis.sales')" [value]="price(metrics().salesToday, lang)" icon="dollar" accent="brand" trend="up" trendValue="9%" />
        <app-kpi-card [title]="t('dashboard.kpis.avgTicket')" [value]="price(metrics().avgTicket, lang)" icon="ticket" accent="success" trend="up" trendValue="4%" />
        <app-kpi-card [title]="t('dashboard.kpis.queue')" [value]="metrics().queue" icon="flame" accent="warning" [hint]="t('dashboard.kpis.queueHint')" />
      </div>

      <!-- Where the truck is today -->
      <div class="mt-5 surface-card flex flex-wrap items-center gap-4 rounded-2xl border p-5">
        <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <app-icon name="map-pin" [size]="22" />
        </span>
        <div class="flex-1">
          <p class="text-xs font-medium uppercase tracking-wide text-muted">{{ t('dashboard.todayLocation') }}</p>
          <p class="text-sm font-semibold text-heading">{{ today().place }} · {{ today().area }}</p>
        </div>
        <p class="text-sm text-muted">{{ t('days.' + today().day) }} · {{ today().from }} – {{ today().to }}</p>
        <a routerLink="/app/localizacao" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.edit') }}</a>
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.salesTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart
              type="area"
              [height]="300"
              [series]="[
                { name: t('dashboard.salesLegend'), data: hours.sales },
                { name: t('dashboard.ordersLegend'), data: hours.orders }
              ]"
              [options]="salesOptions(lang)"
            />
          </div>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.topTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart
              type="bar"
              [height]="300"
              [series]="[{ name: t('dashboard.soldLegend'), data: topSold }]"
              [options]="topOptions()"
            />
          </div>
        </div>
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-heading">{{ t('dashboard.recentOrders') }}</h3>
            <a routerLink="/app/pedidos" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</a>
          </div>
          <div class="mt-4 overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead>
                <tr class="border-b border-themed text-muted">
                  <th class="pb-2 pr-4 font-medium">{{ t('kds.columns.senha') }}</th>
                  <th class="pb-2 pr-4 font-medium">{{ t('kds.columns.code') }}</th>
                  <th class="pb-2 pr-4 font-medium">{{ t('kds.columns.customer') }}</th>
                  <th class="pb-2 pr-4 font-medium">{{ t('kds.columns.status') }}</th>
                  <th class="pb-2 pr-4 font-medium">{{ t('kds.columns.time') }}</th>
                  <th class="pb-2 text-right font-medium">{{ t('kds.columns.total') }}</th>
                </tr>
              </thead>
              <tbody>
                @for (o of recent(); track o.code) {
                  <tr class="border-b border-themed last:border-0">
                    <td class="py-3 pr-4 font-bold text-brand-600">{{ o.senha }}</td>
                    <td class="py-3 pr-4 font-medium text-heading">{{ o.code }}</td>
                    <td class="py-3 pr-4 text-muted">{{ o.customer }}</td>
                    <td class="py-3 pr-4"><app-status-pill [status]="o.status" size="sm" /></td>
                    <td class="py-3 pr-4 text-muted">{{ time(o.createdAt, lang) }}</td>
                    <td class="py-3 text-right font-semibold text-heading">{{ price(o.total, lang) }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.topRanking') }}</h3>
          <ul class="mt-4 space-y-4">
            @for (item of topItems; track item.itemId; let i = $index) {
              <li class="flex items-center gap-3">
                <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-600 dark:bg-brand-500/15">{{ i + 1 }}</span>
                <div class="flex-1">
                  <p class="text-sm font-medium text-heading">{{ t('menu.items.' + item.nameKey + '.name') }}</p>
                  <p class="text-xs text-muted">{{ t('dashboard.unitsSold', { count: item.sold }) }}</p>
                </div>
                <span class="text-sm font-semibold text-brand-600 dark:text-brand-400">{{ compact(item.revenue, lang) }}</span>
              </li>
            }
          </ul>
        </div>
      </div>
    </ng-container>
  `,
})
export class DashboardPageComponent {
  auth = inject(AuthService);
  private shop = inject(ShopService);
  private transloco = inject(TranslocoService);

  get lang() {
    return this.transloco.getActiveLang();
  }

  readonly hours = salesByHour();
  readonly topItems = bestSellers();
  readonly topSold = this.topItems.map((i) => i.sold);

  readonly metrics = computed(() => computeMetrics(this.shop.orders()));
  readonly today = computed(() => todayLocation(this.shop.stops()));
  readonly recent = computed(() =>
    [...this.shop.orders()].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 6)
  );

  constructor() {
    usePageTitle('dashboard.title');
  }

  salesOptions(lang: string): ApexOptions {
    return {
      chart: { type: 'area' },
      xaxis: { categories: this.hours.hours },
      yaxis: { labels: { formatter: (v: number) => formatCompact(v, lang) } },
      fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
      legend: { show: true, position: 'top' },
      colors: ['#465fff', '#f79009'],
    };
  }

  topOptions(): ApexOptions {
    return {
      chart: { type: 'bar' },
      plotOptions: { bar: { horizontal: true, borderRadius: 4, distributed: true, barHeight: '62%' } },
      xaxis: { categories: this.topItems.map((i) => this.transloco.translate<string>(`menu.items.${i.nameKey}.name`)) },
      colors: ['#465fff', '#12b76a', '#f79009', '#0ba5ec', '#f04438'],
      legend: { show: false },
      dataLabels: { enabled: true },
    };
  }

  price(value: number, lang: string) {
    return formatCurrency(value, lang);
  }
  compact(value: number, lang: string) {
    return formatCompact(value, lang);
  }
  time(iso: string, lang: string) {
    return formatTime(iso, lang);
  }
}
