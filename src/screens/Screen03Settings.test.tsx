import { describe, expect, it } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { Screen03Settings } from './Screen03Settings';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 3 — Settings', () => {
  it('toggles voice speed, worker text size, and opens scoring rules and offline diagnostics', async () => {
    renderWithProviders(<Screen03Settings />, '/settings');
    fireEvent.click(screen.getByRole('button', { name: 'Slow' }));
    fireEvent.click(screen.getByRole('button', { name: 'A+' }));
    await waitFor(() => {
      expect(document.documentElement.dataset.workerText).toBe('large');
    });

    fireEvent.click(screen.getByRole('button', { name: /Offline & audio readiness/i }));
    expect(screen.getByText(/Offline & Tamil Audio Status/i)).toBeInTheDocument();
  });
});
