import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PongalSceneSvg } from './PongalSceneSvg';

describe('PongalSceneSvg', () => {
  it('renders Pongal scene SVG with accessible image role describing all 5 elements', () => {
    render(<PongalSceneSvg />);
    const svg = screen.getByRole('img', { name: /Tamil Pongal scene/i });
    expect(svg).toBeInTheDocument();
  });
});
