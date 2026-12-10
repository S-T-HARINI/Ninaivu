import { describe, expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { Screen11ChangeCounting } from './Screen11ChangeCounting';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 11 — Shop Calculations', () => {
  it('constructs Indian currency change interactively for Milk packet ₹30 -> ₹50 and supports removing items', () => {
    renderWithProviders(<Screen11ChangeCounting />, '/screening/change-counting');
    expect(screen.getByText(/Milk packet/i)).toBeInTheDocument();
    expect(screen.getByText(/Customer gives ₹50/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Add ₹10' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add ₹10' }));
    expect(screen.getByText('Amount shown: ₹20')).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: 'Remove ₹10' })[0]);
    expect(screen.getByText('Amount shown: ₹10')).toBeInTheDocument();
  });
});
