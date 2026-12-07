import { describe, expect, it } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { Screen01Login } from './Screen01Login';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 1 — Login', () => {
  it('renders Ninaivu Tamil & English branding, keypad 0-9, and demo login helper', () => {
    renderWithProviders(<Screen01Login />, '/login');

    expect(screen.getByText('நினைவு')).toBeInTheDocument();
    expect(screen.getByText('Ninaivu')).toBeInTheDocument();
    for (const d of ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']) {
      expect(screen.getByRole('button', { name: d })).toBeInTheDocument();
    }

    fireEvent.click(screen.getByText(/Fill Demo Credentials/i));
    expect(screen.getByLabelText('PIN entered: 4 of 4 digits')).toBeInTheDocument();
  });

  it('switches worker interface language between Tamil and English', async () => {
    renderWithProviders(<Screen01Login />, '/login');
    fireEvent.click(screen.getByRole('button', { name: 'தமிழ்' }));
    await waitFor(() => {
      expect(screen.getByText('பணியாளர் எண்')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'English' }));
    await waitFor(() => {
      expect(screen.getByText('Worker ID')).toBeInTheDocument();
    });
  });
});
