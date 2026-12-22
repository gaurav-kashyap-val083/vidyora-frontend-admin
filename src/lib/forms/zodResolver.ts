import { set, type FieldErrors, type FieldValues, type Resolver } from 'react-hook-form';
import type { ZodType } from 'zod';

/**
 * react-hook-form resolver for zod 4. The installed `@hookform/resolvers` 3.10 only understands
 * zod 3 error objects and throws on zod 4, so schemas are run through `safeParse` here instead.
 */
export function zodResolver<TValues extends FieldValues>(
  schema: ZodType<TValues>,
): Resolver<TValues> {
  return async (values) => {
    const result = await schema.safeParseAsync(values);
    if (result.success) return { values: result.data, errors: {} };

    const errors: Record<string, unknown> = {};
    for (const issue of result.error.issues) {
      const name = issue.path.length > 0 ? issue.path.join('.') : 'root';
      if (!errors[name.split('.')[0]] || !isSet(errors, name)) {
        set(errors, name, { type: issue.code, message: issue.message });
      }
    }
    return { values: {}, errors: errors as FieldErrors<TValues> };
  };
}

function isSet(target: Record<string, unknown>, path: string): boolean {
  let node: unknown = target;
  for (const part of path.split('.')) {
    if (typeof node !== 'object' || node === null || !(part in node)) return false;
    node = (node as Record<string, unknown>)[part];
  }
  return true;
}
