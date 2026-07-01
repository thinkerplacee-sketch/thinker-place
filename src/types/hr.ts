export type OfferStatus = "draft" | "pending_approval" | "approved" | "sent" | "viewed" | "accepted" | "declined" | "expired";
export type OnboardingStatus = "pending_start" | "in_progress" | "documents_pending" | "documents_verified" | "completed";

export interface OfferDetails {
  id: string;
  candidateId: string;
  roleId: string;
  status: OfferStatus;
  baseSalary: number;
  currency: string;
  equity: string;
  bonusPercentage: number;
  joiningBonus: number;
  benefits: string[];
  generatedAt: string;
  expiresAt: string;
  sentAt?: string;
  acceptedAt?: string;
}

export interface OnboardingTask {
  id: string;
  title: string;
  description: string;
  type: "document_upload" | "form_fill" | "identity_verification" | "it_setup" | "welcome_meeting";
  status: "pending" | "in_progress" | "submitted" | "verified" | "rejected";
  dueDate: string;
  completedAt?: string;
  documentId?: string;
}

export interface OnboardingSession {
  id: string;
  candidateId: string;
  offerId: string;
  status: OnboardingStatus;
  startDate: string;
  tasks: OnboardingTask[];
  overallProgress: number; // 0-100
  aiRiskScore: number; // 0-100
  aiReadinessInsight: string;
}

export interface HRClosureData {
  candidateId: string;
  ceoApprovalDate: string;
  approvedBy: string;
  notes: string;
  targetJoiningDate: string;
}
