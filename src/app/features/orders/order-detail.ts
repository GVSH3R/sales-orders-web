import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EMPTY, catchError, firstValueFrom, map, switchMap, tap } from 'rxjs';
import { describeApiError } from '../../core/api-error';
import { Banner } from '../../shared/banner';
import { Order } from './order.models';
import { parseOrderId } from './order-request.mapper';
import { OrdersService } from './orders.service';

@Component({
  selector: 'app-order-detail',
  imports: [CurrencyPipe, RouterLink, Banner],
  templateUrl: './order-detail.html',
  styleUrl: './order-detail.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly ordersService = inject(OrdersService);

  protected readonly order = signal<Order | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly cancelling = signal(false);
  protected readonly confirmingCancel = signal(false);
  protected readonly notice = signal<string | null>(null);

  constructor() {
    let showCreatedBanner = history.state?.created === true;

    this.route.paramMap
      .pipe(
        map((params) => parseOrderId(params.get('id'))),
        tap(() => {
          this.order.set(null);
          this.loading.set(true);
          this.error.set(null);
          this.confirmingCancel.set(false);
          this.notice.set(null);
        }),
        switchMap((id) => {
          if (id === null) {
            this.error.set('Invalid order ID.');
            this.loading.set(false);
            return EMPTY;
          }
          return this.ordersService.get(id).pipe(
            catchError((err: unknown) => {
              this.error.set(describeApiError(err));
              this.loading.set(false);
              return EMPTY;
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((order) => {
        this.order.set(order);
        if (showCreatedBanner) {
          this.notice.set(`Order #${order.id} created.`);
          showCreatedBanner = false;
        }
        this.loading.set(false);
      });
  }

  protected requestCancel(): void {
    this.confirmingCancel.set(true);
  }

  protected abortCancel(): void {
    this.confirmingCancel.set(false);
  }

  protected async confirmCancel(): Promise<void> {
    const current = this.order();
    if (!current || this.cancelling()) {
      return;
    }

    this.cancelling.set(true);
    this.error.set(null);
    this.notice.set(null);
    try {
      const cancelled = await firstValueFrom(this.ordersService.cancel(current.id));
      this.order.set(cancelled);
      this.confirmingCancel.set(false);
      this.notice.set(`Order #${cancelled.id} cancelled.`);
    } catch (err) {
      this.error.set(describeApiError(err));
    } finally {
      this.cancelling.set(false);
    }
  }
}
