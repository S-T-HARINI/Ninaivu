import { describe, expect, it } from 'vitest';
import { checkSuddenConfusionOverride } from './deliriumRule';

describe('Sudden confusion delirium rule', () => {
  it('triggers when alertUsualSelf is false and stays false otherwise', () => {
    expect(checkSuddenConfusionOverride(undefined)).toBe(false);
    expect(
      checkSuddenConfusionOverride({
        vision: 'yes',
        hearing: 'yes',
        fingerDrawing: 'yes',
        alertUsualSelf: true,
        checkedAt: 1,
      }),
    ).toBe(false);
    expect(
      checkSuddenConfusionOverride({
        vision: 'yes',
        hearing: 'yes',
        fingerDrawing: 'yes',
        alertUsualSelf: false,
        checkedAt: 1,
      }),
    ).toBe(true);
  });
});
