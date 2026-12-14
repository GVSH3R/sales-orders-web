import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EMPTY, catchError, map, switchMap, tap } from 'rxjs';
import { describeApiError } from '../../core/api-error';
import { Page } from '../../core/models';
import { Banner } from '../../shared/banner';
import { Pagination } from '../../shared/pagination';
import { OrderCreateForm } from './order-create-form';
import { Order } from './order.models';
import { parseOrderListState } from './order-request.mapper';
import { OrdersService } from './orders.service';

const PAGE_SIZE = 10;

@Component({
  selector: 'app-order-list',
  imports: [ReactiveFormsModule, CurrencyPipe, RouterLink, OrderCreateForm, Banner, Pagination],
  templateUrl: './order-list.html',
  styleUrl: './order-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderList {
  private readonly ordersService = inject(OrdersService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  protected readonly pageSize = PAGE_SIZE;
  protected readonly result = signal<Page<Order> | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly filterForm = this.fb.nonNullable.group({
    createdFrom: [''],
    createdTo: [''],
  });

  constructor() {
    // One query pipeline for the list: page and filters come from the URL, and switchMap cancels
    // the previous request when the URL changes so a slow response cannot overwrite a newer one.
    this.route.queryParamMap
      .pipe(
        map(parseOrderListState),
        tap((state) => {
          this.loading.set(true);
          this.error.set(null);
          this.filterForm.reset(
            { createdFrom: state.createdFrom, createdTo: state.createdTo },
            { emitEvent: false },
          );
        }),
        switchMap((state) =>
          this.ordersService
            .list({
              page: state.page,
              size: PAGE_SIZE,
              createdFrom: state.createdFrom || undefined,
              createdTo: state.createdTo || undefined,
            })
            .pipe(
              catchError((err: unknown) => {
                this.error.set(describeApiError(err));
                this.loading.set(false);
                return EMPTY;
              }),
            ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((page) => {
        this.result.set(page);
        this.loading.set(false);
      });
  }

  protected onOrderCreated(order: Order): void {
    void this.router.navigate(['/orders', order.id], { state: { created: true } });
  }

  protected applyFilters(): void {
    const { createdFrom, createdTo } = this.filterForm.getRawValue();
    if (createdFrom && createdTo && createdFrom > createdTo) {
      this.error.set("The 'from' date cannot be after the 'to' date.");
      return;
    }
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { createdFrom: createdFrom || null, createdTo: createdTo || null, page: null },
      queryParamsHandling: 'merge',
    });
  }

  protected clearFilters(): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { createdFrom: null, createdTo: null, page: null },
      queryParamsHandling: 'merge',
    });
  }

  protected goToPage(page: number): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { page: page === 0 ? null : page },
      queryParamsHandling: 'merge',
    });
  }
}
