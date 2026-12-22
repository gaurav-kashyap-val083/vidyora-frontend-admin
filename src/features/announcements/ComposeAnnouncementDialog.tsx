import { zodResolver } from '@/lib/forms/zodResolver';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { RadioGroup } from '@/components/ui/RadioGroup';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { adminToast } from '@/components/ui/adminToast';
import { adminErrorMessage } from '@/lib/api/adminErrors';
import { useCreateAnnouncement } from '@/lib/api/endpoints/adminAnnouncements';

import { SEGMENT_OPTIONS } from './audience';

const schema = z
  .object({
    title: z.string().trim().min(1, 'Add a title.').max(150, 'Keep it under 150 characters.'),
    body: z
      .string()
      .trim()
      .min(1, 'Write the message.')
      .max(10_000, 'Keep it under 10,000 characters.'),
    delivery: z.enum(['banner', 'email', 'both']),
    segment: z.enum([
      'all_users',
      'all_creators',
      'plan_subscribers',
      'past_due_owners',
      'country',
    ]),
    plan_key: z.string().trim(),
    country_code: z.string().trim(),
  })
  .superRefine((value, ctx) => {
    if (value.segment === 'plan_subscribers' && !/^[a-z0-9_]{1,30}$/.test(value.plan_key)) {
      ctx.addIssue({
        code: 'custom',
        path: ['plan_key'],
        message: 'Enter the plan key, for example pro.',
      });
    }
    if (value.segment === 'country' && !/^[A-Za-z]{2}$/.test(value.country_code)) {
      ctx.addIssue({
        code: 'custom',
        path: ['country_code'],
        message: 'Use a 2-letter country code.',
      });
    }
  });
type FormValues = z.infer<typeof schema>;

const DELIVERY = [
  { value: 'banner', label: 'Banner', description: 'Shown at the top of the app until dismissed.' },
  { value: 'email', label: 'Email', description: 'Sent in batches to each recipient.' },
  { value: 'both', label: 'Banner and email', description: 'Both of the above.' },
];

export function ComposeAnnouncementDialog({ onClose }: { onClose: () => void }) {
  const create = useCreateAnnouncement();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      body: '',
      delivery: 'banner',
      segment: 'all_users',
      plan_key: '',
      country_code: '',
    },
  });
  const segment = useWatch({ control: form.control, name: 'segment' });

  const submit = form.handleSubmit(async (values) => {
    try {
      await create.mutateAsync({
        title: values.title,
        body: values.body,
        delivery: values.delivery,
        audience: {
          segment: values.segment,
          plan_key: values.segment === 'plan_subscribers' ? values.plan_key : null,
          country_code: values.segment === 'country' ? values.country_code.toUpperCase() : null,
        },
      });
      adminToast.success('Draft saved', 'A super admin can send it from the list.');
      onClose();
    } catch {
      // Shown in the dialog.
    }
  });

  return (
    <Dialog open onOpenChange={(open) => (open || create.isPending ? undefined : onClose())}>
      <DialogContent size="md">
        <form onSubmit={submit} noValidate className="space-y-4">
          <DialogHeader>
            <DialogTitle>New announcement</DialogTitle>
            <DialogDescription>
              Saved as a draft first. Nothing goes out until it is sent.
            </DialogDescription>
          </DialogHeader>
          <Input
            label="Title"
            {...form.register('title')}
            error={form.formState.errors.title?.message}
            required
          />
          <Textarea
            label="Message"
            rows={5}
            {...form.register('body')}
            error={form.formState.errors.body?.message}
            required
          />
          <Controller
            control={form.control}
            name="delivery"
            render={({ field }) => (
              <RadioGroup
                legend="How should it reach people?"
                options={DELIVERY}
                value={field.value}
                onValueChange={field.onChange}
              />
            )}
          />
          <Controller
            control={form.control}
            name="segment"
            render={({ field }) => (
              <Select
                label="Audience"
                value={field.value}
                onValueChange={field.onChange}
                options={SEGMENT_OPTIONS}
              />
            )}
          />
          {segment === 'plan_subscribers' ? (
            <Input
              label="Plan key"
              placeholder="pro"
              {...form.register('plan_key')}
              error={form.formState.errors.plan_key?.message}
            />
          ) : null}
          {segment === 'country' ? (
            <Input
              label="Country code"
              placeholder="IN"
              {...form.register('country_code')}
              error={form.formState.errors.country_code?.message}
            />
          ) : null}
          {create.error ? (
            <p role="alert" className="text-xs text-danger-600 dark:text-danger-100">
              {adminErrorMessage(create.error)}
            </p>
          ) : null}
          <DialogFooter>
            <Button variant="secondary" onClick={onClose} disabled={create.isPending}>
              Cancel
            </Button>
            <Button type="submit" loading={create.isPending}>
              Save draft
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
