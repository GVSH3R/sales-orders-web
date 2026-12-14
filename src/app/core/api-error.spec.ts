import { HttpErrorResponse } from '@angular/common/http';
import { describeApiError } from './api-error';

describe('describeApiError', () => {
  it('joins the field messages of a validation problem', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: {
        title: 'Validation error',
        errors: { name: 'Item name is required', price: 'Price is required' },
      },
    });

    expect(describeApiError(error)).toBe('Item name is required Price is required');
  });

  it('uses the problem detail when there are no field errors', () => {
    const error = new HttpErrorResponse({
      status: 409,
      error: { title: 'Business rule violation', detail: 'Order 3 is already cancelled' },
    });

    expect(describeApiError(error)).toBe('Order 3 is already cancelled');
  });

  it('explains when the API cannot be reached', () => {
    const error = new HttpErrorResponse({ status: 0, statusText: 'Unknown Error' });

    expect(describeApiError(error)).toContain('Cannot reach the API');
  });

  it('asks the user to sign in again on 401', () => {
    const error = new HttpErrorResponse({ status: 401 });

    expect(describeApiError(error)).toBe('Your session expired. Sign in again.');
  });

  it('falls back to a generic message for unknown errors', () => {
    expect(describeApiError(new Error('boom'))).toBe('Something unexpected happened. Try again.');
  });
});
