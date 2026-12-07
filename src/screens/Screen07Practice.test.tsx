import { describe, expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { Screen07Practice } from './Screen07Practice';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 7 — Practice', () => {
  it('renders both two-dot canvas and Banana/Mango/Guava interactive tapping exercise', () => {
    renderWithProviders(<Screen07Practice />, '/screening/practice');
    expect(screen.getByRole('img', { name: /join the two dots/i })).toBeInTheDocument();
    const mangoBtn = screen.getByRole('button', { name: /Mango/i });
    fireEvent.click(mangoBtn);
    expect(mangoBtn.className).toContain('bg-[#F7E3AC]');
    expect(screen.getByRole('button', { name: /Ready/i })).toBeInTheDocument();
  });
});
