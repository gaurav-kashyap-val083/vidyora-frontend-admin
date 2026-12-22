/**
 * Platform settings the API accepts (settings_service allow-list). Unknown keys are rejected by
 * the server, so the editor only offers these. A cleared field is sent as null: use the default.
 */
export type SettingKind = 'text' | 'email' | 'color' | 'int' | 'select' | 'bool';

export interface SettingField {
  key: string;
  label: string;
  kind: SettingKind;
  hint?: string;
  maxLength?: number;
  min?: number;
  max?: number;
  options?: { value: string; label: string }[];
}

export interface SettingsSection {
  id: string;
  label: string;
  description: string;
  fields: SettingField[];
  /** Setting that, when switched on, needs an explicit confirmation before saving. */
  confirmOn?: { key: string; title: string; description: string };
}

export const SETTINGS_SECTIONS: SettingsSection[] = [
  {
    id: 'general',
    label: 'General',
    description: 'Names and contact details shown across the product.',
    fields: [
      { key: 'platform.name', label: 'Platform name', kind: 'text', maxLength: 80 },
      { key: 'platform.support_email', label: 'Support email', kind: 'email' },
      {
        key: 'platform.default_currency',
        label: 'Default currency',
        kind: 'select',
        options: [
          { value: 'INR', label: 'INR' },
          { value: 'USD', label: 'USD' },
        ],
      },
    ],
  },
  {
    id: 'branding',
    label: 'Branding',
    description: 'Logo and brand colour used in emails and the public site.',
    fields: [
      {
        key: 'branding.logo_key',
        label: 'Logo asset key',
        kind: 'text',
        maxLength: 255,
        hint: 'The storage key of the uploaded logo.',
      },
      {
        key: 'branding.primary_color',
        label: 'Primary colour',
        kind: 'color',
        hint: 'Hex, for example #6D28D9.',
      },
    ],
  },
  {
    id: 'uploads',
    label: 'Uploads',
    description: 'Limits that apply to every creator, whatever their plan.',
    fields: [
      {
        key: 'uploads.max_file_gb',
        label: 'Largest upload (GB)',
        kind: 'int',
        min: 1,
        max: 100,
        hint: 'Between 1 and 100.',
      },
    ],
  },
  {
    id: 'flags',
    label: 'Feature flags',
    description: 'Switch product areas on or off without a deployment.',
    fields: [
      { key: 'flags.google_login', label: 'Google sign-in', kind: 'bool' },
      { key: 'flags.certificates', label: 'Course certificates', kind: 'bool' },
      { key: 'flags.assignments', label: 'Assignments', kind: 'bool' },
      { key: 'flags.dynamic_watermark', label: 'Dynamic watermark', kind: 'bool' },
      { key: 'flags.learner_payouts', label: 'Learner payouts', kind: 'bool' },
    ],
  },
  {
    id: 'maintenance',
    label: 'Maintenance',
    description: 'Show a banner and pause writes for everyone except admins.',
    fields: [
      {
        key: 'maintenance.enabled',
        label: 'Maintenance mode',
        kind: 'bool',
        hint: 'While on, non-admin changes get a 503 with a retry time.',
      },
      { key: 'maintenance.message', label: 'Banner message', kind: 'text', maxLength: 200 },
    ],
    confirmOn: {
      key: 'maintenance.enabled',
      title: 'Turn on maintenance mode?',
      description:
        'Learners and creators will see the banner and cannot save changes until you turn it off.',
    },
  },
];

/** react-hook-form treats dots as nesting, so keys travel as `platform__name`. */
export const fieldName = (key: string) => key.replace('.', '__');
