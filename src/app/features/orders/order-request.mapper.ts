import { ParamMap } from '@angular/router';
import { CreateOrderRequest, OrderLineInput } from './order.models';

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MAX_QUANTITY = 100000;
const MAX_PRICE = 9999999999.99;

export interface OrderLineDraft {
  source: 'catalog' | 'manual';
  itemId: number;
  name: string;
  price: number | null;
  quantity: number | null;
}

export interface OrderFormValue {
  customerName: string;
  lines: OrderLineDraft[];
}

export interface OrderListState {
  page: number;
  createdFrom: string;
  createdTo: string;
}

export function isIsoDate(value: string): boolean {
  if (!ISO_DATE_PATTERN.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

export function parseOrderId(raw: string | null): number | null {
  if (!raw || !/^\d+$/.test(raw)) {
    return null;
  }
  const id = Number(raw);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export function getLineError(line: OrderLineDraft): string | null {
  if (
    typeof line.quantity !== 'number' ||
    !Number.isInteger(line.quantity) ||
    line.quantity < 1 ||
    line.quantity > MAX_QUANTITY
  ) {
    return `Quantity must be a whole number between 1 and ${MAX_QUANTITY}.`;
  }
  if (line.source === 'catalog') {
    return Number.isInteger(line.itemId) && line.itemId > 0 ? null : 'Choose a catalog item.';
  }
  if (line.name.trim() === '') {
    return 'Item name is required.';
  }
  if (
    typeof line.price !== 'number' ||
    !Number.isFinite(line.price) ||
    line.price < 0 ||
    line.price > MAX_PRICE
  ) {
    return 'Enter a valid non-negative price.';
  }
  return null;
}

export function isLineValid(line: OrderLineDraft): boolean {
  return getLineError(line) === null;
}

export function hasInvalidLines(lines: OrderLineDraft[]): boolean {
  return lines.length === 0 || !lines.every(isLineValid);
}

// Catalog lines send only the item id: the server copies the current catalog price, so the browser
// never decides what an item costs.
export function toCreateOrderRequest(form: OrderFormValue): CreateOrderRequest {
  const items: OrderLineInput[] = form.lines.map((line) =>
    line.source === 'catalog'
      ? { itemId: line.itemId, quantity: line.quantity ?? 1 }
      : { name: line.name.trim(), price: line.price ?? 0, quantity: line.quantity ?? 1 },
  );
  return { customerName: form.customerName.trim(), items };
}

export function parseOrderListState(params: ParamMap): OrderListState {
  const page = Number.parseInt(params.get('page') ?? '0', 10);
  const rawFrom = params.get('createdFrom') ?? '';
  const rawTo = params.get('createdTo') ?? '';
  return {
    page: Number.isFinite(page) && page > 0 ? page : 0,
    createdFrom: isIsoDate(rawFrom) ? rawFrom : '',
    createdTo: isIsoDate(rawTo) ? rawTo : '',
  };
}
