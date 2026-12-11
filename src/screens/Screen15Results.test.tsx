import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { PrototypeBanner } from '../components/ui/PrototypeBanner';
import { TrafficLightCard } from '../components/ui/TrafficLightCard';
import { translationsEn } from '../i18n/translations.en';
import { getFamilyRiskCardStyle, ResultActionButtons } from './Screen15Results';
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

  it('labels family score explicitly as Family Risk Score — Higher indicates more reported difficulties', () => {
    expect(translationsEn.results.familyScore).toBe(
      'Family Risk Score — Higher indicates more reported difficulties',
    );
  });

  it('maps Family Risk Score card dynamically to green, amber, coral/red, and neutral grey', () => {
    // 0/8 with complete known responses -> soft green
    const completeZero = getFamilyRiskCardStyle(0, 0);
    expect(completeZero.tone).toBe('green');
    expect(completeZero.containerClass).toContain('#D6EBDD');

    // 1-2/8 -> soft amber
    expect(getFamilyRiskCardStyle(1, 0).tone).toBe('amber');
    expect(getFamilyRiskCardStyle(2, 0).tone).toBe('amber');
    expect(getFamilyRiskCardStyle(2, 0).containerClass).toContain('#F7E3AC');

    // 3-8/8 -> soft coral/red (e.g., 3/8, 7/8, 8/8)
    expect(getFamilyRiskCardStyle(3, 0).tone).toBe('coral');
    const highRisk = getFamilyRiskCardStyle(7, 0);
    expect(highRisk.tone).toBe('coral');
    expect(highRisk.containerClass).toContain('#F4D1C5');
    expect(highRisk.valueClass).toContain('#8C240B');

    // Unavailable / insufficient info -> neutral grey
    const unavailable = getFamilyRiskCardStyle(null, 8);
    expect(unavailable.tone).toBe('grey');
    expect(unavailable.containerClass).toContain('#ECEAE4');

    // 0/8 with incomplete/unknown responses -> neutral grey (not treated as confirmed normal green)
    const partialZero = getFamilyRiskCardStyle(0, 3);
    expect(partialZero.tone).toBe('grey');
    expect(partialZero.subtext).toMatch(/incomplete/i);
  });

  it('shows classification-specific clinical action buttons for Red, Amber, and Green results', () => {
    const noop = () => {};

    // RED: Refer to PHC Doctor only (no Schedule Repeat button)
    const { rerender } = renderWithProviders(
      <ResultActionButtons
        trafficLight="red"
        labels={translationsEn.results}
        onScheduleRepeat={noop}
        onRefer={noop}
        onDownloadReport={noop}
        onDone={noop}
      />,
      '/screening/results',
    );
    expect(screen.getByRole('button', { name: 'Refer to PHC Doctor' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Schedule Repeat/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download Report' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Done' })).toBeInTheDocument();

    // AMBER: Schedule Repeat in 6 Months only (no Refer button)
    rerender(
      <ResultActionButtons
        trafficLight="amber"
        labels={translationsEn.results}
        onScheduleRepeat={noop}
        onRefer={noop}
        onDownloadReport={noop}
        onDone={noop}
      />,
    );
    expect(screen.getByRole('button', { name: 'Schedule Repeat in 6 Months' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Refer/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download Report' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Done' })).toBeInTheDocument();

    // GREEN: Unchanged
    rerender(
      <ResultActionButtons
        trafficLight="green"
        labels={translationsEn.results}
        onScheduleRepeat={noop}
        onRefer={noop}
        onDownloadReport={noop}
        onDone={noop}
      />,
    );
    expect(screen.getByRole('button', { name: 'Schedule repeat' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refer' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download Report' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Done' })).toBeInTheDocument();
  });
});
