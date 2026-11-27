import { z } from 'zod';

import { TEMPERATURE_RANGE } from '../config';

/**
 * Validated server-side because the browser is not the only way to reach this route, and because
 * an out-of-range temperature must be *refused* rather than quietly corrected. A UI that clamped
 * would send a legal value and the operator would never learn their number was ignored.
 *
 * Both fields are optional so one can be changed without restating the other, but an update that
 * carries neither is rejected: a request that changes nothing should not report success.
 *
 * Built per request from the configured `systemPromptMaxLength`, so a host's `config/plugins.ts`
 * is honoured the same way as every other option.
 */
export const createSettingsUpdateSchema = (systemPromptMaxLength: number) =>
  z
    .object({
      systemPrompt: z
        .string()
        .trim()
        .min(1, 'The system prompt cannot be empty')
        .max(
          systemPromptMaxLength,
          `The system prompt cannot exceed ${systemPromptMaxLength} characters`
        )
        .optional(),
      temperature: z
        .number()
        .min(TEMPERATURE_RANGE.min, `Temperature must be at least ${TEMPERATURE_RANGE.min}`)
        .max(TEMPERATURE_RANGE.max, `Temperature must be at most ${TEMPERATURE_RANGE.max}`)
        .optional(),
    })
    .strict()
    .refine(
      (input) => input.systemPrompt !== undefined || input.temperature !== undefined,
      'Provide a system prompt or a temperature to change'
    );

export type SettingsUpdateInput = z.infer<ReturnType<typeof createSettingsUpdateSchema>>;
