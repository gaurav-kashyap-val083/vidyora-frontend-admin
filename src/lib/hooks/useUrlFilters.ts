import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * Keeps list filters and the page number in the query string so views are shareable and
 * survive refresh. Changing any filter other than `page` resets to page 1.
 */
export function useUrlFilters<K extends string>(keys: readonly K[]) {
  const [params, setParams] = useSearchParams();

  const values = useMemo(
    () => Object.fromEntries(keys.map((key) => [key, params.get(key) ?? ''])) as Record<K, string>,
    [keys, params],
  );

  const set = useCallback(
    (patch: Partial<Record<K, string>>) => {
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          for (const [key, value] of Object.entries(patch) as [K, string | undefined][]) {
            if (value) next.set(key, value);
            else next.delete(key);
          }
          if (!('page' in patch)) next.delete('page');
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const reset = useCallback(
    () =>
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          keys.forEach((key) => next.delete(key));
          return next;
        },
        { replace: true },
      ),
    [keys, setParams],
  );

  const page = Math.max(1, Number(values['page' as K]) || 1);
  return { values, set, reset, page };
}
