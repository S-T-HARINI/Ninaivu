import { describe, expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { Screen10PictureTalk } from './Screen10PictureTalk';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 10 — Festival Picture Talk', () => {
  it('displays exact Pongal JPG photograph and Tamil checklist/controls below the picture', () => {
    renderWithProviders(<Screen10PictureTalk />, '/screening/picture-talk');
    const img = screen.getByRole('img', { name: /Tamil Pongal scene/i }) as HTMLImageElement;
    expect(img).toBeInTheDocument();
    expect(img.getAttribute('src')).toBe('/images/pongal/pongal-scene.jpg');
    expect(screen.getByRole('button', { name: /கேட்கத் தொடங்கு/ })).toBeInTheDocument();

    const potBtn = screen.getByRole('button', { name: 'பொங்கல் பானை' });
    fireEvent.click(potBtn);
    expect(screen.getByText(/1\/10 கூறுகள்/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /முழுச் செயலையும் விவரித்தார்/ }));
    expect(screen.getByText(/\+ செயல் \(\+2\)/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Finished' })).toBeInTheDocument();
  });
});
