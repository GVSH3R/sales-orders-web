import { convertToParamMap } from '@angular/router';
import {
  OrderLineDraft,
  getLineError,
  hasInvalidLines,
  isIsoDate,
  isLineValid,
  parseOrderId,
  parseOrderListState,
  toCreateOrderRequest,
} from './order-request.mapper';

const catalogLine = (overrides: Partial<OrderLineDraft> = {}): OrderLineDraft => ({
  source: 'catalog',
  itemId: 1,
  name: '',
  price: 0,
  quantity: 2,
  ...overrides,
});

const manualLine = (overrides: Partial<OrderLineDraft> = {}): OrderLineDraft => ({
  source: 'manual',
  itemId: 0,
  name: 'Installation',
  price: 150,
  quantity: 1,
  ...overrides,
});

describe('toCreateOrderRequest', () => {
  it('sends only the item id and quantity for catalog lines', () => {
    const request = toCreateOrderRequest({
      customerName: '  Ana Lopez  ',
      lines: [catalogLine({ name: 'ignored', price: 999 })],
    });

    expect(request).toEqual({
      customerName: 'Ana Lopez',
      items: [{ itemId: 1, quantity: 2 }],
    });
  });

  it('sends name, price, and quantity for manual lines and trims the name', () => {
    const request = toCreateOrderRequest({
      customerName: 'Ana',
      lines: [manualLine({ name: '  Installation  ' })],
    });

    expect(request.items).toEqual([{ name: 'Installation', price: 150, quantity: 1 }]);
  });
});

describe('isLineValid and getLineError', () => {
  it('requires a selected catalog item', () => {
    expect(isLineValid(catalogLine({ itemId: 0 }))).toBe(false);
    expect(getLineError(catalogLine({ itemId: 0 }))).toBe('Choose a catalog item.');
    expect(isLineValid(catalogLine({ itemId: 3 }))).toBe(true);
  });

  it('requires a name and a real non-negative price for manual lines (rejects null)', () => {
    expect(isLineValid(manualLine({ name: '   ' }))).toBe(false);
    expect(isLineValid(manualLine({ price: null }))).toBe(false);
    expect(isLineValid(manualLine({ price: -1 }))).toBe(false);
    expect(isLineValid(manualLine({ price: 0 }))).toBe(true);
  });

  it('requires a whole positive quantity (rejects null and decimals)', () => {
    expect(isLineValid(catalogLine({ quantity: null }))).toBe(false);
    expect(isLineValid(catalogLine({ quantity: 0 }))).toBe(false);
    expect(isLineValid(catalogLine({ quantity: 1.5 }))).toBe(false);
  });
});

describe('hasInvalidLines', () => {
  it('flags empty or partially invalid line arrays', () => {
    expect(hasInvalidLines([])).toBe(true);
    expect(hasInvalidLines([catalogLine(), manualLine({ name: '' })])).toBe(true);
    expect(hasInvalidLines([catalogLine(), manualLine()])).toBe(false);
  });
});

describe('parseOrderListState and parseOrderId', () => {
  it('defaults to the first page without filters', () => {
    expect(parseOrderListState(convertToParamMap({}))).toEqual({
      page: 0,
      createdFrom: '',
      createdTo: '',
    });
  });

  it('reads valid dates and drops malformed dates from the URL', () => {
    expect(
      parseOrderListState(
        convertToParamMap({ page: '3', createdFrom: '2026-12-01', createdTo: 'not-a-date' }),
      ),
    ).toEqual({ page: 3, createdFrom: '2026-12-01', createdTo: '' });
  });

  it('rejects impossible calendar dates', () => {
    expect(isIsoDate('2026-02-30')).toBe(false);
    expect(isIsoDate('2026-02-28')).toBe(true);
  });

  it('falls back to the first page when the page is not a positive number', () => {
    expect(parseOrderListState(convertToParamMap({ page: 'abc' })).page).toBe(0);
    expect(parseOrderListState(convertToParamMap({ page: '-2' })).page).toBe(0);
  });

  it('parses only positive integer order IDs', () => {
    expect(parseOrderId('42')).toBe(42);
    expect(parseOrderId('0')).toBeNull();
    expect(parseOrderId('-5')).toBeNull();
    expect(parseOrderId('abc')).toBeNull();
    expect(parseOrderId('12.5')).toBeNull();
    expect(parseOrderId(null)).toBeNull();
  });
});
