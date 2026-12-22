import { z } from 'zod';

export const planDetailsSchema = z.object({
  key: z
    .string()
    .regex(/^[a-z][a-z0-9_]{1,29}$/, '2-30 characters: lowercase letters, digits and underscores.'),
  name: z.string().trim().min(1, 'Give the plan a name.').max(50, 'Keep it under 50 characters.'),
  description: z.string().max(300, 'Keep it under 300 characters.'),
  position: z
    .number({ error: 'Enter a position from 1 to 100.' })
    .int('Use a whole number.')
    .min(1, 'Enter a position from 1 to 100.')
    .max(100, 'Enter a position from 1 to 100.'),
  is_public: z.boolean(),
  is_active: z.boolean(),
  highlight: z.boolean(),
});

export type PlanDetailsValues = z.infer<typeof planDetailsSchema>;

export const EMPTY_PLAN_DETAILS: PlanDetailsValues = {
  key: '',
  name: '',
  description: '',
  position: 1,
  is_public: true,
  is_active: true,
  highlight: false,
};
