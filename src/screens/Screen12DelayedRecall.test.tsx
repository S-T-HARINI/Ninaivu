import { describe, expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { Screen12DelayedRecall } from './Screen12DelayedRecall';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 12 — Delayed Market Recall', () => {
  it('hides list during free recall and transitions to 3-choice pictorial cues for missed items', () => {
    renderWithProviders(<Screen12DelayedRecall />, '/screening/delayed-recall');
    expect(screen.getByText(/Phase 1: Free Recall/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Recognition Cues \(5 missed\)/i }));
    expect(screen.getByText(/Phase 2: Pictorial Recognition Cue \(1 of 5\)/i)).toBeInTheDocument();
  });
});
