import { describe, expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { Screen10PictureTalk } from './Screen10PictureTalk';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 10 — Festival Picture Talk', () => {
  it('displays exact Pongal JPG photograph, 10 checklist elements, and activity bonus without participant timer', () => {
    renderWithProviders(<Screen10PictureTalk />, '/screening/picture-talk');
    const img = screen.getByRole('img', { name: /Tamil Pongal scene/i }) as HTMLImageElement;
    expect(img).toBeInTheDocument();
    expect(img.getAttribute('src')).toBe('/images/pongal/pongal-scene.jpg');
    expect(screen.getByRole('button', { name: /Start Listening/i })).toBeInTheDocument();

    const potBtn = screen.getByRole('button', { name: 'Pot boiling over' });
    fireEvent.click(potBtn);
    expect(screen.getByText(/1\/10 elements/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Described overall activity/i }));
    expect(screen.getByText(/\+ activity \(\+2\)/i)).toBeInTheDocument();
  });
});
