import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { Screen16ReferralSlip } from './Screen16ReferralSlip';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 16 — Referral Slip', () => {
  it('renders cleanly when no active referral is selected and provides Home navigation', () => {
    renderWithProviders(<Screen16ReferralSlip />, '/screening/referral');
    expect(screen.getByText('Referral slip')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Home' }).length).toBeGreaterThanOrEqual(1);
  });
});
