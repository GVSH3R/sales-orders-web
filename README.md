# Sales Orders Web

Angular frontend for the Sales Orders API. It lets you sign in with a dev token, manage the item catalog, and create, list, and cancel sales orders.

It is a separate repository from the API on purpose: each one has its own build, its own dependencies, and its own deployment. During development, the Angular dev server forwards `/api` requests to the API, so the browser never talks to port 8080 directly and CORS is not needed.

## Requirements

- Node.js 22.22 or newer (the Angular CLI requires it)
- npm 10 or newer
- The Sales Orders API running on `http://localhost:8080` (see its `docs/RUNNING.md`)

## Run it

In one terminal, start the API from the API repository:

```bash
docker compose up --build
```

In another terminal, from this repository:

```bash
npm install
npm start
```

Open `http://127.0.0.1:4321`, sign in with any username, and start exploring.

## Scripts

| Command                                         | What it does                                                                |
| ----------------------------------------------- | --------------------------------------------------------------------------- |
| `npm start`                                     | Dev server on `http://127.0.0.1:4321` with live reload and the `/api` proxy |
| `npm run build`                                 | Production build in `dist/` (strict templates enabled)                      |
| `npm test`                                      | Unit tests with Vitest                                                      |
| `npm run lint`                                  | ESLint with angular-eslint rules for TypeScript and templates               |
| `npx prettier --check "src/**/*.{ts,html,css}"` | Formatting check                                                            |

## Project layout

```text
src/app/
├── core/                    Shared code used by every feature
│   ├── api-config.ts        API_BASE_URL injection token (defaults to proxy '')
│   ├── models.ts            Page, token, and ProblemDetail types
│   ├── validators.ts        notBlank, nonNegativeNumber, positiveInteger validators
│   ├── idempotency.ts       UUID generator with non-HTTPS fallback
│   ├── api-error.ts         Turns API ProblemDetail errors into readable messages
│   ├── auth.service.ts      Stores the JWT safely and exposes login state with signals
│   ├── auth.interceptor.ts  Adds the JWT to API calls and handles 401
│   └── auth.guard.ts        authGuard for private routes, guestGuard for /login
├── features/                Each feature owns its models and API client
│   ├── login/               Login screen
│   ├── items/               Catalog: URL-paged list, add, change price
│   │   ├── item.models.ts
│   │   └── items.service.ts
│   └── orders/              Orders: URL-filtered list, create form, detail, inline cancel
│       ├── order.models.ts
│       ├── order-request.mapper.ts  Line/ID/date validation and request mapping (pure functions)
│       ├── orders.service.ts
│       ├── order-create-form.ts     Standalone form with FormArray, catalog, and idempotency
│       └── orders.ts / order-detail.ts
├── app.ts / app.html        Shell with navigation
├── app.routes.ts            Routes; feature screens are lazy loaded
└── app.config.ts            Providers: router, HttpClient, interceptor
```

## Concepts used in this project

These are the Angular ideas that show up across the code. Reading the files in this order is a good path:

1. **Standalone components.** There are no NgModules. Each component lists what it needs in `imports`.
2. **Signals for state.** `signal()` holds state such as the loaded page, `loading`, and `error`. Templates read them as `result()`, and the view updates when they change.
3. **New control flow.** `@if`, `@for` (with `track`), and `@else` replace `*ngIf` and `*ngFor`.
4. **Dependency injection with `inject()`.** Services are `providedIn: 'root'` and injected into fields instead of constructors.
5. **Reactive forms.** `FormBuilder` builds typed forms. `FormArray` in `order-create-form.ts` handles a variable number of order lines.
6. **HTTP and interceptors.** `HttpClient` returns Observables. `firstValueFrom` turns one request into a Promise that fits `async`/`await`. The functional interceptor in `auth.interceptor.ts` adds the token to every API call.
7. **Guards and lazy routes.** `authGuard` protects `/orders` and `/items`. Each screen is loaded only when the user opens it.
8. **Zoneless change detection.** This project does not use zone.js. Updates come from signals and template events, so there is no `NgZone` magic to rely on.

## Behaviour worth knowing

- **Idempotency.** Creating an order sends an `Idempotency-Key` header. If the request fails because of the network, retrying with the same form reuses the same key, so the API returns the original order and no duplicate is created. Changing the form generates a new key.
- **Prices.** Catalog lines use the price stored in the catalog at the moment the order is created. Manual lines send their own price.
- **Filters in the URL.** Page and date filters live in the query string, so a reload or a shared link shows the same list. Dates are sent to the API as `dd/MM/yyyy`.
- **Session expiry.** A 401 from the API clears the stored token and sends you to the login screen.
- **Concurrency.** If someone else changes an item at the same time, the API returns `409 Conflict` and the screen shows the message. Retry the change.
- **Token storage.** The token is kept in `sessionStorage`, so a refresh keeps the session and closing the tab ends it. This is fine for local development; a real product would use an OIDC login flow.

## Tests

```bash
npm test
```

Unit tests cover `api-error`, custom `validators`, `authInterceptor`, `authGuard`/`guestGuard`, `ItemsService`, `OrdersService`, `order-request.mapper`, and the `App` shell. Add a spec next to any service or component that gets logic.

## Ecosystem Repositories

- **Backend API (Spring Boot):** https://github.com/GVSH3R/sales-orders-api
- **Mobile Client (Flutter):** https://github.com/GVSH3R/sales-orders-flutter