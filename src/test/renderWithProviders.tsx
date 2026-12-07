import React from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { SettingsProvider } from '../context/SettingsContext';
import { ScreeningProvider } from '../context/ScreeningContext';

export function renderWithProviders(
  ui: React.ReactElement,
  initialRoute: string = '/',
) {
  return render(
    <AuthProvider>
      <SettingsProvider>
        <ScreeningProvider>
          <MemoryRouter initialEntries={[initialRoute]}>{ui}</MemoryRouter>
        </ScreeningProvider>
      </SettingsProvider>
    </AuthProvider>,
  );
}
