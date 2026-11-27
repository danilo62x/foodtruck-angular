import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterSegment {
  active: string;
  options: FilterOption[];
}

/** Search input + optional segmented pill filters. Used by the orders queue. */
@Component({
  selector: 'app-filter-bar',
  standalone: true,
  imports: [FormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-3 lg:flex-row lg:items-center" *transloco="let t">
      <div class="relative flex-1">
        <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
          <app-icon name="search" [size]="18" />
        </span>
        <input
          type="search"
          [ngModel]="query"
          (ngModelChange)="queryChange.emit($event)"
          [placeholder]="searchPlaceholder || t('common.search')"
          class="h-11 w-full rounded-full border border-themed bg-gray-50 pl-11 pr-4 text-sm text-body placeholder:text-muted outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
        />
      </div>
      @for (seg of segments; track $index) {
        <div class="flex gap-1 rounded-lg border border-themed p-1">
          @for (opt of seg.options; track opt.value) {
            <button
              type="button"
              (click)="segmentChange.emit({ index: $index, value: opt.value })"
              [class]="
                'rounded-md px-3 py-1.5 text-sm font-medium transition ' +
                (seg.active === opt.value ? 'bg-brand-500 text-white' : 'text-body hover:bg-gray-50 dark:hover:bg-gray-800')
              "
            >
              {{ opt.label }}
            </button>
          }
        </div>
      }
    </div>
  `,
})
export class FilterBarComponent {
  @Input() query = '';
  @Input() searchPlaceholder?: string;
  @Input() segments: FilterSegment[] = [];
  @Output() queryChange = new EventEmitter<string>();
  @Output() segmentChange = new EventEmitter<{ index: number; value: string }>();
}
