import { describe, expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { Screen05Consent } from './Screen05Consent';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 5 — Consent', () => {
  it('requires participant consent before Continue and treats voice/family consent as independent', () => {
    renderWithProviders(<Screen05Consent />, '/screening/consent');
    const continueBtn = screen.getByRole('button', { name: /Continue/i });
    expect(continueBtn).toBeDisabled();

    fireEvent.click(screen.getByLabelText(/Participant agrees/i));
    // Voice recording consent is still unchecked, yet Continue must be enabled
    expect(continueBtn).toBeEnabled();
    expect(screen.getByRole('button', { name: /Does not agree/i })).toBeInTheDocument();
  });
});
