export type DiffKind = 'added' | 'removed' | 'changed' | 'unchanged';

export interface DiffRow {
  path: string;
  kind: DiffKind;
  before?: unknown;
  after?: unknown;
}

export const DEFAULT_REDACT = /pass(word)?|secret|token|api[-_]?key|authorization|otp|card/i;
export const REDACTED = '••••••';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function flatten(value: unknown, prefix: string, out: Map<string, unknown>) {
  if (isPlainObject(value) && Object.keys(value).length > 0) {
    for (const [key, child] of Object.entries(value)) {
      flatten(child, prefix ? `${prefix}.${key}` : key, out);
    }
  } else if (Array.isArray(value) && value.length > 0) {
    value.forEach((child, index) => flatten(child, `${prefix}[${index}]`, out));
  } else if (prefix !== '' || !isPlainObject(value)) {
    out.set(prefix || '(root)', value);
  }
}

function sameValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Leaf-level before/after diff of two JSON values; sensitive keys are masked on both sides. */
export function diffJson(
  before: unknown,
  after: unknown,
  redact: RegExp | null = DEFAULT_REDACT,
): DiffRow[] {
  const left = new Map<string, unknown>();
  const right = new Map<string, unknown>();
  flatten(before ?? {}, '', left);
  flatten(after ?? {}, '', right);

  const paths = Array.from(new Set([...left.keys(), ...right.keys()])).sort();
  return paths.map((path) => {
    const hasBefore = left.has(path);
    const hasAfter = right.has(path);
    const sensitive = redact?.test(path) ?? false;
    const mask = (value: unknown) => (sensitive && value !== undefined ? REDACTED : value);
    const prev = left.get(path);
    const next = right.get(path);
    const kind: DiffKind = !hasBefore
      ? 'added'
      : !hasAfter
        ? 'removed'
        : sameValue(prev, next)
          ? 'unchanged'
          : 'changed';
    return { path, kind, before: mask(prev), after: mask(next) };
  });
}

export function formatDiffValue(value: unknown): string {
  if (value === undefined) return '';
  if (typeof value === 'string') return value;
  return JSON.stringify(value);
}
