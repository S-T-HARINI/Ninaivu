import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { PrototypeBanner } from '../components/ui/PrototypeBanner';
import { TrafficLightCard } from '../components/ui/TrafficLightCard';
import { translationsEn } from '../i18n/translations.en';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Screen 15 Results components', () => {
  it('renders unvalidated prototype banner and non-color-only traffic light card', () => {
    renderWithProviders(
      <>
        <PrototypeBanner />
        <TrafficLightCard
          trafficLight="amber"
          headline="Amber: Repeat in 6 Months"
          recommendation="Schedule repeat screening in 6 months."
        />
      </>,
      '/screening/results',
    );
    expect(screen.getByText(/PROTOTYPE — NOT CLINICALLY VALIDATED/i)).toBeInTheDocument();
    expect(screen.getByText('Amber: Repeat in 6 Months')).toBeInTheDocument();
    expect(screen.getByText('Schedule repeat screening in 6 months.')).toBeInTheDocument();
  });

  it('clearly labels family score with direction (Yes = 0 pt, No = 1 pt)', () => {
    expect(translationsEn.results.familyScore).toBe(
      'Family Score — Lower indicates more reported difficulties (Yes = 0 pt, No = 1 pt)',
    );
  });
});
