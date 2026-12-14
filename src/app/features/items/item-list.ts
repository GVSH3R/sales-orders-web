import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  EMPTY,
  Subject,
  catchError,
  combineLatest,
  firstValueFrom,
  map,
  startWith,
  switchMap,
  tap,
} from 'rxjs';
import { describeApiError } from '../../core/api-error';
import { Page } from '../../core/models';
import { nonNegativeNumberValidator, notBlankValidator } from '../../core/validators';
import { Banner } from '../../shared/banner';
import { Pagination } from '../../shared/pagination';
import { Item } from './item.models';
import { ItemsService } from './items.service';

const PAGE_SIZE = 10;
const MAX_PRICE = 9999999999.99;

@Component({
  selector: 'app-item-list',
  imports: [ReactiveFormsModule, CurrencyPipe, Banner, Pagination],
  templateUrl: './item-list.html',
  styleUrl: './item-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ItemList {
  private readonly itemsService = inject(ItemsService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly reload$ = new Subject<void>();

  protected readonly pageSize = PAGE_SIZE;
  protected readonly result = signal<Page<Item> | null>(null);
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly notice = signal<string | null>(null);
  protected readonly editingId = signal<number | null>(null);

  protected readonly createForm = this.fb.nonNullable.group({
    name: ['', [notBlankValidator, Validators.maxLength(200)]],
    price: [0, [nonNegativeNumberValidator, Validators.max(MAX_PRICE)]],
  });

  protected readonly priceForm = this.fb.nonNullable.group({
    price: [0, [nonNegativeNumberValidator, Validators.max(MAX_PRICE)]],
  });

  constructor() {
    const page$ = this.route.queryParamMap.pipe(
      map((params) => {
        const page = Number.parseInt(params.get('page') ?? '0', 10);
        return Number.isFinite(page) && page > 0 ? page : 0;
      }),
    );

    combineLatest([page$, this.reload$.pipe(startWith(undefined))])
      .pipe(
        tap(() => {
          this.loading.set(true);
          this.error.set(null);
        }),
        switchMap(([page]) =>
          this.itemsService.list(page, PAGE_SIZE).pipe(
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

  protected goToPage(page: number): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { page: page === 0 ? null : page },
      queryParamsHandling: 'merge',
    });
  }

  protected async create(): Promise<void> {
    if (this.saving()) {
      return;
    }
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    const { name, price } = this.createForm.getRawValue();
    this.saving.set(true);
    this.error.set(null);
    this.notice.set(null);
    try {
      const item = await firstValueFrom(this.itemsService.create(name.trim(), price));
      this.createForm.reset({ name: '', price: 0 });
      this.notice.set(`Created "${item.name}".`);
      this.reload$.next();
    } catch (err) {
      this.error.set(describeApiError(err));
    } finally {
      this.saving.set(false);
    }
  }

  protected startEdit(item: Item): void {
    this.editingId.set(item.id);
    this.priceForm.reset({ price: item.price });
  }

  protected cancelEdit(): void {
    this.editingId.set(null);
  }

  protected async savePrice(item: Item): Promise<void> {
    if (this.saving()) {
      return;
    }
    if (this.priceForm.invalid) {
      this.priceForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set(null);
    this.notice.set(null);
    try {
      const updated = await firstValueFrom(
        this.itemsService.updatePrice(item.id, this.priceForm.getRawValue().price),
      );
      this.editingId.set(null);
      this.notice.set(`"${updated.name}" now costs ${updated.price}.`);
      this.reload$.next();
    } catch (err) {
      this.error.set(describeApiError(err));
    } finally {
      this.saving.set(false);
    }
  }
}
