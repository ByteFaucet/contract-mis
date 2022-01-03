// handles all form related helper functions

// react-hook-form
import { FieldError } from 'react-hook-form';

function toFormData(values: Record<string, any>): FormData {
  return Object.keys(values).reduce((acc, key) => {
    acc.append(key, values[key]);
    return acc;
  }, new FormData());
}

function mapErrorToMessage(formErrors: Record<string, FieldError | undefined>) {
  return Object.keys(formErrors).reduce((acc, key) => {
    if (formErrors?.[key]) {
      acc[key] = formErrors[key]?.message ?? '';
    }
    return acc;
  }, {} as Record<string, string>);
}

export { toFormData, mapErrorToMessage };
