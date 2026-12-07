import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DomainProfileChart } from './DomainProfileChart';

describe('DomainProfileChart', () => {
  it('renders Recharts domain profile card heading', () => {
    render(
      <DomainProfileChart
        observations={[
          {
            domain: 'memory',
            labelEn: 'Memory',
            labelTa: 'நினைவு',
            status: 'usual',
            score: 15,
            maxScore: 18,
            summaryEn: 'Usual',
            summaryTa: 'இயல்பு',
            isMissingData: false,
          },
        ]}
      />,
    );
    expect(screen.getByText(/Cognitive Domain Profile/i)).toBeInTheDocument();
  });
});
