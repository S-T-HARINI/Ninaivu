import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { Screen13KolamRecall } from './Screen13KolamRecall';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 13 — Kolam From Memory', () => {
  it('renders empty 3x3 dot grid without showing the reference kolam model', () => {
    renderWithProviders(<Screen13KolamRecall />, '/screening/kolam-recall');
    expect(
      screen.queryByRole('img', { name: /Reference 3 by 3 sikku kolam pattern/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: /Draw the kolam from memory/i }),
    ).toBeInTheDocument();
  });
});
