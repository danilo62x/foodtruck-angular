import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { TruckStop } from '../../data/types';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-location-card',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [class]="
        'surface-card rounded-2xl border p-5 transition ' +
        (today ? 'border-brand-500 ring-2 ring-brand-500/15' : 'hover:shadow-theme-md')
      "
      *transloco="let t"
    >
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-3">
          <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <app-icon name="map-pin" [size]="22" />
          </span>
          <div>
            <p class="text-xs font-medium uppercase tracking-wide text-muted">{{ t('days.' + stop.day) }}</p>
            <h3 class="text-sm font-semibold text-heading">{{ stop.place }}</h3>
          </div>
        </div>
        @if (today) {
          <span class="rounded-full bg-brand-500 px-2.5 py-1 text-[10px] font-semibold uppercase text-white">
            {{ t('location.today') }}
          </span>
        }
      </div>

      <ul class="mt-4 space-y-1.5 text-sm text-muted">
        <li class="flex items-center gap-2">
          <app-icon name="map-pin" [size]="15" /> {{ stop.area }}
        </li>
        <li class="flex items-center gap-2">
          <app-icon name="clock" [size]="15" /> {{ stop.from }} – {{ stop.to }}
        </li>
        <li class="flex items-center gap-2">
          <app-icon name="truck" [size]="15" /> {{ stop.mapLabel }}
        </li>
      </ul>
    </div>
  `,
})
export class LocationCardComponent {
  @Input({ required: true }) stop!: TruckStop;
  /** Highlight as today's stop. */
  @Input() today = false;
}
