import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import { ScreeningProvider } from './context/ScreeningContext';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { ROUTES } from './constants/routes';
import { Screen01Login } from './screens/Screen01Login';
import { Screen02Home } from './screens/Screen02Home';
import { Screen03Settings } from './screens/Screen03Settings';
import { Screen04NewPerson } from './screens/Screen04NewPerson';
import { Screen05Consent } from './screens/Screen05Consent';
import { Screen06FitnessCheck } from './screens/Screen06FitnessCheck';
import { Screen07Practice } from './screens/Screen07Practice';
import { Screen08KolamCopy } from './screens/Screen08KolamCopy';
import { Screen09MarketList } from './screens/Screen09MarketList';
import { Screen10PictureTalk } from './screens/Screen10PictureTalk';
import { Screen11ChangeCounting } from './screens/Screen11ChangeCounting';
import { Screen12DelayedRecall } from './screens/Screen12DelayedRecall';
import { Screen13KolamRecall } from './screens/Screen13KolamRecall';
import { Screen14FamilyQuestions } from './screens/Screen14FamilyQuestions';
import { Screen15Results } from './screens/Screen15Results';
import { Screen16ReferralSlip } from './screens/Screen16ReferralSlip';
import { Screen17FollowUpList } from './screens/Screen17FollowUpList';

const RequireAuth: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }
  return children;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path={ROUTES.LOGIN} element={<Screen01Login />} />
      <Route path={ROUTES.HOME} element={<RequireAuth><Screen02Home /></RequireAuth>} />
      <Route path={ROUTES.SETTINGS} element={<RequireAuth><Screen03Settings /></RequireAuth>} />
      <Route path={ROUTES.FOLLOW_UP} element={<RequireAuth><Screen17FollowUpList /></RequireAuth>} />
      <Route path={ROUTES.NEW_PERSON} element={<RequireAuth><Screen04NewPerson /></RequireAuth>} />
      <Route path={ROUTES.CONSENT} element={<RequireAuth><Screen05Consent /></RequireAuth>} />
      <Route path={ROUTES.FITNESS_CHECK} element={<RequireAuth><Screen06FitnessCheck /></RequireAuth>} />
      <Route path={ROUTES.PRACTICE} element={<RequireAuth><Screen07Practice /></RequireAuth>} />
      <Route path={ROUTES.KOLAM_COPY} element={<RequireAuth><Screen08KolamCopy /></RequireAuth>} />
      <Route path={ROUTES.MARKET_LIST} element={<RequireAuth><Screen09MarketList /></RequireAuth>} />
      <Route path={ROUTES.PICTURE_TALK} element={<RequireAuth><Screen10PictureTalk /></RequireAuth>} />
      <Route path={ROUTES.CHANGE_COUNTING} element={<RequireAuth><Screen11ChangeCounting /></RequireAuth>} />
      <Route path={ROUTES.DELAYED_RECALL} element={<RequireAuth><Screen12DelayedRecall /></RequireAuth>} />
      <Route path={ROUTES.KOLAM_RECALL} element={<RequireAuth><Screen13KolamRecall /></RequireAuth>} />
      <Route path={ROUTES.FAMILY_QUESTIONS} element={<RequireAuth><Screen14FamilyQuestions /></RequireAuth>} />
      <Route path={ROUTES.RESULTS} element={<RequireAuth><Screen15Results /></RequireAuth>} />
      <Route path={ROUTES.REFERRAL_SLIP} element={<RequireAuth><Screen16ReferralSlip /></RequireAuth>} />
      <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
    </Routes>
  );
};

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SettingsProvider>
          <ScreeningProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </ScreeningProvider>
        </SettingsProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
};

export default App;
