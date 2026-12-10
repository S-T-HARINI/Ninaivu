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
import { ScreenOfficerDashboard } from './screens/ScreenOfficerDashboard';
import { ScreenOfficerWorkers } from './screens/ScreenOfficerWorkers';
import { ScreenOfficerWorkerDetail } from './screens/ScreenOfficerWorkerDetail';
import { ScreenOfficerRecords } from './screens/ScreenOfficerRecords';

const RequireWorker: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { isAuthenticated, isOfficer } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }
  if (isOfficer) {
    return <Navigate to={ROUTES.OFFICER_HOME} replace />;
  }
  return children;
};

const RequireOfficer: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { isAuthenticated, isOfficer } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }
  if (!isOfficer) {
    return <Navigate to={ROUTES.HOME} replace />;
  }
  return children;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path={ROUTES.LOGIN} element={<Screen01Login />} />

      {/* PHC Medical Officer routes */}
      <Route path={ROUTES.OFFICER_HOME} element={<RequireOfficer><ScreenOfficerDashboard /></RequireOfficer>} />
      <Route path={ROUTES.OFFICER_WORKERS} element={<RequireOfficer><ScreenOfficerWorkers /></RequireOfficer>} />
      <Route path={ROUTES.OFFICER_WORKER_DETAIL} element={<RequireOfficer><ScreenOfficerWorkerDetail /></RequireOfficer>} />
      <Route path={ROUTES.OFFICER_RECORDS} element={<RequireOfficer><ScreenOfficerRecords /></RequireOfficer>} />

      {/* Health Worker routes */}
      <Route path={ROUTES.HOME} element={<RequireWorker><Screen02Home /></RequireWorker>} />
      <Route path={ROUTES.SETTINGS} element={<RequireWorker><Screen03Settings /></RequireWorker>} />
      <Route path={ROUTES.FOLLOW_UP} element={<RequireWorker><Screen17FollowUpList /></RequireWorker>} />
      <Route path={ROUTES.NEW_PERSON} element={<RequireWorker><Screen04NewPerson /></RequireWorker>} />
      <Route path={ROUTES.CONSENT} element={<RequireWorker><Screen05Consent /></RequireWorker>} />
      <Route path={ROUTES.FITNESS_CHECK} element={<RequireWorker><Screen06FitnessCheck /></RequireWorker>} />
      <Route path={ROUTES.PRACTICE} element={<RequireWorker><Screen07Practice /></RequireWorker>} />
      <Route path={ROUTES.KOLAM_COPY} element={<RequireWorker><Screen08KolamCopy /></RequireWorker>} />
      <Route path={ROUTES.MARKET_LIST} element={<RequireWorker><Screen09MarketList /></RequireWorker>} />
      <Route path={ROUTES.PICTURE_TALK} element={<RequireWorker><Screen10PictureTalk /></RequireWorker>} />
      <Route path={ROUTES.CHANGE_COUNTING} element={<RequireWorker><Screen11ChangeCounting /></RequireWorker>} />
      <Route path={ROUTES.DELAYED_RECALL} element={<RequireWorker><Screen12DelayedRecall /></RequireWorker>} />
      <Route path={ROUTES.KOLAM_RECALL} element={<RequireWorker><Screen13KolamRecall /></RequireWorker>} />
      <Route path={ROUTES.FAMILY_QUESTIONS} element={<RequireWorker><Screen14FamilyQuestions /></RequireWorker>} />
      <Route path={ROUTES.RESULTS} element={<RequireWorker><Screen15Results /></RequireWorker>} />
      <Route path={ROUTES.REFERRAL_SLIP} element={<RequireWorker><Screen16ReferralSlip /></RequireWorker>} />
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
