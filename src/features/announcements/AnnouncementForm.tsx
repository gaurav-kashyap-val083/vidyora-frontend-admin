import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { SelectField, TextAreaField } from '@/components/layout/FormFields';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { DialogFooter } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { adminToast } from '@/components/ui/adminToast';
import { AUDIENCE_OPTIONS } from '@/features/announcements/announcementAudience';
import {
  adminPanelApi,
  type AnnouncementAudience,
  type AnnouncementSegment,
} from '@/lib/api/endpoints/adminPanel';
import { adminPlansApi } from '@/lib/api/endpoints/adminPlans';
import { getErrorMessage } from '@/lib/utils/format';

type Delivery = 'banner' | 'email' | 'both';

const EMPTY_DRAFT = {
  title: '',
  body: '',
  delivery: 'banner' as Delivery,
  segment: '' as AnnouncementSegment | '',
  planId: '',
  countryCode: '',
  scheduledAt: '',
};

function toAudience(draft: typeof EMPTY_DRAFT): AnnouncementAudience | null {
  if (!draft.segment) return null;
  if (draft.segment === 'plan_subscribers') {
    return draft.planId ? { segment: draft.segment, plan_id: draft.planId } : null;
  }
  if (draft.segment === 'country') {
    const country = draft.countryCode.trim().toUpperCase();
    return country.length === 2 ? { segment: draft.segment, country_code: country } : null;
  }
  return { segment: draft.segment };
}

export function AnnouncementForm({ onClose }: { onClose?: () => void }) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const plans = useQuery({
    queryKey: ['admin', 'plans'],
    queryFn: ({ signal }) => adminPlansApi.list(signal),
    enabled: draft.segment === 'plan_subscribers',
  });
  const audience = toAudience(draft);
  const create = useMutation({
    mutationFn: () => {
      if (!audience) throw new Error('Choose an audience.');
      return adminPanelApi.createAnnouncement({
        title: draft.title.trim(),
        body: draft.body.trim(),
        delivery: draft.delivery,
        audience,
        scheduled_at: draft.scheduledAt ? new Date(draft.scheduledAt).toISOString() : null,
      });
    },
    onSuccess: () => {
      setDraft(EMPTY_DRAFT);
      adminToast.success('Draft saved');
      void queryClient.invalidateQueries({ queryKey: ['admin', 'announcements'] });
      onClose?.();
    },
    onError: (error) => {
      adminToast.error('Could not save draft', getErrorMessage(error) ?? undefined);
    },
  });
  const error = getErrorMessage(create.error);
  const canSave = Boolean(draft.title.trim() && draft.body.trim() && audience);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (canSave) create.mutate();
      }}
    >
      {error ? <Alert variant="error">{error}</Alert> : null}
      <Input
        label="Title"
        required
        maxLength={150}
        value={draft.title}
        onChange={(event) => setDraft((prev) => ({ ...prev, title: event.target.value }))}
      />
      <TextAreaField
        label="Message"
        required
        maxLength={20000}
        value={draft.body}
        onChange={(event) => setDraft((prev) => ({ ...prev, body: event.target.value }))}
      />

      <fieldset className="space-y-2.5">
        <legend className="text-xs font-medium text-fg">How should it reach people?</legend>
        {(
          [
            ['banner', 'Banner', 'Shown at the top of the app until dismissed.'],
            ['email', 'Email', 'Sent in batches to each recipient.'],
            ['both', 'Both', 'Banner and email to the same audience.'],
          ] as const
        ).map(([value, label, hint]) => (
          <label key={value} className="flex cursor-pointer items-start gap-2.5 text-sm">
            <input
              type="radio"
              name="delivery"
              checked={draft.delivery === value}
              onChange={() => setDraft((prev) => ({ ...prev, delivery: value }))}
              className="mt-1"
            />
            <span>
              <span className="block font-medium text-fg">{label}</span>
              <span className="block text-xs text-fg-muted">{hint}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <SelectField
        label="Audience"
        required
        value={draft.segment}
        onChange={(event) =>
          setDraft((prev) => ({
            ...prev,
            segment: event.target.value as AnnouncementSegment | '',
            planId: '',
            countryCode: '',
          }))
        }
      >
        <option value="">Choose a segment</option>
        {AUDIENCE_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </SelectField>

      {draft.segment === 'plan_subscribers' ? (
        <SelectField
          label="Plan"
          required
          value={draft.planId}
          onChange={(event) => setDraft((prev) => ({ ...prev, planId: event.target.value }))}
        >
          <option value="">Choose a plan</option>
          {(plans.data ?? []).map((plan) => (
            <option key={plan.id} value={plan.id}>
              {plan.name}
            </option>
          ))}
        </SelectField>
      ) : null}

      {draft.segment === 'country' ? (
        <Input
          label="Country code"
          required
          maxLength={2}
          value={draft.countryCode}
          onChange={(event) => setDraft((prev) => ({ ...prev, countryCode: event.target.value }))}
        />
      ) : null}

      <Input
        label="Schedule"
        type="datetime-local"
        hint="Optional. After you confirm Send, it goes out at this time."
        value={draft.scheduledAt}
        onChange={(event) => setDraft((prev) => ({ ...prev, scheduledAt: event.target.value }))}
      />

      <DialogFooter>
        {onClose ? (
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" loading={create.isPending} disabled={!canSave}>
          Save draft
        </Button>
      </DialogFooter>
    </form>
  );
}
