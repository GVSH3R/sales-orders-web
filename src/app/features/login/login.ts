import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { describeApiError } from '../../core/api-error';
import { AuthService } from '../../core/auth.service';
import { notBlankValidator } from '../../core/validators';
import { Banner } from '../../shared/banner';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, Banner],
  templateUrl: './login.html',
  styleUrl: './login.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  protected readonly form = this.fb.nonNullable.group({
    username: ['', [notBlankValidator, Validators.maxLength(100)]],
  });
  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);

  protected async submit(): Promise<void> {
    if (this.submitting()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.error.set(null);
    try {
      await this.auth.login(this.form.getRawValue().username.trim());
      await this.router.navigateByUrl('/orders');
    } catch (err) {
      this.error.set(describeApiError(err));
    } finally {
      this.submitting.set(false);
    }
  }
}
