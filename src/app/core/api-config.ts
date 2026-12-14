import { InjectionToken } from '@angular/core';

// Empty string by default so development requests hit the Angular dev server proxy (/api -> :8080).
// Override this token in appConfig when deploying the frontend on a different origin than the API.
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => '',
});
