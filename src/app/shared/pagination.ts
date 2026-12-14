import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="pager">
      <button
        type="button"
        class="ghost"
        [disabled]="page() <= 0 || disabled()"
        (click)="pageChange.emit(page() - 1)"
      >
        Previous
      </button>
      <span class="muted">Page {{ page() + 1 }} of {{ totalPages() || 1 }}</span>
      <button
        type="button"
        class="ghost"
        [disabled]="page() + 1 >= totalPages() || disabled()"
        (click)="pageChange.emit(page() + 1)"
      >
        Next
      </button>
    </footer>
  `,
  styles: `
    .pager {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 16px;
    }
  `,
})
export class Pagination {
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly disabled = input(false);
  readonly pageChange = output<number>();
}
