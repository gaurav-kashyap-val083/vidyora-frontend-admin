import { zodResolver } from '@/lib/forms/zodResolver';
import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { FilterSelect } from '@/components/data/FilterSelect';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { adminToast } from '@/components/ui/adminToast';
import { adminErrorMessage } from '@/lib/api/adminErrors';
import { useUpdateSettings, type SettingsValues } from '@/lib/api/endpoints/adminSettings';

import { fieldName, type SettingField, type SettingsSection } from './settingsSections';

type FormValues = Record<string, string | boolean>;

const EMAIL = /^[^@\s]{1,64}@[^@\s]{1,255}$/;
const COLOR = /^#[0-9a-fA-F]{6}$/;

function fieldSchema(field: SettingField): z.ZodType<string | boolean> {
  switch (field.kind) {
    case 'bool':
      return z.boolean();
    case 'email':
      return z
        .string()
        .trim()
        .refine((v) => v === '' || EMAIL.test(v), 'Enter a valid email address.');
    case 'color':
      return z
        .string()
        .trim()
        .refine((v) => v === '' || COLOR.test(v), 'Use a hex colour like #6D28D9.');
    case 'int':
      return z
        .string()
        .trim()
        .refine((v) => {
          if (v === '') return true;
          const n = Number(v);
          return (
            Number.isInteger(n) &&
            n >= (field.min ?? 0) &&
            n <= (field.max ?? Number.MAX_SAFE_INTEGER)
          );
        }, `Enter a whole number from ${field.min} to ${field.max}.`);
    case 'select':
      return z.string();
    default:
      return z
        .string()
        .trim()
        .max(field.maxLength ?? 255, `Keep it under ${field.maxLength} characters.`);
  }
}

function toFormValue(field: SettingField, stored: unknown): string | boolean {
  if (field.kind === 'bool') return stored === true;
  return stored === null || stored === undefined ? '' : String(stored);
}

function toApiValue(field: SettingField, value: string | boolean): unknown {
  if (field.kind === 'bool') return value;
  if (value === '') return null;
  return field.kind === 'int' ? Number(value) : value;
}

export function SettingsSectionForm({
  section,
  values,
}: {
  section: SettingsSection;
  values: SettingsValues;
}) {
  const update = useUpdateSettings();
  const [confirm, setConfirm] = useState<Record<string, unknown> | null>(null);

  const schema = useMemo(
    () =>
      z.object(Object.fromEntries(section.fields.map((f) => [fieldName(f.key), fieldSchema(f)]))),
    [section],
  );
  const defaults = useMemo<FormValues>(
    () =>
      Object.fromEntries(
        section.fields.map((f) => [fieldName(f.key), toFormValue(f, values[f.key])]),
      ),
    [section, values],
  );
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: defaults,
    values: defaults,
  });
  const { dirtyFields } = form.formState;

  const save = async (changes: Record<string, unknown>) => {
    try {
      await update.mutateAsync(changes);
      adminToast.success(`${section.label} saved`, 'Changes apply within a minute.');
      setConfirm(null);
    } catch (error) {
      adminToast.error("Couldn't save settings", adminErrorMessage(error));
    }
  };

  const submit = form.handleSubmit(async (formValues) => {
    const changes: Record<string, unknown> = {};
    for (const field of section.fields) {
      if (dirtyFields[fieldName(field.key)]) {
        changes[field.key] = toApiValue(field, formValues[fieldName(field.key)]);
      }
    }
    if (Object.keys(changes).length === 0) {
      adminToast.info('Nothing to save', "You haven't changed anything yet.");
      return;
    }
    if (section.confirmOn && changes[section.confirmOn.key] === true) {
      setConfirm(changes);
      return;
    }
    await save(changes);
  });

  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-5">
      <p className="text-sm text-fg-muted">{section.description}</p>
      {section.fields.map((field) => {
        const name = fieldName(field.key);
        const error = form.formState.errors[name]?.message as string | undefined;
        if (field.kind === 'bool') {
          return (
            <Controller
              key={field.key}
              control={form.control}
              name={name}
              render={({ field: control }) => (
                <Switch
                  label={field.label}
                  description={field.hint}
                  checked={control.value === true}
                  onCheckedChange={control.onChange}
                />
              )}
            />
          );
        }
        if (field.kind === 'select') {
          return (
            <Controller
              key={field.key}
              control={form.control}
              name={name}
              render={({ field: control }) => (
                <FilterSelect
                  label={field.label}
                  value={String(control.value ?? '')}
                  onChange={control.onChange}
                  options={field.options ?? []}
                  allLabel="Use default"
                  className="w-56"
                />
              )}
            />
          );
        }
        return (
          <Input
            key={field.key}
            label={field.label}
            hint={field.hint ?? 'Leave empty to use the default.'}
            inputMode={field.kind === 'int' ? 'numeric' : undefined}
            {...form.register(name)}
            error={error}
          />
        );
      })}
      <Button type="submit" loading={update.isPending && !confirm}>
        Save {section.label.toLowerCase()}
      </Button>
      {section.confirmOn ? (
        <ConfirmDialog
          open={confirm !== null}
          onOpenChange={(open) => (open ? undefined : setConfirm(null))}
          title={section.confirmOn.title}
          description={section.confirmOn.description}
          confirmLabel="Turn on"
          loading={update.isPending}
          errorMessage={update.error ? adminErrorMessage(update.error) : undefined}
          onConfirm={() => (confirm ? save(confirm) : undefined)}
        />
      ) : null}
    </form>
  );
}
