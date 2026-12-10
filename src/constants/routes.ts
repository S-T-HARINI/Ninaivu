export const ROUTES = {
  LOGIN: '/login',
  HOME: '/',
  SETTINGS: '/settings',
  FOLLOW_UP: '/lists',
  OFFICER_HOME: '/officer',
  OFFICER_WORKERS: '/officer/workers',
  OFFICER_WORKER_DETAIL: '/officer/workers/:workerId',
  OFFICER_RECORDS: '/officer/records',
  NEW_PERSON: '/screening/new-person',
  CONSENT: '/screening/consent',
  FITNESS_CHECK: '/screening/fitness',
  PRACTICE: '/screening/practice',
  KOLAM_COPY: '/screening/kolam-copy',
  MARKET_LIST: '/screening/market-list',
  PICTURE_TALK: '/screening/picture-talk',
  CHANGE_COUNTING: '/screening/change-counting',
  DELAYED_RECALL: '/screening/delayed-recall',
  KOLAM_RECALL: '/screening/kolam-recall',
  FAMILY_QUESTIONS: '/screening/family-questions',
  RESULTS: '/screening/results',
  REFERRAL_SLIP: '/screening/referral',
} as const;

export function officerWorkerDetailRoute(workerId: string): string {
  return `/officer/workers/${encodeURIComponent(workerId)}`;
}
