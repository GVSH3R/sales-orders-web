import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const notBlankValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value = control.value;
  if (typeof value !== 'string' || value.trim().length === 0) {
    return { blank: true };
  }
  return null;
};

export const nonNegativeNumberValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value = control.value;
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return { nonNegativeNumber: true };
  }
  return null;
};

export const positiveIntegerValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value = control.value;
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
    return { positiveInteger: true };
  }
  return null;
};
