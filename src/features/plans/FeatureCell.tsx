import { Checkbox } from '@/components/ui/Checkbox';
import { Input } from '@/components/ui/Input';

import type { FeatureDef, FeatureDraft } from './featureCatalog';

export function FeatureCell({
  def,
  planName,
  value,
  error,
  onChange,
}: {
  def: FeatureDef;
  planName: string;
  value: FeatureDraft;
  error?: string;
  onChange: (value: FeatureDraft) => void;
}) {
  const label = `${planName}: ${def.label}`;
  if (def.kind === 'boolean') {
    return (
      <Checkbox
        label={label}
        hideLabel
        checked={value === true}
        onChange={(event) => onChange(event.target.checked)}
        containerClassName="justify-center"
      />
    );
  }
  return (
    <Input
      label={label}
      hideLabel
      type="number"
      step={def.kind === 'bytes' ? 'any' : 1}
      min={def.kind === 'bytes' ? 0 : -1}
      value={String(value)}
      error={error}
      onChange={(event) => onChange(event.target.value)}
      className="min-w-24 tabular-nums"
    />
  );
}
