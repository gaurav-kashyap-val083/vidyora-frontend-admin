import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { safeLinkUrl } from '@/features/settings/emailBody';

export function EmailLinkForm({
  onApply,
  onCancel,
}: {
  onApply: (url: string) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState('https://');
  const [invalid, setInvalid] = useState(false);

  return (
    <form
      className="flex flex-wrap items-end gap-2 border-b border-line p-2"
      onSubmit={(event) => {
        event.preventDefault();
        const url = safeLinkUrl(value);
        setInvalid(!url);
        if (url) onApply(url);
      }}
    >
      <div className="min-w-48 flex-1">
        <Input
          label="Link URL"
          autoFocus
          value={value}
          error={invalid ? 'Enter a valid http, https or mailto link.' : undefined}
          onChange={(event) => setValue(event.target.value)}
        />
      </div>
      <Button type="submit" size="sm">
        Apply
      </Button>
      <Button type="button" size="sm" variant="secondary" onClick={onCancel}>
        Cancel
      </Button>
    </form>
  );
}
