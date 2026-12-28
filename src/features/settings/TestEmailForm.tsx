import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { adminPanelApi } from '@/lib/api/endpoints/adminPanel';
import { getErrorMessage } from '@/lib/utils/format';

export function TestEmailForm({ templateKey }: { templateKey: string }) {
  const [email, setEmail] = useState('');
  const test = useMutation({
    mutationFn: () => adminPanelApi.testEmailTemplate(templateKey, email.trim()),
  });
  const error = getErrorMessage(test.error);

  return (
    <form
      className="space-y-3 border-t border-line pt-4"
      onSubmit={(event) => {
        event.preventDefault();
        test.mutate();
      }}
    >
      <h3 className="text-sm font-semibold text-fg">Test send</h3>
      {error ? <Alert variant="error">{error}</Alert> : null}
      {test.data ? <Alert variant="success">{test.data.message}</Alert> : null}
      <Input
        label="Send test of saved template to"
        type="email"
        required
        maxLength={254}
        placeholder="name@example.com"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <Button type="submit" variant="secondary" className="w-full" loading={test.isPending}>
        Send test
      </Button>
    </form>
  );
}
