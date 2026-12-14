import { TestBed } from '@angular/core/testing';
import { Banner } from './banner';

describe('Banner', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Banner],
    }).compileComponents();
  });

  it('renders nothing when message is null', () => {
    const fixture = TestBed.createComponent(Banner);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.banner')).toBeNull();
  });

  it('renders an error alert by default', () => {
    const fixture = TestBed.createComponent(Banner);
    fixture.componentRef.setInput('message', 'Something failed');
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement.querySelector('.banner');
    expect(el.textContent?.trim()).toBe('Something failed');
    expect(el.classList.contains('error')).toBe(true);
    expect(el.getAttribute('role')).toBe('alert');
  });

  it('uses status role for success banners and allows role override', () => {
    const fixture = TestBed.createComponent(Banner);
    fixture.componentRef.setInput('variant', 'success');
    fixture.componentRef.setInput('message', 'Saved');
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement.querySelector('.banner');
    expect(el.classList.contains('success')).toBe(true);
    expect(el.getAttribute('role')).toBe('status');

    fixture.componentRef.setInput('variant', 'warning');
    fixture.componentRef.setInput('role', 'status');
    fixture.detectChanges();
    expect(el.classList.contains('warning')).toBe(true);
    expect(el.getAttribute('role')).toBe('status');
  });
});
