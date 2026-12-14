import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type BannerVariant = 'error' | 'warning' | 'success';

@Component({
  selector: 'app-banner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (message(); as text) {
      <p
        class="banner"
        [class.error]="variant() === 'error'"
        [class.warning]="variant() === 'warning'"
        [class.success]="variant() === 'success'"
        [attr.role]="effectiveRole()"
      >
        {{ text }}
      </p>
    }
  `,
  styles: `
    :host {
      display: block;
    }

    .banner {
      padding: 10px 14px;
      border-radius: 8px;
      margin: 0 0 16px;
      font-size: 0.95rem;
    }

    .banner.error {
      background: #fef2f2;
      color: var(--danger);
      border: 1px solid #fecaca;
    }

    .banner.warning {
      background: #fffbeb;
      color: #92400e;
      border: 1px solid #fde68a;
    }

    .banner.success {
      background: #ecfdf5;
      color: var(--success);
      border: 1px solid #a7f3d0;
    }
  `,
})
export class Banner {
  readonly variant = input<BannerVariant>('error');
  readonly message = input<string | null>(null);
  readonly role = input<'alert' | 'status' | undefined>(undefined);

  protected readonly effectiveRole = computed(
    () => this.role() ?? (this.variant() === 'success' ? 'status' : 'alert'),
  );
}
