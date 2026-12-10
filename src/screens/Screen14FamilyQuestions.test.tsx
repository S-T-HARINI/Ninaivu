import { describe, expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { Screen14FamilyQuestions } from './Screen14FamilyQuestions';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 14 — Family Questions', () => {
  it('presents final Ninaivu informant questions one at a time, shows Not applicable only on Q8, and advances progress dots', () => {
    renderWithProviders(<Screen14FamilyQuestions />, '/screening/family-questions');
    expect(screen.getByText(/Ninaivu informant questions/i)).toBeInTheDocument();
    expect(screen.getByText(/Question 1 of 8/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Not applicable/i })).not.toBeInTheDocument();

    for (let i = 1; i <= 7; i += 1) {
      fireEvent.click(screen.getByRole('button', { name: /Yes/i }));
    }
    expect(screen.getByText(/Question 8 of 8/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Not applicable/i })).toBeInTheDocument();
  });
});
