import { describe, expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { Screen11ChangeCounting } from './Screen11ChangeCounting';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 11 — Change Counting', () => {
  it('constructs Indian currency change interactively and supports removing items', () => {
    renderWithProviders(<Screen11ChangeCounting />, '/screening/change-counting');
    expect(screen.getByText('Tomatoes ₹30')).toBeInTheDocument();
    expect(screen.getByText('You gave ₹50')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Add ₹10' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add ₹10' }));
    expect(screen.getByText('Change given: ₹20')).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: 'Remove ₹10' })[0]);
    expect(screen.getByText('Change given: ₹10')).toBeInTheDocument();
  });
});
