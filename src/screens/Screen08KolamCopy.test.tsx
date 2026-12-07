import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { Screen08KolamCopy } from './Screen08KolamCopy';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 8 — Kolam Copy', () => {
  it('displays exact 3x3 sikku kolam model, drawing canvas, and Start again (1 left) control', () => {
    renderWithProviders(<Screen08KolamCopy />, '/screening/kolam-copy');
    expect(screen.getByRole('img', { name: /Reference 3 by 3 sikku kolam pattern/i })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Draw the 3 by 3 sikku kolam here/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Start again \(1 left\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Finished' })).toBeInTheDocument();
  });
});
