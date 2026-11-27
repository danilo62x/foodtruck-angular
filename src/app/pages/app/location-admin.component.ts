import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { ShopService } from '../../core/services/shop.service';
import { UiService } from '../../core/services/ui.service';
import { todayLocation } from '../../data/query';
import type { TruckStop } from '../../data/types';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { FormFieldComponent } from '../../components/ui/form-field.component';
import { IconComponent } from '../../components/ui/icon-base.component';

@Component({
  selector: 'app-location-admin-page',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule, PageHeaderComponent, ModalComponent, FormFieldComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('locationAdmin.title')" [subtitle]="t('locationAdmin.subtitle')" />

      <div class="overflow-hidden rounded-2xl border border-themed surface-card">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead>
              <tr class="border-b border-themed text-muted">
                <th class="px-5 py-3 font-medium">{{ t('locationAdmin.columns.day') }}</th>
                <th class="px-5 py-3 font-medium">{{ t('locationAdmin.columns.place') }}</th>
                <th class="px-5 py-3 font-medium">{{ t('locationAdmin.columns.area') }}</th>
                <th class="px-5 py-3 font-medium">{{ t('locationAdmin.columns.hours') }}</th>
                <th class="px-5 py-3 text-right font-medium">{{ t('manage.columns.actions') }}</th>
              </tr>
            </thead>
            <tbody>
              @for (stop of shop.stops(); track stop.id) {
                <tr class="border-b border-themed last:border-0">
                  <td class="px-5 py-3">
                    <span class="flex items-center gap-2 font-medium text-heading">
                      {{ t('days.' + stop.day) }}
                      @if (stop.id === today().id) {
                        <span class="rounded-full bg-brand-500 px-2 py-0.5 text-[10px] font-semibold uppercase text-white">{{ t('location.today') }}</span>
                      }
                    </span>
                  </td>
                  <td class="px-5 py-3 text-heading">{{ stop.place }}</td>
                  <td class="px-5 py-3 text-muted">{{ stop.area }}</td>
                  <td class="px-5 py-3 text-muted">{{ stop.from }} – {{ stop.to }}</td>
                  <td class="px-5 py-3 text-right">
                    <button type="button" (click)="openEdit(stop)" class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800" [attr.aria-label]="t('common.edit')">
                      <app-icon name="edit" [size]="16" />
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <app-modal [open]="editing() !== null" (closed)="editing.set(null)" [title]="editingTitle()">
        @if (editing()) {
          <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
            <app-form-field [control]="form.controls.place" name="place" [label]="t('locationAdmin.columns.place')" />
            <app-form-field [control]="form.controls.area" name="area" [label]="t('locationAdmin.columns.area')" />
            <div class="grid grid-cols-2 gap-4">
              <app-form-field [control]="form.controls.from" name="from" [label]="t('locationAdmin.from')" />
              <app-form-field [control]="form.controls.to" name="to" [label]="t('locationAdmin.to')" />
            </div>
            <app-form-field [control]="form.controls.mapLabel" name="mapLabel" [label]="t('locationAdmin.mapLabel')" />
            <div class="flex justify-end gap-2 pt-2">
              <button type="button" (click)="editing.set(null)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                {{ t('common.cancel') }}
              </button>
              <button type="submit" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
                {{ t('common.save') }}
              </button>
            </div>
          </form>
        }
      </app-modal>
    </ng-container>
  `,
})
export class LocationAdminPageComponent {
  shop = inject(ShopService);
  private ui = inject(UiService);
  private fb = inject(FormBuilder);
  private transloco = inject(TranslocoService);

  readonly today = computed(() => todayLocation(this.shop.stops()));
  readonly editing = signal<TruckStop | null>(null);

  readonly form = this.fb.group({
    place: [''],
    area: [''],
    from: [''],
    to: [''],
    mapLabel: [''],
  });

  readonly editingTitle = computed(() => {
    const e = this.editing();
    return e ? this.transloco.translate('locationAdmin.editTitle', { day: this.transloco.translate(`days.${e.day}`) }) : '';
  });

  constructor() {
    usePageTitle('locationAdmin.title');
  }

  openEdit(stop: TruckStop) {
    this.editing.set(stop);
    this.form.reset({ place: stop.place, area: stop.area, from: stop.from, to: stop.to, mapLabel: stop.mapLabel });
  }

  submit() {
    const e = this.editing();
    if (!e) return;
    this.shop.updateStop(e.id, this.form.getRawValue() as Partial<TruckStop>);
    this.ui.notifySuccess(this.transloco.translate('locationAdmin.saved'));
    this.editing.set(null);
  }
}
