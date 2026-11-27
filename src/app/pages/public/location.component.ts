import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { ShopService } from '../../core/services/shop.service';
import { todayLocation } from '../../data/query';
import { LocationCardComponent } from '../../components/foodtruck/location-card.component';
import { IconComponent } from '../../components/ui/icon-base.component';

@Component({
  selector: 'app-location-page',
  standalone: true,
  imports: [TranslocoModule, LocationCardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mb-8 text-center">
        <span class="inline-flex items-center gap-2 rounded-full bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-600 dark:text-brand-400">
          <app-icon name="truck" [size]="14" /> {{ t('location.badge') }}
        </span>
        <h1 class="mt-4 text-title-sm font-bold text-heading">{{ t('location.title') }}</h1>
        <p class="mt-2 text-sm text-muted">{{ t('location.subtitle') }}</p>
      </div>

      <!-- Today highlight + static map -->
      <div class="grid gap-6 lg:grid-cols-2">
        <app-location-card [stop]="today()" [today]="true" />
        <div class="surface-card relative flex min-h-56 items-center justify-center overflow-hidden rounded-2xl border">
          <div class="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(70,95,255,0.12),transparent_55%),radial-gradient(circle_at_70%_70%,rgba(247,144,9,0.12),transparent_55%)]"></div>
          <div class="relative flex flex-col items-center gap-2 text-center">
            <span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-theme-md">
              <app-icon name="map-pin" [size]="26" />
            </span>
            <p class="text-sm font-semibold text-heading">{{ today().place }}</p>
            <p class="text-xs text-muted">{{ today().mapLabel }}</p>
            <a href="#" class="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:text-brand-700">
              <app-icon name="link" [size]="13" /> {{ t('location.openMap') }}
            </a>
          </div>
        </div>
      </div>

      <!-- Weekly schedule -->
      <section class="mt-12">
        <h2 class="mb-5 text-lg font-bold text-heading">{{ t('location.weekTitle') }}</h2>
        <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          @for (stop of stops(); track stop.id) {
            <app-location-card [stop]="stop" [today]="stop.id === today().id" />
          }
        </div>
      </section>
    </div>
  `,
})
export class LocationPageComponent {
  private shop = inject(ShopService);

  readonly stops = this.shop.stops;
  readonly today = computed(() => todayLocation(this.shop.stops()));

  constructor() {
    usePageTitle('nav.location');
  }
}
