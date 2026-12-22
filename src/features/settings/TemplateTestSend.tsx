import { Send } from 'lucide-react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { useTestSendEmailTemplate } from '@/lib/api/endpoints/adminSettings';

import { testSendErrorMessage } from './testSendError';

/** "Send test to me": renders the sample email to the signed-in super admin's own address. */
export function TemplateTestSend({ templateKey }: { templateKey: string }) {
  const testSend = useTestSendEmailTemplate();

  return (
    <div className="space-y-2">
      <Button
        size="sm"
        variant="secondary"
        loading={testSend.isPending}
        onClick={() => testSend.mutate(templateKey)}
        aria-label={`Send test of ${templateKey} to me`}
      >
        <Send aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
        Send test to me
      </Button>
      <div aria-live="polite">
        {testSend.isSuccess ? (
          <Alert variant="success">Test email sent to {testSend.data.sent_to}.</Alert>
        ) : null}
        {testSend.isError ? (
          <Alert variant="error">{testSendErrorMessage(testSend.error)}</Alert>
        ) : null}
      </div>
    </div>
  );
}
