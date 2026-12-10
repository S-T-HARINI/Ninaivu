export type FollowUpType = 'repeat' | 'referral';

export type FollowUpStatus =
  | 'pending'
  | 'visit_confirmed'
  | 'repeat_completed'
  | 'could_not_contact'
  | 'moved_away';

export interface FollowUpRecord {
  id: string;
  sessionId: string;
  studyId: string;
  workerId?: string;
  workerNameSnapshot?: string;
  isDemo: boolean;
  type: FollowUpType;
  status: FollowUpStatus;
  dueDateIso: string;
  createdAt: number;
  updatedAt: number;
  areaLabel?: string;
  reasonSummaryEn: string;
  reasonSummaryTa: string;
  fitnessFlagsSummary?: string;
  notes?: string;
}
