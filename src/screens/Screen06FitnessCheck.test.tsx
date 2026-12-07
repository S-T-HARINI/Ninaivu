import { describe, expect, it } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { Screen06FitnessCheck } from './Screen06FitnessCheck';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 6 — Fitness Check', () => {
  it('triggers urgent clinical assessment stop when sudden confusion (Alert = No) is selected', async () => {
    renderWithProviders(<Screen06FitnessCheck />, '/screening/fitness');

    const noButtons = screen.getAllByRole('button', { name: 'No' });
    // Last "No" button corresponds to "Alert, usual self today?"
    fireEvent.click(noButtons[noButtons.length - 1]);
    fireEvent.click(screen.getByRole('button', { name: /Next/i }));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: /Urgent Clinical Assessment Needed/i }),
      ).toBeInTheDocument();
    });
  });
});
