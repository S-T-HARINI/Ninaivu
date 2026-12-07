import { describe, expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { Screen09MarketList } from './Screen09MarketList';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 9 — Market List', () => {
  it('keeps checklist hidden by default and reveals 5 Tamil items when worker opens checklist', () => {
    renderWithProviders(<Screen09MarketList />, '/screening/market-list');
    expect(screen.getByText(/Trial 1 of 2/i)).toBeInTheDocument();
    expect(screen.queryByText('தக்காளி')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Worker: mark recalled items/i }));
    expect(screen.getByText('தக்காளி')).toBeInTheDocument();
    expect(screen.getByText('தேங்காய்')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Start Trial 2/i }));
    expect(screen.getByText(/Trial 2 of 2/i)).toBeInTheDocument();
  });
});
