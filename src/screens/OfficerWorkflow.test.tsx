import React from 'react';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { SettingsProvider } from '../context/SettingsContext';
import { ScreeningProvider } from '../context/ScreeningContext';
import { AppRoutes } from '../App';
import { ROUTES } from '../constants/routes';

function renderAppAt(initialRoute: string) {
  return render(
    <AuthProvider>
      <SettingsProvider>
        <ScreeningProvider>
          <MemoryRouter initialEntries={[initialRoute]}>
            <AppRoutes />
          </MemoryRouter>
        </ScreeningProvider>
      </SettingsProvider>
    </AuthProvider>,
  );
}

describe('Officer dashboard UI & route-level RBAC enforcement', () => {
  it('blocks authenticated Health Worker from accessing /officer routes and redirects to Worker Home', async () => {
    const WorkerThenOfficerProbe: React.FC = () => {
      const { login, isAuthenticated } = useAuth();
      const navigate = useNavigate();
      const triedRef = React.useRef(false);

      React.useEffect(() => {
        void login('W-07', '1234', 'health_worker');
      }, [login]);

      React.useEffect(() => {
        if (isAuthenticated && !triedRef.current) {
          triedRef.current = true;
          navigate(ROUTES.OFFICER_HOME);
        }
      }, [isAuthenticated, navigate]);

      return null;
    };

    render(
      <AuthProvider>
        <SettingsProvider>
          <ScreeningProvider>
            <MemoryRouter initialEntries={[ROUTES.HOME]}>
              <WorkerThenOfficerProbe />
              <AppRoutes />
            </MemoryRouter>
          </ScreeningProvider>
        </SettingsProvider>
      </AuthProvider>,
    );

    // Must land back on Worker Home (NOT Officer Dashboard)
    await waitFor(
      () => {
        expect(screen.getByRole('button', { name: /New screening/i })).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
    expect(screen.queryByRole('button', { name: /Manage Workers/i })).not.toBeInTheDocument();
  });

  it('allows Demo PHC Officer login -> Add Worker -> see KPIs in Officer Dashboard', async () => {
    renderAppAt(ROUTES.LOGIN);

    fireEvent.click(screen.getByRole('button', { name: /PHC Medical Officer/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Go to Officer Login/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Go to Officer Login/i }));
    fireEvent.click(screen.getByText(/Evaluator Demo Officer Access/i));
    fireEvent.click(screen.getByRole('button', { name: /Fill Demo Officer Credentials/i }));
    fireEvent.click(screen.getByRole('button', { name: /Log in/i }));

    await waitFor(
      () => {
        expect(screen.getByText('Total Screened')).toBeInTheDocument();
        expect(screen.getByText('Active Workers')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Manage Workers/i })).toBeInTheDocument();
      },
      { timeout: 3000 },
    );

    // Navigate to Manage Workers and add a worker
    fireEvent.click(screen.getByRole('button', { name: /Manage Workers/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Add Worker/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Add Worker/i }));
    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Devi Priya' } });
    fireEvent.change(screen.getByLabelText(/^Age$/i), { target: { value: '31' } });
    fireEvent.change(screen.getByLabelText(/Worker User ID/i), { target: { value: 'HW-301' } });
    fireEvent.change(screen.getByLabelText(/Initial Password/i), { target: { value: 'Pass@301' } });
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), { target: { value: 'Pass@301' } });
    fireEvent.click(screen.getByRole('button', { name: /Create Worker/i }));

    await waitFor(
      () => {
        expect(screen.getByText('Devi Priya')).toBeInTheDocument();
        expect(screen.getByText('HW-301')).toBeInTheDocument();
        expect(screen.getByText(/registered successfully/i)).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  });

  it('redirects unauthenticated visitors on /officer directly to /login', async () => {
    render(
      <AuthProvider>
        <SettingsProvider>
          <ScreeningProvider>
            <MemoryRouter initialEntries={['/officer/workers']}>
              <Routes>
                <Route path="*" element={<AppRoutes />} />
              </Routes>
            </MemoryRouter>
          </ScreeningProvider>
        </SettingsProvider>
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /PHC Medical Officer/i })).toBeInTheDocument();
    });
  });
});
