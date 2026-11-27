import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { AuthService } from '../../core/services/auth.service';
import { UiService } from '../../core/services/ui.service';
import { IconComponent } from '../../components/ui/icon-base.component';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [RouterLink, FormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="relative flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 via-white to-brand-100 px-4 py-10 dark:from-gray-900 dark:via-gray-dark dark:to-gray-900"
      *transloco="let t"
    >
      <div class="absolute inset-0 -z-10 overflow-hidden">
        <div class="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-500/10"></div>
        <div class="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-warning-100/60 blur-3xl dark:bg-brand-700/10"></div>
      </div>

      <div class="w-full max-w-md">
        <div class="mb-6 flex flex-col items-center">
          <a routerLink="/" class="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-theme-md">
            <app-icon name="truck" [size]="26" />
          </a>
          <h1 class="mt-5 text-title-sm font-bold text-heading">{{ t('auth.registerTitle') }}</h1>
          <p class="mt-2 text-center text-sm text-muted">{{ t('auth.registerSubtitle') }}</p>
        </div>

        <div class="surface-card rounded-2xl border p-6 shadow-theme-md md:p-8">
          <form (ngSubmit)="handleSubmit()" class="space-y-4">
            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="mb-2 block text-sm font-medium text-heading" for="name">{{ t('auth.name') }}</label>
                <input id="name" name="name" [(ngModel)]="name" class="focus-ring h-11 w-full rounded-lg border border-themed bg-gray-50 px-3 text-sm text-body dark:bg-gray-900" />
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-heading" for="truck">{{ t('auth.truckName') }}</label>
                <input id="truck" name="truck" [(ngModel)]="truck" class="focus-ring h-11 w-full rounded-lg border border-themed bg-gray-50 px-3 text-sm text-body dark:bg-gray-900" />
              </div>
            </div>
            <div>
              <label class="mb-2 block text-sm font-medium text-heading" for="email">{{ t('auth.email') }}</label>
              <input id="email" name="email" type="email" required [(ngModel)]="email" placeholder="seu@email.com" class="focus-ring h-11 w-full rounded-lg border border-themed bg-gray-50 px-3 text-sm text-body dark:bg-gray-900" />
            </div>
            <div>
              <label class="mb-2 block text-sm font-medium text-heading" for="password">{{ t('auth.password') }}</label>
              <input id="password" name="password" type="password" required [(ngModel)]="password" placeholder="••••••••" class="focus-ring h-11 w-full rounded-lg border border-themed bg-gray-50 px-3 text-sm text-body dark:bg-gray-900" />
            </div>
            <button
              type="submit"
              [disabled]="loading()"
              class="flex h-11 w-full items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 focus-ring disabled:opacity-60"
            >
              {{ loading() ? t('auth.loggingIn') : t('auth.registerCta') }}
            </button>
          </form>

          <p class="mt-5 text-center text-sm text-muted">
            {{ t('auth.haveAccount') }}
            <a routerLink="/login" class="font-medium text-brand-600 hover:text-brand-700">{{ t('auth.loginCta') }}</a>
          </p>
        </div>
      </div>
    </div>
  `,
})
export class RegisterPageComponent {
  private auth = inject(AuthService);
  private ui = inject(UiService);
  private router = inject(Router);
  private transloco = inject(TranslocoService);

  name = '';
  truck = '';
  email = '';
  password = '';
  readonly loading = signal(false);

  constructor() {
    usePageTitle('auth.registerTitle');
  }

  async handleSubmit() {
    this.loading.set(true);
    const ok = await this.auth.login(this.email, this.password);
    this.loading.set(false);
    if (!ok) return;
    this.auth.updateProfile({ name: this.name || undefined, truck: this.truck || undefined });
    this.ui.notifySuccess(this.transloco.translate('auth.registerSuccess'));
    this.router.navigate(['/app']);
  }
}
