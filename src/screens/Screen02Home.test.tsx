import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { Screen02Home } from './Screen02Home';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 2 — Home Dashboard', () => {
  it('renders New Screening, 2x2 dashboard cards, and bottom navigation', () => {
    renderWithProviders(<Screen02Home />, '/');
    expect(screen.getByRole('button', { name: /New screening/i })).toBeInTheDocument();
    expect(screen.getByText('Repeats due')).toBeInTheDocument();
    expect(screen.getByText('Referred')).toBeInTheDocument();
    expect(screen.getByText('Paused')).toBeInTheDocument();
    expect(screen.getByText('Practice')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: /Health worker navigation/i })).toBeInTheDocument();
  });
});
