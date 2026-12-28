import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { SelectField } from '@/components/layout/FormFields';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { adminToast } from '@/components/ui/adminToast';
import { adminPanelApi, type SiteSetting } from '@/lib/api/endpoints/adminPanel';
import { getErrorMessage } from '@/lib/utils/format';

function findSetting(items: SiteSetting[], key: string): string {
  const match = items.find((item) => item.key === key);
  if (!match || match.value == null) return '';
  return typeof match.value === 'string' ? match.value : JSON.stringify(match.value);
}

export function GeneralSettingsForm({
  items,
  canWrite,
}: {
  items: SiteSetting[];
  canWrite: boolean;
}) {
  const queryClient = useQueryClient();
  const [platformName, setPlatformName] = useState(findSetting(items, 'platform_name'));
  const [supportEmail, setSupportEmail] = useState(findSetting(items, 'support_email'));
  const [defaultCurrency, setDefaultCurrency] = useState(findSetting(items, 'default_currency'));
  const save = useMutation({
    mutationFn: () =>
      adminPanelApi.patchSettings({
        platform_name: platformName.trim(),
        support_email: supportEmail.trim(),
        default_currency: defaultCurrency,
      }),
    onSuccess: (next) => {
      queryClient.setQueryData(['admin', 'settings'], next);
      adminToast.success('General settings saved');
    },
  });
  const error = getErrorMessage(save.error);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (canWrite) save.mutate();
      }}
    >
      {error ? <Alert variant="error">{error}</Alert> : null}
      <Input
        label="Platform name"
        hint="Leave empty to use the default."
        maxLength={80}
        disabled={!canWrite}
        value={platformName}
        onChange={(event) => setPlatformName(event.target.value)}
      />
      <Input
        label="Support email"
        hint="Leave empty to use the default."
        type="email"
        disabled={!canWrite}
        value={supportEmail}
        onChange={(event) => setSupportEmail(event.target.value)}
      />
      <SelectField
        label="Default currency"
        disabled={!canWrite}
        value={defaultCurrency}
        onChange={(event) => setDefaultCurrency(event.target.value)}
      >
        <option value="">Use default</option>
        <option value="INR">INR</option>
        <option value="USD">USD</option>
      </SelectField>
      {canWrite ? (
        <Button type="submit" loading={save.isPending}>
          Save general
        </Button>
      ) : null}
    </form>
  );
}
