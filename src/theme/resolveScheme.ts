export type Appearance = 'auto' | 'light' | 'dark';
export type Scheme = 'light' | 'dark';

/**
 * The scheme the app shows, from the user's appearance choice and the phone's own scheme.
 * See data-model.md "Appearance → active scheme".
 */
export function resolveScheme(
  appearance: Appearance,
  systemScheme: string | null | undefined,
): Scheme {
  if (appearance === 'light' || appearance === 'dark') {
    return appearance;
  }
  return systemScheme === 'dark' ? 'dark' : 'light';
}
