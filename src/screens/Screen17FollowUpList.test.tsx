import { describe, expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { Screen17FollowUpList } from './Screen17FollowUpList';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 17 — Follow-up List', () => {
  it('renders Repeats and Referred tabs and switches between them', () => {
    renderWithProviders(<Screen17FollowUpList />, '/lists?tab=repeat');
    expect(screen.getByRole('button', { name: 'Repeats' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Referred' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Referred' }));
    expect(screen.getByText(/No follow-up cases in this list yet/i)).toBeInTheDocument();
  });
});
