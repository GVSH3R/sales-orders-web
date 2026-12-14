import { FormControl } from '@angular/forms';
import {
  nonNegativeNumberValidator,
  notBlankValidator,
  positiveIntegerValidator,
} from './validators';

describe('validators', () => {
  it('rejects empty and whitespace-only strings', () => {
    expect(notBlankValidator(new FormControl(''))).toEqual({ blank: true });
    expect(notBlankValidator(new FormControl('   '))).toEqual({ blank: true });
    expect(notBlankValidator(new FormControl('Ana'))).toBeNull();
  });

  it('rejects null, NaN, and negative prices', () => {
    expect(nonNegativeNumberValidator(new FormControl(null))).toEqual({ nonNegativeNumber: true });
    expect(nonNegativeNumberValidator(new FormControl(Number.NaN))).toEqual({
      nonNegativeNumber: true,
    });
    expect(nonNegativeNumberValidator(new FormControl(-0.01))).toEqual({ nonNegativeNumber: true });
    expect(nonNegativeNumberValidator(new FormControl(0))).toBeNull();
    expect(nonNegativeNumberValidator(new FormControl(19.99))).toBeNull();
  });

  it('rejects null, zero, negative, and decimal quantities', () => {
    expect(positiveIntegerValidator(new FormControl(null))).toEqual({ positiveInteger: true });
    expect(positiveIntegerValidator(new FormControl(0))).toEqual({ positiveInteger: true });
    expect(positiveIntegerValidator(new FormControl(1.5))).toEqual({ positiveInteger: true });
    expect(positiveIntegerValidator(new FormControl(3))).toBeNull();
  });
});
