import { HttpErrorResponse } from '@angular/common/http';
import { ProblemDetail } from './models';

export function describeApiError(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'Something unexpected happened. Try again.';
  }
  if (error.status === 0) {
    return 'Cannot reach the API. Make sure it is running on port 8080.';
  }
  if (error.status === 401) {
    return 'Your session expired. Sign in again.';
  }

  const problem = error.error as ProblemDetail | null;
  const fieldErrors = problem?.errors ? Object.values(problem.errors) : [];
  if (fieldErrors.length > 0) {
    return fieldErrors.join(' ');
  }
  return problem?.detail ?? problem?.title ?? `Request failed with status ${error.status}.`;
}
