import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { describeApiError } from '../../core/api-error';
import { createIdempotencyKey } from '../../core/idempotency';
import { notBlankValidator, positiveIntegerValidator } from '../../core/validators';
import { Banner } from '../../shared/banner';
import { Item } from '../items/item.models';
import { ItemsService } from '../items/items.service';
import { Order } from './order.models';
import { getLineError, hasInvalidLines, toCreateOrderRequest } from './order-request.mapper';
import { OrdersService } from './orders.service';

const CATALOG_PAGE_SIZE = 100;

@Component({
  selector: 'app-order-create-form',
  imports: [ReactiveFormsModule, CurrencyPipe, Banner],
  templateUrl: './order-create-form.html',
  styleUrl: './order-create-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderCreateForm implements OnInit {
  private readonly ordersService = inject(OrdersService);
  private readonly itemsService = inject(ItemsService);
  private readonly fb = inject(FormBuilder);

  readonly created = output<Order>();

  protected readonly catalog = signal<Item[]>([]);
  protected readonly catalogTruncated = signal(false);
  protected readonly catalogError = signal<string | null>(null);
  protected readonly submitting = signal(false);
  protected readonly submitted = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    customerName: ['', [notBlankValidator, Validators.maxLength(200)]],
    lines: this.fb.nonNullable.array([this.newLine()]),
  });

  // Reused on retries after a network failure, so the server returns the same order instead of a
  // duplicate. Cleared when the form changes, because a new payload needs a new key.
  private pendingKey: string | null = null;

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.pendingKey = null;
    });
  }

  protected get lines() {
    return this.form.controls.lines;
  }

  ngOnInit(): void {
    void this.loadCatalog();
  }

  protected addLine(): void {
    this.lines.push(this.newLine());
  }

  protected removeLine(index: number): void {
    if (this.lines.length > 1) {
      this.lines.removeAt(index);
    }
  }

  protected lineIsCatalog(index: number): boolean {
    return this.lines.at(index).controls.source.value === 'catalog';
  }

  protected lineError(index: number): string | null {
    const group = this.lines.at(index);
    if (!this.submitted() && !group.touched) {
      return null;
    }
    return getLineError(group.getRawValue());
  }

  protected async submit(): Promise<void> {
    if (this.submitting()) {
      return;
    }
    this.error.set(null);
    this.submitted.set(true);

    if (this.form.invalid || hasInvalidLines(this.form.getRawValue().lines)) {
      this.form.markAllAsTouched();
      this.error.set('Fix the highlighted fields before submitting.');
      return;
    }

    this.pendingKey ??= createIdempotencyKey();
    this.submitting.set(true);
    try {
      const order = await firstValueFrom(
        this.ordersService.create(toCreateOrderRequest(this.form.getRawValue()), this.pendingKey),
      );
      this.pendingKey = null;
      this.submitted.set(false);
      this.resetForm();
      this.created.emit(order);
    } catch (err) {
      this.error.set(describeApiError(err));
    } finally {
      this.submitting.set(false);
    }
  }

  private async loadCatalog(): Promise<void> {
    this.catalogError.set(null);
    try {
      const page = await firstValueFrom(this.itemsService.list(0, CATALOG_PAGE_SIZE));
      this.catalog.set(page.content);
      this.catalogTruncated.set(page.totalElements > page.content.length);
    } catch (err) {
      this.catalogError.set(`Could not load catalog: ${describeApiError(err)}`);
    }
  }

  private newLine() {
    return this.fb.nonNullable.group({
      source: ['catalog' as 'catalog' | 'manual'],
      itemId: [0],
      name: [''],
      price: [0 as number | null],
      quantity: [1 as number | null, [positiveIntegerValidator, Validators.max(100000)]],
    });
  }

  private resetForm(): void {
    this.form.controls.customerName.reset('');
    this.lines.clear();
    this.lines.push(this.newLine());
  }
}
