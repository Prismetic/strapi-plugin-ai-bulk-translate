import { describe, expect, it } from 'vitest';

import config, { DEFAULT_SYSTEM_PROMPT_MAX_LENGTH } from './index';

describe('plugin config', () => {
  it('keeps the system prompt limit at 4000 unless a host raises it', () => {
    expect(config.default().systemPromptMaxLength).toBe(DEFAULT_SYSTEM_PROMPT_MAX_LENGTH);
    expect(DEFAULT_SYSTEM_PROMPT_MAX_LENGTH).toBe(4000);
  });

  it.each([1, 20000])('accepts systemPromptMaxLength %s', (systemPromptMaxLength) => {
    expect(() => config.validator({ systemPromptMaxLength })).not.toThrow();
  });

  // Refused at startup: a limit of zero or a fraction would only surface later, as a settings page
  // that rejects every prompt.
  it.each([0, -1, 1.5, '20000', null])(
    'rejects systemPromptMaxLength %s at startup',
    (systemPromptMaxLength) => {
      expect(() => config.validator({ systemPromptMaxLength })).toThrow(/systemPromptMaxLength/);
    }
  );
});
