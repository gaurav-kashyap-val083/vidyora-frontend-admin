import type { AdminFeature, AdminPlan } from '@/lib/api/endpoints/plans';

export type FeatureKind = 'boolean' | 'number' | 'bytes';

export interface FeatureDef {
  key: string;
  label: string;
  kind: FeatureKind;
  /** Server-provided unit ("bytes", "days", "bps") or null for plain counts and flags. */
  unit: string | null;
}

/** A cell draft: booleans stay booleans, numeric kinds are what the admin typed. */
export type FeatureDraft = boolean | string;

const GB = 1024 ** 3;

function kindOf(feature: AdminFeature): FeatureKind {
  if (feature.type === 'bool' || feature.type === 'boolean') return 'boolean';
  return feature.unit === 'bytes' ? 'bytes' : 'number';
}

/** The catalogue comes from GET /admin/features (key, label, type, unit); nothing is hard-coded. */
export function buildFeatureCatalog(features: readonly AdminFeature[]): FeatureDef[] {
  return features.map((feature) => ({
    key: feature.key,
    label: feature.label,
    kind: kindOf(feature),
    unit: feature.unit,
  }));
}

/** Short hint under a feature name about how the value is entered. */
export function unitHint(def: FeatureDef): string | null {
  if (def.kind === 'bytes') return 'Entered in GB';
  if (def.unit === 'days') return 'In days';
  if (def.unit === 'bps') return 'In basis points';
  return null;
}

function trimDecimal(value: number): string {
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(3)));
}

export function toDraft(def: FeatureDef, raw: unknown): FeatureDraft {
  if (def.kind === 'boolean') return raw === true;
  if (typeof raw !== 'number') return '';
  return def.kind === 'bytes' ? trimDecimal(raw / GB) : String(raw);
}

export type ParsedDraft = { ok: true; value: boolean | number } | { ok: false; error: string };

export function parseDraft(def: FeatureDef, draft: FeatureDraft): ParsedDraft {
  if (def.kind === 'boolean') return { ok: true, value: draft === true };
  const text = String(draft).trim();
  if (text === '') return { ok: false, error: 'Enter a number' };
  const number = Number(text);
  if (!Number.isFinite(number)) return { ok: false, error: 'Enter a number' };
  if (def.kind === 'number') {
    return Number.isInteger(number) && number >= -1
      ? { ok: true, value: number }
      : { ok: false, error: 'Whole number, or -1 for unlimited' };
  }
  if (number < 0) return { ok: false, error: 'Can’t be negative' };
  return { ok: true, value: Math.round(number * GB) };
}

export interface FeatureChange {
  changes: Record<string, boolean | number>;
  errors: Record<string, string>;
}

/** Compares the edited cells of one plan with its saved values. */
export function diffFeatures(
  plan: AdminPlan,
  catalog: readonly FeatureDef[],
  edits: Record<string, FeatureDraft> | undefined,
): FeatureChange {
  const changes: Record<string, boolean | number> = {};
  const errors: Record<string, string> = {};
  for (const def of catalog) {
    const draft = edits?.[def.key];
    if (draft === undefined) continue;
    const parsed = parseDraft(def, draft);
    if (!parsed.ok) {
      errors[def.key] = parsed.error;
    } else if (parsed.value !== plan.features[def.key]) {
      changes[def.key] = parsed.value;
    }
  }
  return { changes, errors };
}
