import { describe, expect, it } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { Screen01Login } from './Screen01Login';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 1 — Two-Role Selection & Login', () => {
  it('renders Ninaivu branding, role selection cards, and Tamil/English toggle', async () => {
    renderWithProviders(<Screen01Login />, '/login');

    expect(screen.getByText('நினைவு')).toBeInTheDocument();
    expect(screen.getByText('Ninaivu')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /PHC Medical Officer/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Health Worker/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'தமிழ்' }));
    await waitFor(() => {
      expect(screen.getByText('ஆரம்ப சுகாதார நிலைய மருத்துவர்')).toBeInTheDocument();
      expect(screen.getByText('சுகாதாரப் பணியாளர்')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'English' }));
    await waitFor(() => {
      expect(screen.getByText('PHC Medical Officer')).toBeInTheDocument();
    });
  });

  it('shows Health Worker login with show/hide password, demo helper, and officer registration error', async () => {
    renderWithProviders(<Screen01Login />, '/login');

    fireEvent.click(screen.getByRole('button', { name: /Health Worker/i }));
    expect(screen.getByLabelText(/Worker User ID/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password$/i)).toHaveAttribute('type', 'password');

    // Toggle show/hide password
    fireEvent.click(screen.getByRole('button', { name: /Show password/i }));
    expect(screen.getByLabelText(/^Password$/i)).toHaveAttribute('type', 'text');

    // Expand evaluator demo helper and fill demo worker credentials
    fireEvent.click(screen.getByText(/Evaluator Demo Worker Access/i));
    fireEvent.click(screen.getByRole('button', { name: /Fill Demo Credentials/i }));
    expect(screen.getByLabelText(/Worker User ID/i)).toHaveValue('W-07');
    expect(screen.getByLabelText(/^Password$/i)).toHaveValue('1234');

    // Unregistered worker shows exact guidance message
    fireEvent.change(screen.getByLabelText(/Worker User ID/i), {
      target: { value: 'UNKNOWN-99' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'Secret@123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Log in/i }));

    await waitFor(
      () => {
        expect(
          screen.getByText(/Please contact your PHC Medical Officer to register your account./i),
        ).toBeInTheDocument();
      },
      { timeout: 5000 },
    );
  });

  it('shows PHC Medical Officer setup by default before first officer exists, and supports Officer login', async () => {
    renderWithProviders(<Screen01Login />, '/login');

    fireEvent.click(screen.getByRole('button', { name: /PHC Medical Officer/i }));
    await waitFor(() => {
      expect(screen.getByText(/Set Up PHC Medical Officer Account/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Go to Officer Login/i }));
    expect(screen.getByLabelText(/Officer User ID/i)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Evaluator Demo Officer Access/i));
    fireEvent.click(screen.getByRole('button', { name: /Fill Demo Officer Credentials/i }));
    expect(screen.getByLabelText(/Officer User ID/i)).toHaveValue('O-01');
    expect(screen.getByLabelText(/^Password$/i)).toHaveValue('Officer@123');

    fireEvent.click(screen.getByRole('button', { name: /Back to role selection/i }));
    expect(screen.getByRole('button', { name: /Health Worker/i })).toBeInTheDocument();
  });
});
