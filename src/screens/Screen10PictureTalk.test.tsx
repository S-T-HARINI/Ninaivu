import { describe, expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { Screen10PictureTalk } from './Screen10PictureTalk';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 10 — Festival Picture Talk', () => {
  it('displays Pongal scene illustration without a participant countdown timer', () => {
    renderWithProviders(<Screen10PictureTalk />, '/screening/picture-talk');
    expect(
      screen.getByRole('img', { name: /Tamil Pongal scene/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Start Listening/i })).toBeInTheDocument();

    const potBtn = screen.getByRole('button', { name: 'Pongal pot' });
    fireEvent.click(potBtn);
    expect(screen.getByText(/1\/5 elements/i)).toBeInTheDocument();
  });
});
