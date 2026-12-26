export function validationMode(value: string | undefined, environment: string) {
  if (value === undefined) return environment === 'production' ? 'warn' : 'strict';

  if (value === 'strict' || value === 'warn' || value === 'off') return value;

  throw Error('NEXT_PUBLIC_API_VALIDATION must be strict, warn or off');
}

// Next replaces this literal reference when building the client.
export const mode = validationMode(process.env.NEXT_PUBLIC_API_VALIDATION, process.env.NODE_ENV);
