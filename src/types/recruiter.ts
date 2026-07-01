export type PipelineStage = 
  | 'APPLIED'
  | 'AI_SCREENING'
  | 'TECH_ASSESSMENT'
  | 'CEO_DISCUSSION'
  | 'HR_CLOSURE'
  | 'OFFER_EXTENDED'
  | 'ONBOARDING';

export interface Candidate {
  id: string;
  name: string;
  role: string;
  stage: PipelineStage;
  aiScore: number;
  matchScore: number;
  avatarUrl: string;
  appliedAt: string;
  source: string;
  tags: string[];
  status: 'active' | 'hold' | 'rejected' | 'hired';
  lastActivity: string;
}

export interface MetricCard {
  id: string;
  title: string;
  value: string;
  trend: string;
  trendUp: boolean;
  type?: 'default' | 'alert' | 'success';
}

export interface RecruiterTask {
  id: string;
  title: string;
  assignee: string;
  priority: 'high' | 'medium' | 'low';
  dueDate: string;
  status: 'pending' | 'completed';
}
