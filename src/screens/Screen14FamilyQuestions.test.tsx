import { describe, expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { Screen14FamilyQuestions } from './Screen14FamilyQuestions';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 14 — Family Questions', () => {
  it('presents clearly labelled draft questions one at a time and advances progress dots', () => {
    renderWithProviders(<Screen14FamilyQuestions />, '/screening/family-questions');
    expect(screen.getByText(/Draft informant questions/i)).toBeInTheDocument();
    expect(screen.getByText(/Question 1 of 8/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Yes/i }));
    expect(screen.getByText(/Question 2 of 8/i)).toBeInTheDocument();
  });
});
