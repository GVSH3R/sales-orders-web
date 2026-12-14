import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { Pagination } from './pagination';

describe('Pagination', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Pagination],
    }).compileComponents();
  });

  it('disables Previous on the first page and emits next page on click', () => {
    const fixture = TestBed.createComponent(Pagination);
    fixture.componentRef.setInput('page', 0);
    fixture.componentRef.setInput('totalPages', 3);
    const spy = vi.fn();
    fixture.componentInstance.pageChange.subscribe(spy);
    fixture.detectChanges();

    const buttons: NodeListOf<HTMLButtonElement> = fixture.nativeElement.querySelectorAll('button');
    expect(buttons[0].disabled).toBe(true);
    expect(buttons[1].disabled).toBe(false);
    expect(fixture.nativeElement.textContent).toContain('Page 1 of 3');

    buttons[1].click();
    expect(spy).toHaveBeenCalledWith(1);
  });

  it('disables Next on the last page and disables both while loading', () => {
    const fixture = TestBed.createComponent(Pagination);
    fixture.componentRef.setInput('page', 2);
    fixture.componentRef.setInput('totalPages', 3);
    fixture.detectChanges();

    const buttons: NodeListOf<HTMLButtonElement> = fixture.nativeElement.querySelectorAll('button');
    expect(buttons[0].disabled).toBe(false);
    expect(buttons[1].disabled).toBe(true);

    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(buttons[0].disabled).toBe(true);
    expect(buttons[1].disabled).toBe(true);
  });
});
