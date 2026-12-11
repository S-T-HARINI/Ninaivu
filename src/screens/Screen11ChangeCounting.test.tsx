import { describe, expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { Screen11ChangeCounting } from './Screen11ChangeCounting';
import { DEFAULT_CHANGE_PROBLEMS } from '../constants/currencyProblems';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 11 — Shop Calculations', () => {
  it('sets Milk packet price to ₹20 -> ₹50 paid (expected change ₹30; ₹20 rejected) while preserving Problems 2 & 3', () => {
    expect(DEFAULT_CHANGE_PROBLEMS[0].priceRupees).toBe(20);
    expect(DEFAULT_CHANGE_PROBLEMS[0].paidRupees).toBe(50);
    expect(DEFAULT_CHANGE_PROBLEMS[0].expectedChangeRupees).toBe(30);
    expect(DEFAULT_CHANGE_PROBLEMS[0].maxPoints).toBe(3);

    expect(DEFAULT_CHANGE_PROBLEMS[1].expectedChangeRupees).toBe(40);
    expect(DEFAULT_CHANGE_PROBLEMS[1].maxPoints).toBe(5);
    expect(DEFAULT_CHANGE_PROBLEMS[2].expectedChangeRupees).toBe(40);
    expect(DEFAULT_CHANGE_PROBLEMS[2].maxPoints).toBe(7);

    renderWithProviders(<Screen11ChangeCounting />, '/screening/change-counting');
    const milkHeading = screen.getByText(/Milk packet/i);
    expect(milkHeading).toBeInTheDocument();
    expect(milkHeading.textContent).toContain('₹20');
    expect(screen.getByText(/Customer gives ₹50/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Add ₹20' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add ₹10' }));
    expect(screen.getByText('Amount shown: ₹30')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Remove ₹10' }));
    expect(screen.getByText('Amount shown: ₹20')).toBeInTheDocument();
  });
});
