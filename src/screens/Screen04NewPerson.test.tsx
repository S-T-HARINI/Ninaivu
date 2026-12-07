import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { Screen04NewPerson } from './Screen04NewPerson';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 4 — New Person', () => {
  it('displays anonymous Study ID and never collects participant names', () => {
    renderWithProviders(<Screen04NewPerson />, '/screening/new-person');
    expect(screen.getByText(/Study ID/i)).toBeInTheDocument();
    expect(screen.getByText(/No participant names/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Name/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Daily' })).toBeInTheDocument();
  });
});
