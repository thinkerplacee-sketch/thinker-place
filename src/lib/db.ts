import { v4 as uuidv4 } from 'uuid';

export type EntityId = string;

// -- COMMUNICATIONS --
export interface CommunicationThread {
  id: EntityId;
  candidateId: EntityId;
  applicationId?: EntityId;
  jobId?: EntityId;
  currentStage: string;
  lastMessageAt?: string;
  lastMessagePreview?: string;
  pendingReply: boolean;
  priority: 'High' | 'Normal' | 'Low';
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface Communication {
  id: EntityId;
  threadId: EntityId;
  candidateId: EntityId;
  applicationId?: EntityId;
  jobId?: EntityId;
  channel: 'Email' | 'WhatsApp' | 'SMS' | 'In-app notification' | 'Manual call note';
  messageType: string;
  subject?: string;
  body: string;
  relatedModule?: string;
  direction: 'Inbound' | 'Outbound';
  status: 'Draft' | 'Scheduled' | 'Sending' | 'Sent' | 'Delivered' | 'Read' | 'Failed' | 'Bounced' | 'Reply Received' | 'Cancelled';
  scheduledAt?: string;
  sentAt?: string;
  deliveredAt?: string;
  readAt?: string;
  failedAt?: string;
  failureReason?: string;
  providerMessageId?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CommunicationTemplate {
  id: EntityId;
  templateName: string;
  category: string;
  channel: string;
  subjectTemplate?: string;
  bodyTemplate: string;
  variables: string[];
  status: 'Active' | 'Draft' | 'Archived';
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CommunicationAutomation {
  id: EntityId;
  automationName: string;
  triggerEvent: string;
  channel: string;
  templateId: EntityId;
  requiresAdminApproval: boolean;
  enabled: boolean;
  lastRunAt?: string;
  lastRunStatus?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CommunicationAIInsight {
  id: EntityId;
  communicationId?: EntityId;
  threadId?: EntityId;
  aiDraft?: string;
  toneSuggestions?: string[];
  internalDataWarnings?: string[];
  nextStepSuggestions?: string[];
  responseClassification?: string;
  threadSummary?: string;
  aiConfidenceLevel?: string;
  generatedAt: string;
}

export interface CommunicationDeliveryEvent {
  id: EntityId;
  communicationId: EntityId;
  provider: string;
  eventType: string;
  eventPayload?: any;
  occurredAt: string;
}

export interface CandidateReply {
  id: EntityId;
  threadId: EntityId;
  communicationId?: EntityId;
  candidateId: EntityId;
  channel: string;
  replyBody: string;
  responseClassification?: string;
  receivedAt: string;
}

// -- RECRUITMENT REQUIREMENTS --

export interface RecruitmentRequirement {
  id: string; // EntityId
  creationMode?: 'Manual' | 'AI-Assisted' | 'JD-Enhanced';
  jobTitle: string;
  department: string;
  jobCategory?: string;
  numberOfOpenings: number;
  location: string;
  employmentType: string;
  workMode?: string;
  requiredExperience: string;
  roleLevel: string;
  education: string;
  jobType?: string;
  jobSummary?: string;
  responsibilities?: string[];
  candidateRequirements?: string;
  aboutRole?: string;
  requiredSkills: string[];
  preferredSkills: string[];
  applicationDeadline?: string;
  applicationVisibility?: string;
  resumeRequired?: boolean;
  status: any;
  hiringReason?: string;
  businessJustification?: string;
  workplaceType?: string;
  expectedJoiningDate?: string;
  salaryRange?: string;
  certifications?: string[];
  reportingManager?: string;
  requirementPriority?: string;
  budgetApprovalStatus?: string;
  originalJD?: string;
  enhancedJD?: string;
  selectedJDVersion?: string;
  successOutcomes?: string[];
  screeningKeywords?: string[];
  resumeFocusAreas?: string[];
  candidateQuestions?: string[];
  convertedToJobId?: string;
  createdAt?: string;
  updatedAt?: string;
  submittedAt?: string;
  approvedAt?: string;
  rejectedAt?: string;
  
  
}

export type RequirementStatus = 'Draft' | 'AI Generating' | 'Pending Refinement' | 'Submitted for Approval' | 'Revision Requested' | 'Approved' | 'Converted to Job' | 'Rejected' | 'Archived' | any;


export type JobStatus = 'Draft' | 'Published' | 'Paused' | 'Closed' | 'Archived' | any;

export interface RequirementAIDraft {
  generatedAt?: string;
    id: string;
  requirementId: string;
  content: string;
  createdAt: string;
  }

export interface JDVersion {
  id: string;
  requirementId: string;
  content: string;
  versionNumber: number;
  createdAt: string;
}

export interface RequirementApproval {
  id: string;
  requirementId: string;
  status: string;
  comments: string;
  createdAt: string;
}

export interface Job {
  id: string;
  requirementId?: string;
  title: string;
  department: string;
  jobCategory?: string;
  numberOfOpenings?: number;
  location: string;
  targetSalary?: number;
  employmentType: string;
  workMode?: string;
  experienceRequired?: string;
  roleLevel?: string;
  educationRequired?: string;
  jobType?: string;
  jobSummary?: string;
  keyResponsibilities?: string[];
  candidateRequirements?: string;
  aboutRole?: string;
  requiredSkills: string[];
  preferredSkills?: string[];
  applicationDeadline?: string;
  applicationVisibility?: string;
  resumeRequired?: boolean;
  candidateQuestions?: string[];
  status: any;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
  // keep old fields to not break existing components (optional)
  workplaceType?: string;
  salaryRange?: string;
  experience?: string;
  skills?: string[];
  openings?: number;
  description?: string;
}

// -- CANDIDATE PROFILE --
export interface CandidateProfile {
  userId: string;
  id?: string;
  firstName?: string;
  lastName?: string;
  avatarUrl?: string;
  experience?: string;
  source?: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  preferredLocation: string;
  education: string;
  currentOrganisation: string;
  currentDesignation: string;
  totalExperience: string;
  relevantExperience: string;
  skills: string[];
  certifications: string;
  currentCTC: string;
  expectedCTC: string;
  noticePeriod: string;
  linkedinUrl: string;
  portfolioUrl: string;
}

// -- RESUME --
export interface Resume {
  id: EntityId;
  userId: string;
  fileName: string;
  fileUrl?: string;
  fileSize: number; // bytes
  mimeType: string;
  uploadDate: string;
  status: 'Parsed' | 'Pending' | 'Error';
  parsedSkills?: string[];
  parsedExperience?: string;
}

// -- APPLICATION --
export type ApplicationStage = 'Application Submitted' | 'Resume Validation Pending' | 'Under Review' | 'Interview Scheduled' | 'Rejected' | 'Resume received' | 'Screening in progress' | 'Under HR review' | 'Role Check Pending' | 'Assessment Assigned' | 'Assessment In Progress' | 'Assessment Submitted' | 'Assessment Under Review' | 'Assessment Passed' | 'Assessment Failed' | 'Shortlisted' | 'On hold' | 'Talent Pool' | 'Ready for Interview' | 'Ready for Human Interview' | 'Human Interview Scheduled' | 'Human Interview Completed' | 'HR Review Pending' | 'HR Review Completed' | 'Management Decision Pending' | 'Selected' | 'On Hold' | 'Additional Round Required' | 'Further Information Required' | 'Background Verification Pending' | 'Verification Consent Pending' | 'Verification Documents Requested' | 'Verification Documents Submitted' | 'Verification In Progress' | 'Verification Clarification Required' | 'Verification Completed' | 'Verification Failed' | 'Verification Waived' | 'HR/Management Review Required' | 'Compensation Approval Pending' | 'Compensation Revision Requested' | 'Ready for Offer Generation' | 'Pre-Joining Pending' | 'Offer Declined / HR Review Required' | 'Joined' | 'Did Not Join';

export type InterviewStatus = 'Slot Selection Pending' | 'Scheduled' | 'Candidate Confirmation Pending' | 'Confirmed' | 'Reschedule Requested' | 'Rescheduled' | 'Completed' | 'Candidate No-Show' | 'Interviewer No-Show' | 'Cancelled';

export type AIInterviewStatus = 'Not Scheduled' | 'Scheduled' | 'Readiness Pending' | 'Ready to Start' | 'In Progress' | 'Partially Completed' | 'Submitted' | 'Recording Processing' | 'Transcript Processing' | 'Completed' | 'Under HR Review' | 'Technical Issue' | 'Retake Allowed' | 'Expired' | 'Cancelled';

export type InterviewType = 'HR Interview' | 'Technical Interview' | 'Management Interview' | 'Final Interview' | 'AI Interview Preparation Slot' | 'HR Live Video Interview' | 'AI Video Interview';

export type InterviewMode = 'Google Meet' | 'Zoom' | 'Microsoft Teams' | 'Phone Call' | 'In Person' | 'Custom Link' | 'AI Platform';

export interface InterviewSlot {
  slotId: EntityId;
  interviewId: EntityId;
  startTime: string;
  endTime: string;
  timezone: string;
  status: 'Available' | 'Locked';
  selectedByCandidate?: boolean;
  lockedAt?: string;
}

export interface InterviewSchedule {
  id: EntityId;
  applicationId: EntityId;
  jobId: EntityId;
  candidateId: string;
  interviewType: InterviewType;
  interviewRound: string;
  interviewMode: InterviewMode;
  scheduledDate?: string;
  scheduledAt?: string;
  startTime?: string;
  endTime?: string;
  timezone: string;
  interviewerName?: string;
  interviewerEmail?: string;
  meetingLink?: string;
  location?: string;
  instructions?: string;
  internalNotes?: string;
  status: InterviewStatus;
  candidateConfirmationStatus?: 'Pending' | 'Confirmed' | 'Reschedule Requested';
  rescheduleReason?: string;
  cancellationReason?: string;
  noShowReason?: string;
  candidateSlots?: InterviewSlot[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// -- AI INTERVIEWS --

export interface AIInterview {
  id: EntityId;
  applicationId: EntityId;
  candidateId: string;
  jobId: EntityId;
  interviewScheduleId: EntityId;
  status: AIInterviewStatus;
  questionSetVersion?: string;
  totalQuestions: number;
  completedQuestions: number;
  startedAt?: string;
  submittedAt?: string;
  consentCompleted?: boolean;
  readinessCompleted?: boolean;
  technicalIssueFlag?: boolean;
  retakeAllowed?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface InterviewQuestion {
  id: EntityId;
  aiInterviewId: EntityId;
  questionNumber: number;
  questionText: string;
  questionCategory: string;
  mappedSkill?: string;
  mappedParameter?: string;
  expectedResponseType: 'Audio' | 'Video' | 'Text';
  timeLimit?: number; // seconds
  generatedBy: 'AI' | 'Admin';
  approvedByAdmin?: boolean;
  createdAt: string;
}

export interface InterviewResponse {
  id: EntityId;
  aiInterviewId: EntityId;
  questionId: EntityId;
  candidateId: string;
  applicationId: EntityId;
  responseMode: 'Audio' | 'Video' | 'Text';
  recordingUrl?: string; // Could be base64 data for placeholder, or URL
  textResponse?: string;
  startedAt?: string;
  endedAt?: string;
  duration?: number;
  uploadStatus: 'Not Started' | 'Recording' | 'Uploading' | 'Uploaded' | 'Failed' | 'Retried' | 'Skipped with Reason';
  technicalIssue?: string;
  createdAt: string;
}

export interface InterviewTranscript {
  id: EntityId;
  interviewId: EntityId;
  candidateId: EntityId;
  applicationId: EntityId;
  googleDriveFileId?: string;
  fullTranscript: string;
  questionWiseTranscript: any[];
  transcriptStatus: 'Not Started' | 'Processing' | 'Generated' | 'Failed' | 'Retry Required' | 'Manually Added' | 'Pending' | 'Completed' | 'Manual Review Required' | 'Corrected';
  transcriptLanguage: string;
  generatedAt: string;
  errorMessage?: string;
  // Old fields for backward compatibility
  responseId?: EntityId;
  aiInterviewId?: EntityId;
  questionId?: EntityId;
  transcriptText?: string;
  confidence?: number;
  processedAt?: string;
  correctionStatus?: 'Pending' | 'Corrected';
  correctedBy?: string;
  correctedAt?: string;
}

export interface InterviewConsent {
  id: EntityId;
  aiInterviewId: EntityId;
  candidateId: string;
  applicationId: EntityId;
  consentTextVersion: string;
  recordingConsent: boolean;
  aiProcessingConsent: boolean;
  identityDeclaration: boolean;
  acceptedAt: string;
  browserInfo?: string;
  deviceInfo?: string;
}

export interface ReadinessCheck {
  id: EntityId;
  aiInterviewId: EntityId;
  candidateId: string;
  applicationId: EntityId;
  microphoneStatus: 'Pending' | 'Passed' | 'Failed';
  cameraStatus: 'Pending' | 'Passed' | 'Failed' | 'Not Required';
  speakerStatus: 'Pending' | 'Passed' | 'Failed';
  internetStatus: 'Pending' | 'Passed' | 'Failed';
  browserStatus: 'Pending' | 'Passed' | 'Failed';
  practiceCompleted: boolean;
  accessibilityNote?: string;
  completedAt?: string;
}

export type InterviewSummaryStatus = 'Pending' | 'Generating' | 'Generated' | 'Failed' | 'Manual Review Required' | 'HR Reviewed' | 'HR Approved';

export type AIInterviewEvaluationStatus = 'Pending' | 'Generating' | 'Generated' | 'Failed' | 'Under HR Review' | 'HR Approved' | 'HR Correction Required' | 'Retake Requested';

export type FitnessEvaluationStatus = 'Pending' | 'Ready to Calculate' | 'Calculated' | 'Under HR Review' | 'HR Approved' | 'Correction Required' | 'Ready for Human Interview';

export interface InterviewSummary {
  id: EntityId;
  interviewId: EntityId;
  candidateId: EntityId;
  applicationId: EntityId;
  overallSummary: string;
  strengths: string[];
  concerns: string[];
  communicationNotes: string;
  technicalFitNotes: string;
  behavioralNotes: string;
  problemSolvingNotes: string;
  roleAlignmentSummary: string;
  missingAnswers: string;
  importantMoments: string[];
  followUpQuestions: string[];
  manualReviewRequired: boolean;
  aiConfidenceLevel: 'High' | 'Medium' | 'Low';
  summaryStatus: 'Not Started' | 'Processing' | 'Generated' | 'Failed' | 'Retry Required' | 'Manual Review Required' | 'HR Approved' | 'HR Reviewed' | 'Pending' | 'Generating';
  generatedAt: string;
  errorMessage?: string;

  // old fields
  aiInterviewId?: EntityId;
  jobId?: EntityId;
  candidateOverview?: string;
  questionWiseSummary?: Record<string, string>;
  keyHighlights?: string[];
  strongAnswers?: string[];
  weakAnswers?: string[];
  communicationQuality?: string;
  roleUnderstanding?: string;
  practicalKnowledge?: string;
  jdAlignment?: string;
  skillGapAnalysis?: string;
  greenSignals?: string[];
  redFlags?: string[];
  humanVerificationAreas?: string[];
  suggestedHumanQuestions?: string[];
  transcriptQuality?: string;
  technicalIssueFlag?: boolean;
  reviewedBy?: string;
  reviewedAt?: string;
  hrValidationStatus?: InterviewSummaryStatus;
}

export interface AIInterviewEvaluation {
  id: EntityId;
  aiInterviewId: EntityId;
  applicationId: EntityId;
  candidateId: string;
  jobId: EntityId;
  aiDrivenQuestioningScore?: number;
  realTimeScoringScore?: number;
  sentimentEqDetectionScore?: number;
  autoTranscriptionScore?: number;
  totalInterviewScore?: number;
  passingStatus?: 'Pass' | 'Review' | 'Fail';
  evidence?: string;
  transcriptReferences?: string[];
  recordingReferences?: string[];
  recommendation?: 'Pass' | 'Review' | 'Fail';
  aiConfidenceLevel?: 'Low' | 'Medium' | 'High';
    version: number;
  originalEvaluationId?: EntityId;
  hrValidationStatus: AIInterviewEvaluationStatus;
}

export interface FitnessEvaluation {
  id: EntityId;
  applicationId: EntityId;
  candidateId: string;
  jobId: EntityId;
  roleLevel?: string;
  resumeScreeningScore?: number;
  assessmentScore?: number | 'Not Applicable';
  assessmentApplicability?: 'Applicable' | 'Not Applicable';
  aiInterviewScore?: number;
  resumeContribution?: number;
  assessmentContribution?: number;
  interviewContribution?: number;
  finalFitnessScore?: number;
  fitnessCategory?: 'Poor Fit' | 'Average Fit' | 'Good Fit' | 'Excellent Fit';
  calculationLogicVersion?: string;
  recommendation?: string;
  hrRecommendation?: string;
  finalDecisionStatus: FitnessEvaluationStatus;
    validatedBy?: string;
  validatedAt?: string;
  version: number;
}

export interface ScoreCorrection {
  id: EntityId;
  recordType: 'InterviewSummary' | 'AIInterviewEvaluation' | 'FitnessEvaluation';
  recordId: EntityId;
  applicationId: EntityId;
  candidateId: string;
  oldScore: number | string;
  newScore: number | string;
  correctedParameter: string;
  reason: string;
  correctedBy: string;
  correctedAt: string;
  version: number;
}

export interface HumanInterviewRound {
  id: EntityId;
  applicationId: EntityId;
  candidateId: string;
  jobId: EntityId;
  roundType: 'HR Interview' | 'Technical Interview' | 'Management Interview' | 'Final Interview' | 'Additional Round';
  interviewMode: 'Google Meet' | 'Zoom' | 'Microsoft Teams' | 'Phone Call' | 'In Person' | 'Custom Link';
  interviewerName: string;
  interviewerEmail: string;
  scheduledDate: string;
  startTime: string;
  endTime: string;
  meetingLink?: string;
  location?: string;
  instructions?: string;
  status: 'Human Interview Pending' | 'Human Interview Scheduled' | 'Human Interview Completed' | 'Feedback Pending' | 'Feedback Submitted' | 'Cancelled';
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface HumanInterviewFeedback {
  id: EntityId;
  humanInterviewRoundId: EntityId;
  applicationId: EntityId;
  candidateId: string;
  jobId: EntityId;
  technicalCapability: number;
  practicalKnowledge: number;
  roleReadiness: number;
  communicationQuality: number;
  problemSolvingAbility: number;
  teamCompatibility: number;
  motivationLevel: number;
  growthPotential: number;
  compensationAlignment: number;
  availabilityNoticePeriod: number;
  cultureAlignment: number;
  strengths: string[];
  concerns: string[];
  interviewerComments: string;
  interviewerRecommendation: 'Strong Hire' | 'Hire' | 'Hold' | 'Further Round Required' | 'Do Not Hire';
  submittedBy: string;
  submittedAt: string;
}

export interface HRFinalReview {
  id: EntityId;
  applicationId: EntityId;
  candidateId: string;
  jobId: EntityId;
  resumeScore?: number;
  assessmentScore?: number | 'Not Applicable';
  assessmentApplicability?: 'Applicable' | 'Not Applicable';
  aiInterviewScore?: number;
  finalFitnessScore?: number;
  fitnessCategory?: string;
  aiRecommendation?: string;
  hrRecommendation: 'Recommend Selection' | 'Recommend Rejection' | 'Recommend Hold' | 'Recommend Additional Round' | 'Recommend Talent Pool' | 'Recommend Further Information';
  hrComments: string;
  riskNotes?: string;
  nextStepRecommendation?: string;
  reviewedBy: string;
  reviewedAt: string;
}

export interface ManagementDecision {
  id: EntityId;
  applicationId: EntityId;
  candidateId: string;
  jobId: EntityId;
  decisionOutcome: 'Selected' | 'Rejected' | 'On Hold' | 'Additional Round Required' | 'Move to Talent Pool' | 'Further Information Required';
  decisionReason: string;
  rejectionCategory?: 'Resume mismatch' | 'Assessment result' | 'AI interview result' | 'Human interview result' | 'Experience mismatch' | 'Skill mismatch' | 'Compensation mismatch' | 'Notice period mismatch' | 'Culture or role fit concern' | 'Position closed' | 'Candidate withdrew' | 'Better-matched candidate selected' | 'Verification concern' | 'Other HR-approved reason';
  candidateFacingMessage?: string;
  internalNotes?: string;
  decisionMakerName: string;
  decisionMakerDesignation: string;
  decisionDate: string;
  backgroundVerificationRequired?: boolean;
  talentPoolEligible?: boolean;
  holdReviewDate?: string;
  additionalRoundRequired?: boolean;
  furtherInformationRequired?: boolean;
  approvedBy: string;
  approvedAt: string;
}

export interface CandidateInformationRequest {
  id: EntityId;
  applicationId: EntityId;
  candidateId: string;
  requestedInformation: string;
  messageToCandidate: string;
  dueDate?: string;
  status: 'Pending' | 'Responded';
  submittedResponse?: string;
  submittedFiles?: string[];
  createdBy: string;
  createdAt: string;
  submittedAt?: string;
}

export interface TalentPoolEntry {
  id: EntityId;
  candidateId: string;
  applicationId: EntityId;
  jobId: EntityId;
  skills: string[];
  experience: string;
  suitableFutureRoles: string[];
  reasonForTalentPool: string;
  retentionUntil: string;
  reconsiderationDate?: string;
  status: 'Active' | 'Archived' | 'Hired';
  addedBy: string;
  addedAt: string;
}

export interface VerificationAIInsight {
  id: EntityId;
  verificationId: EntityId;
  documentId: EntityId;
  extractedFields: Record<string, any>;
  matchStatus: 'Match' | 'Partial Match' | 'Mismatch' | 'Unable to Verify';
  confidenceLevel: 'High' | 'Medium' | 'Low';
  riskFlags: string[];
  missingInformation: string[];
  suggestedClarification: string;
  aiSummary: string;
  generatedAt: string;
}

export interface VerificationRiskFlag {
  id: EntityId;
  verificationId: EntityId;
  candidateId: string;
  riskType: string;
  severity: 'High' | 'Medium' | 'Low';
  reason: string;
  suggestedAction: string;
  status: 'Open' | 'Resolved';
  createdAt: string;
  resolvedAt?: string;
}

export interface DocumentAccessLog {
  id: EntityId;
  documentId: EntityId;
  accessedBy: string;
  action: 'Viewed' | 'Downloaded' | 'Modified';
  timestamp: string;
}

export interface BackgroundVerification {
  id: EntityId;
  applicationId: EntityId;
  candidateId: string;
  jobId: EntityId;
  verificationStatus: 'Not Started' | 'Consent Pending' | 'Documents Requested' | 'Candidate Submitted' | 'In Progress' | 'Clarification Required' | 'Verified' | 'Failed' | 'On Hold' | 'Waived' | 'Cancelled';
  consentStatus: 'Pending' | 'Accepted' | 'Declined';
  consentAcceptedAt?: string;
  consentTextVersion?: string;
  checksRequired: string[];
  checksCompleted: string[];
  verificationResult?: string;
  failureReason?: string;
  waiverReason?: string;
  startedBy?: string;
  startedAt?: string;
  completedBy?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VerificationCheck {
  id: EntityId;
  verificationId: EntityId;
  applicationId: EntityId;
  candidateId: string;
  checkType: string;
  checkStatus: 'Pending' | 'In Progress' | 'Verified' | 'Failed' | 'Waived' | 'Clarification Required';
  required: boolean;
  notes?: string;
  candidateVisibleMessage?: string;
  internalRemarks?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CandidateDocument {
  id: EntityId;
  applicationId: EntityId;
  candidateId: string;
  verificationId?: EntityId;
  documentType: string;
  fileName: string;
  fileSize: number;
  fileUrl: string;
  storagePath?: string;
  uploadStatus: 'Pending' | 'Uploaded';
  verificationStatus: 'Pending' | 'Verified' | 'Clarification Required' | 'Rejected';
  uploadedAt?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  internalRemarks?: string;
  candidateVisibleRemarks?: string;
}

export interface ClarificationRequest {
  id: EntityId;
  verificationId: EntityId;
  applicationId: EntityId;
  candidateId: string;
  relatedCheckId?: EntityId;
  relatedDocumentId?: EntityId;
  reason: string;
  messageToCandidate: string;
  dueDate?: string;
  status: 'Pending' | 'Responded';
  candidateResponse?: string;
  submittedFiles?: string[];
  createdBy: string;
  createdAt: string;
  respondedAt?: string;
}

export interface SalaryBreakup {
  id: EntityId;
  proposalId: EntityId;
  basicSalary: number;
  hra: number;
  specialAllowance: number;
  employerPF: number;
  gratuityEstimate: number;
  variablePay: number;
  bonus: number;
  benefits: string;
  otherAllowances: number;
  totalCTC: number;
  createdAt: string;
  updatedAt: string;
}

export interface CompensationAIReview {
  id: EntityId;
  proposalId: EntityId;
  compensationSummary: string;
  gapAnalysis: string;
  budgetFitAnalysis: string;
  riskFlags: string[];
  missingFields: string[];
  aiSuggestions: string[];
  managementSummary: string;
  candidateExplanationDraft: string;
  readinessStatus: string;
  aiConfidenceLevel: string;
  generatedAt: string;
}

export interface CompensationRevisionHistory {
  id: EntityId;
  proposalId: EntityId;
  previousValues: string;
  revisedValues: string;
  revisedBy: string;
  revisionReason: string;
  createdAt: string;
}

export interface CompensationApproval {
  id: EntityId;
  applicationId: EntityId;
  candidateId: string;
  jobId: EntityId;
  currentCTC?: number;
  expectedCTC?: number;
  proposedCTC: number;
  fixedComponent: number;
  variableComponent: number;
  incentives?: number;
  benefits?: string;
  probationPeriod?: string;
  noticePeriod?: string;
  proposedJoiningDate?: string;
  joiningLocation?: string;
  employmentType?: string;
  roleTitle?: string;
  department?: string;
  reportingManager?: string;
  bonus?: number;
  allowances?: number;
  specialConditions?: string;
  offerValidityPeriod?: string;
  compensationNotes?: string;
  status: 'Draft' | 'Submitted for Review' | 'Management Review Pending' | 'Revision Requested' | 'Approved' | 'Rejected' | 'Ready for Offer Generation';
  submittedBy?: string;
  submittedAt?: string;
  approverName?: string;
  approverDesignation?: string;
  approvalDecision?: 'Approved' | 'Revision Requested' | 'Rejected';
  approvalComments?: string;
  approvedAt?: string;
  revisionReason?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export type ResumeValidationStatus = 'Pending' | 'Validated' | 'Information Required' | 'Duplicate Detected' | 'Parsing Failed' | 'Manual Review Required';

export type HRValidationStatus = 'Pending' | 'Approved' | 'Manual Review' | 'More Info Required' | 'Hold' | 'Rejected';

export type AssessmentStatus = 'Not Applicable' | 'Required' | 'Assigned' | 'In Progress' | 'Submitted' | 'Under Review' | 'Passed' | 'Failed' | 'Expired';

export interface AssessmentQuestion {
  id: string;
  type: string;
  text: string;
  criteriaMapping: string[];
}

export interface AssessmentEvaluation {
  totalScore: number;
  parameters: {
    leadership: { score: number; evidence: string };
    strategicThinking: { score: number; evidence: string };
    domainExpertise: { score: number; evidence: string };
    decisionMaking: { score: number; evidence: string };
    communication: { score: number; evidence: string };
    businessImpact: { score: number; evidence: string };
    culturalFit: { score: number; evidence: string };
    peopleManagement: { score: number; evidence: string };
    innovation: { score: number; evidence: string };
    emotionalIntelligence: { score: number; evidence: string };
  };
  strengths: string[];
  weaknesses: string[];
  summaries: {
    leadership: string;
    strategic: string;
    domain: string;
    communication: string;
  };
  suggestedFollowUp: string[];
  confidenceLevel: string;
  recommendation: 'Pass' | 'Review' | 'Fail';
}

export interface SeniorAssessment {
  id: EntityId;
  applicationId: EntityId;
  durationMinutes: number;
  deadline: string;
  questions: AssessmentQuestion[];
  status: AssessmentStatus;
  startedAt?: string;
  submittedAt?: string;
  answers: Record<string, string>;
  aiEvaluation?: AssessmentEvaluation;
  adminValidation?: {
    status: 'Approved' | 'Manual Review' | 'Rejected' | 'Hold';
    notes: string;
  };
}

export interface ScreeningReport {
  totalScore: number;
  matchScore?: number;
  summary?: string;
  gaps?: string[];
  recommendation?: string;
  extractedName?: string;
  parameters: {
    relevantExperience: { score: number; evidence: string };
    education: { score: number; evidence: string };
    achievements: { score: number; evidence: string };
    projects: { score: number; evidence: string };
    jobStability: { score: number; evidence: string };
    resumeStructure: { score: number; evidence: string };
    atsKeywords: { score: number; evidence: string };
    culturalFit: { score: number; evidence: string };
  };
  jdMatched: string[];
  jdMissing: string[];
  skillsDetected: string[];
  skillsMissing: string[];
  achievementsIdentified: string[];
  experienceSummary: string;
  jobProgressionSummary: string;
  atsKeywordsFound: string[];
  atsKeywordsMissing: string[];
  strengths: string[];
  concerns: string[];
  rejectionFlags: string[];
  recommendedQuestions: string[];
  confidenceLevel: string;
  processingDate: string;
  evaluationVersion: number;
}

export interface ApplicationContext {
  id: EntityId;
  jobId: EntityId;
  userId: string;
  resumeId: EntityId;
  coverNote: string;
  jobSpecificAnswers: string;
  availability: string;
  expectedSalary: string;
  informationAccuracyDeclaration: boolean;
  aiProcessingConsent: boolean;
  stage: ApplicationStage;
  source: string;
  timeline: Array<{ stage: string; timestamp: string; note?: string }>;
  createdAt: string;
  resumeValidationStatus?: ResumeValidationStatus;
  screeningReport?: ScreeningReport;
  hrValidationStatus?: HRValidationStatus;
  hrNotes?: string;
  screeningHistory?: ScreeningReport[];
  candidateStatus?: string;
  candidateStatusMessage?: string;
  candidateNextAction?: string;
  lastStatusUpdatedAt?: string;
  lastStatusUpdatedBy?: string;
  statusHistory?: Array<{
    status: string;
    message: string;
    updatedAt: string;
    updatedBy: string;
    visibleToCandidate: boolean;
  }>;
  aiAnalysisStatus?: 'None' | 'Pending' | 'Completed' | 'Failed';
  
  // ATS Applicant Data fields
  fullName?: string;
  email?: string;
  phone?: string;
  currentCity?: string;
  totalExperience?: string;
  applicationMethod?: string;
  resumeFileName?: string;
  resumeUrl?: string;
  internalStage?: string;
  submittedAt?: string;
  updatedAt?: string;
}

export interface OfferAIReview {
  id: EntityId;
  offerId: EntityId;
  readinessSummary: string;
  missingFields: string[];
  riskFlags: string[];
  qualityReview: string;
  internalExposureCheck: string;
  suggestedReleaseMessage: string;
  suggestedReminderMessage: string;
  candidateExplanationDraft: string;
  aiConfidenceLevel: string;
  generatedAt: string;
}

export interface Offer {
  id: EntityId;
  applicationId: EntityId;
  candidateId: string;
  jobId: EntityId;
  compensationApprovalId: EntityId;
  offerVersion: number;
  offerStatus: 'Not Started' | 'Draft' | 'Ready for Review' | 'Approval Pending' | 'Approved' | 'Released' | 'Viewed by Candidate' | 'Accepted' | 'Declined' | 'Revision Requested' | 'Expired' | 'Withdrawn' | 'Cancelled';
  offerTitle: string;
  candidateName: string;
  jobTitle: string;
  department: string;
  reportingManager: string;
  workLocation: string;
  employmentType: string;
  proposedJoiningDate: string;
  proposedCTC: number;
  fixedComponent: number;
  variableComponent: number;
  incentives?: number;
  benefitsSummary: string;
  probationPeriod: string;
  noticePeriod: string;
  offerValidityDate: string;
  conditions: string;
  hrContactName: string;
  hrContactEmail: string;
  offerFileUrl?: string;
  offerFileStoragePath?: string;
  generatedBy: string;
  generatedAt: string;
  submittedForApprovalAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  sentAt?: string;
  viewedAt?: string;
  acceptedAt?: string;
  declinedAt?: string;
  expiredAt?: string;
  withdrawnAt?: string;
  withdrawalReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OfferApproval {
  id: EntityId;
  offerId: EntityId;
  offerVersion: number;
  applicationId: EntityId;
  candidateId: string;
  approverName: string;
  approverDesignation: string;
  approvalDecision: 'Approved' | 'Revision Required' | 'Rejected';
  approvalComments?: string;
  revisionComments?: string;
  rejectionReason?: string;
  approvedAt: string;
  createdAt: string;
}

export interface OfferResponse {
  id: EntityId;
  offerId: EntityId;
  offerVersion: number;
  applicationId: EntityId;
  candidateId: string;
  responseType: 'Accepted' | 'Declined';
  acceptedDeclaration?: boolean;
  declineReason?: string;
  candidateMessage?: string;
  respondedAt: string;
  browserInfo?: string;
  deviceInfo?: string;
}

export interface OfferClarification {
  id: EntityId;
  offerId: EntityId;
  offerVersion: number;
  applicationId: EntityId;
  candidateId: string;
  questionCategory: string;
  candidateMessage: string;
  attachmentUrl?: string;
  status: 'Pending' | 'Responded';
  adminResponse?: string;
  respondedBy?: string;
  respondedAt?: string;
  createdAt: string;
}

export interface OfferVersion {
  id: EntityId;
  offerId: EntityId;
  applicationId: EntityId;
  candidateId: string;
  versionNumber: number;
  status: 'Active' | 'Superseded';
  snapshotData: any;
  createdBy: string;
  createdAt: string;
  supersededByVersion?: number;
  supersededAt?: string;
}

export interface PreJoiningChecklist {
  id: EntityId;
  applicationId: EntityId;
  candidateId: string;
  jobId: EntityId;
  offerId: EntityId;
  acceptedOfferVersion: number;
  checklistStatus: 'Checklist Created' | 'Documents Requested' | 'Documents Partially Submitted' | 'Documents Submitted' | 'Documents Under Review' | 'Clarification Required' | 'Documents Approved' | 'Joining Confirmed' | 'Ready for Onboarding Handover' | 'Onboarding Handover Created' | 'Joined' | 'Did Not Join' | 'Cancelled';
  joiningDate: string;
  joiningLocation: string;
  reportingManager: string;
  hrContactName: string;
  hrContactEmail: string;
  joiningInstructions: string;
  documentCompletionPercentage: number;
  joiningConfirmationStatus: 'Pending' | 'Confirmed';
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface PreJoiningChecklistItem {
  id: EntityId;
  checklistId: EntityId;
  applicationId: EntityId;
  candidateId: string;
  itemName: string;
  description: string;
  required: boolean;
  uploadRequired: boolean;
  dueDate: string;
  status: 'Pending' | 'Submitted' | 'Under Review' | 'Approved' | 'Rejected' | 'Clarification Required' | 'Waived' | 'Not Applicable';
  adminRemarks?: string;
  candidateVisibleRemarks?: string;
  waiverReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PreJoiningDocument {
  id: EntityId;
  checklistId: EntityId;
  itemId: EntityId;
  applicationId: EntityId;
  candidateId: string;
  documentType: string;
  fileName: string;
  fileSize: number;
  fileUrl?: string;
  storagePath?: string;
  uploadStatus: 'Pending' | 'Success' | 'Processing';
  reviewStatus: 'Pending' | 'Approved' | 'Rejected' | 'Clarification Required';
  uploadedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  adminRemarks?: string;
  candidateVisibleRemarks?: string;
}

export interface PreJoiningQuery {
  id: EntityId;
  checklistId: EntityId;
  applicationId: EntityId;
  candidateId: string;
  queryCategory: string;
  candidateMessage: string;
  attachmentUrl?: string;
  status: 'Pending' | 'Resolved';
  adminResponse?: string;
  internalNote?: string;
  respondedBy?: string;
  respondedAt?: string;
  createdAt: string;
}

export interface JoiningConfirmation {
  id: EntityId;
  applicationId: EntityId;
  candidateId: string;
  offerId: EntityId;
  joiningDate: string;
  confirmationDeclaration: boolean;
  candidateMessage?: string;
  confirmedAt: string;
  browserInfo?: string;
  deviceInfo?: string;
}

export interface OnboardingHandover {
  id: EntityId;
  applicationId: EntityId;
  candidateId: string;
  jobId: EntityId;
  offerId: EntityId;
  candidateProfileSnapshot: any;
  jobTitle: string;
  department: string;
  reportingManager: string;
  joiningDate: string;
  joiningLocation: string;
  employmentType: string;
  compensationSummary: string;
  documentCompletionStatus: string;
  pendingDocumentExceptions?: string;
  equipmentRequirement: string;
  emailAccountRequest: boolean;
  systemAccessRequest: string;
  inductionSchedule: string;
  hrNotes?: string;
  onboardingOwner: string;
  handoverStatus: 'Draft' | 'Ready for Handover' | 'Sent to Onboarding' | 'Onboarding Acknowledged' | 'Joined' | 'Cancelled' | 'Did Not Join';
  createdBy: string;
  createdAt: string;
  acknowledgedAt?: string;
  updatedAt: string;
}

export interface JoiningOutcome {
  id: EntityId;
  applicationId: EntityId;
  candidateId: string;
  jobId: EntityId;
  outcome: 'Joined' | 'Did Not Join';
  joinedDate?: string;
  didNotJoinReason?: string;
  vacancyReopenRequired?: boolean;
  talentPoolEligible?: boolean;
  comments?: string;
  markedBy: string;
  markedAt: string;
}

export interface AuditLog {
  id: EntityId;
  logId?: EntityId;
  timestamp: string;
  actorId?: string;
  actorName?: string;
  actorEmail?: string;
  actorRole: string; // Kept actorRole to avoid breaking changes, but also actor can be renamed
  actor?: string;    // Compatibility
  action: string;
  actionLabel?: string;
  module?: string;
  subModule?: string;
  eventCategory?: string;
  recordType: string;
  recordId: string;
  candidateId?: string;
  candidateName?: string;
  applicationId?: string;
  jobId?: string;
  jobTitle?: string;
  previousStatus?: string;
  newStatus?: string;
  previousValues?: Record<string, any>;
  newValues?: Record<string, any>;
  changedFields?: Record<string, any>;
  reason?: string;
  success?: boolean;
  errorMessage?: string;
  severity?: 'info' | 'low' | 'medium' | 'high' | 'critical';
  isSensitiveAction?: boolean;
  isAIAction?: boolean;
  aiActionType?: string;
  aiPromptType?: string;
  aiConfidenceLevel?: number;
  isManualOverride?: boolean;
  overrideReason?: string;
  ipAddress?: string;
  userAgent?: string;
  deviceInfo?: string;
  sessionId?: string;
  requestId?: string;
  metadata?: Record<string, any>;
  hash?: string;
  previousHash?: string;
  integrityStatus?: 'Verified' | 'Check Required' | 'Legacy Log' | 'Warning' | 'Failed';
  createdAt?: string;
}

export interface Notification {
  id: EntityId;
  recipientId: string;
  recipientRole: string;
  eventType: string;
  title: string;
  message: string;
  actionLink?: string;
  readStatus: boolean;
  createdAt: string;
}

// -- PERSISTENCE LOGIC --

const storageKey = 'hiresync_enterprise_db_v2';

export interface PreJoiningAIInsight {
  id: EntityId;
  preJoiningId: EntityId;
  applicationId: EntityId;
  readinessSummary: string;
  missingItems: string[];
  riskFlags: string[];
  suggestedNextAction: string;
  suggestedCandidateMessage: string;
  handoverSummary: string;
  aiConfidenceLevel: number;
  generatedAt: string;
}

export interface TalentPoolRecord {
  id: EntityId;
  candidateId: EntityId;
  applicationId?: EntityId;
  lastAppliedJobId?: EntityId;
  poolReason: string;
  futureFitCategory: string;
  skills: string;
  experience: string;
  source: string;
  poolStatus: string;
  consentStatus: boolean;
  contactPermissionStatus: string;
  retentionExpiryDate: string;
  recontactStatus: string;
  convertedApplicationId?: string;
  addedBy: string;
  addedAt: string;
  updatedAt: string;
}

export interface TalentPoolAIInsight {
  id: EntityId;
  talentPoolId: EntityId;
  suggestedTags: string[];
  matchedRoles: string[];
  matchReasons: string[];
  missingSkills: string[];
  reactivationReadiness: string;
  suggestedMessage: string;
  confidenceLevel: number;
  generatedAt: string;
}

export interface TalentPoolReactivationLog {
  id: EntityId;
  talentPoolId: EntityId;
  candidateId: EntityId;
  matchedJobId?: EntityId;
  message: string;
  status: string;
  sentAt: string;
  responseStatus: string;
  convertedToApplication: boolean;
  createdAt: string;
}

export interface DBState {
  requirements: Record<EntityId, RecruitmentRequirement>;
  requirementAIDrafts: Record<EntityId, RequirementAIDraft>;
  jdVersions: Record<EntityId, JDVersion>;
  requirementApprovals: Record<EntityId, RequirementApproval>;
  jobs: Record<EntityId, Job>;
  candidateProfiles: Record<string, CandidateProfile>;
  resumes: Record<EntityId, Resume>;
  applications: Record<EntityId, ApplicationContext>;
  assessments: Record<EntityId, SeniorAssessment>;
  interviews: Record<EntityId, InterviewSchedule>;
  aiInterviews: Record<EntityId, AIInterview>;
  interviewQuestions: Record<EntityId, InterviewQuestion>;
  interviewResponses: Record<EntityId, InterviewResponse>;
  interviewTranscripts: Record<EntityId, InterviewTranscript>;
  interviewConsents: Record<EntityId, InterviewConsent>;
  readinessChecks: Record<EntityId, ReadinessCheck>;
  interviewSummaries: Record<EntityId, InterviewSummary>;
  aiInterviewEvaluations: Record<EntityId, AIInterviewEvaluation>;
  fitnessEvaluations: Record<EntityId, FitnessEvaluation>;
  scoreCorrections: Record<EntityId, ScoreCorrection>;
  humanInterviewRounds: Record<EntityId, HumanInterviewRound>;
  humanInterviewFeedback: Record<EntityId, HumanInterviewFeedback>;
  hrFinalReviews: Record<EntityId, HRFinalReview>;
  managementDecisions: Record<EntityId, ManagementDecision>;
  candidateInformationRequests: Record<EntityId, CandidateInformationRequest>;
  talentPoolEntries: Record<EntityId, TalentPoolEntry>;
  backgroundVerifications: Record<EntityId, BackgroundVerification>;
  verificationChecks: Record<EntityId, VerificationCheck>;
  candidateDocuments: Record<EntityId, CandidateDocument>;
  clarificationRequests: Record<EntityId, ClarificationRequest>;
  verificationAIInsights: Record<EntityId, VerificationAIInsight>;
  verificationRiskFlags: Record<EntityId, VerificationRiskFlag>;
  documentAccessLogs: Record<EntityId, DocumentAccessLog>;
  salaryBreakups: Record<EntityId, SalaryBreakup>;
  compensationAIReviews: Record<EntityId, CompensationAIReview>;
  compensationRevisionHistory: Record<EntityId, CompensationRevisionHistory>;
  compensationApprovals: Record<EntityId, CompensationApproval>;
  offers: Record<EntityId, Offer>;
  offerApprovals: Record<EntityId, OfferApproval>;
  offerResponses: Record<EntityId, OfferResponse>;
  offerClarifications: Record<EntityId, OfferClarification>;
  offerVersions: Record<EntityId, OfferVersion>;
  offerAIReviews: Record<EntityId, OfferAIReview>;
  preJoiningChecklists: Record<EntityId, PreJoiningChecklist>;
  preJoiningChecklistItems: Record<EntityId, PreJoiningChecklistItem>;
  preJoiningDocuments: Record<EntityId, PreJoiningDocument>;
  preJoiningQueries: Record<EntityId, PreJoiningQuery>;
  joiningConfirmations: Record<EntityId, JoiningConfirmation>;
  onboardingHandovers: Record<EntityId, OnboardingHandover>;
  joiningOutcomes: Record<EntityId, JoiningOutcome>;
  auditLogs: Record<EntityId, AuditLog>;
  notifications: Record<EntityId, Notification>;
  preJoiningAIInsights: Record<EntityId, PreJoiningAIInsight>;
  talentPoolRecords: Record<EntityId, TalentPoolRecord>;
  talentPoolAIInsights: Record<EntityId, TalentPoolAIInsight>;
  talentPoolReactions: Record<EntityId, TalentPoolReactivationLog>;
  communicationThreads: Record<EntityId, CommunicationThread>;
  communications: Record<EntityId, Communication>;
  communicationTemplates: Record<EntityId, CommunicationTemplate>;
  communicationAutomations: Record<EntityId, CommunicationAutomation>;
  communicationAIInsights: Record<EntityId, CommunicationAIInsight>;
  communicationDeliveryEvents: Record<EntityId, CommunicationDeliveryEvent>;
  candidateReplies: Record<EntityId, CandidateReply>;
}

const getDB = (): DBState => {
  const data = localStorage.getItem(storageKey);
  if (data) {
    const parsed = JSON.parse(data);
    if (!parsed.requirements) parsed.requirements = {};
    if (!parsed.requirementAIDrafts) parsed.requirementAIDrafts = {};
    if (!parsed.jdVersions) parsed.jdVersions = {};
    if (!parsed.requirementApprovals) parsed.requirementApprovals = {};
    if (!parsed.assessments) parsed.assessments = {};
    if (!parsed.interviews) parsed.interviews = {};
    if (!parsed.aiInterviews) parsed.aiInterviews = {};
    if (!parsed.interviewQuestions) parsed.interviewQuestions = {};
    if (!parsed.interviewResponses) parsed.interviewResponses = {};
    if (!parsed.interviewTranscripts) parsed.interviewTranscripts = {};
    if (!parsed.interviewConsents) parsed.interviewConsents = {};
    if (!parsed.readinessChecks) parsed.readinessChecks = {};
    if (!parsed.interviewSummaries) parsed.interviewSummaries = {};
    if (!parsed.aiInterviewEvaluations) parsed.aiInterviewEvaluations = {};
    if (!parsed.fitnessEvaluations) parsed.fitnessEvaluations = {};
    if (!parsed.scoreCorrections) parsed.scoreCorrections = {};
    if (!parsed.humanInterviewRounds) parsed.humanInterviewRounds = {};
    if (!parsed.humanInterviewFeedback) parsed.humanInterviewFeedback = {};
    if (!parsed.hrFinalReviews) parsed.hrFinalReviews = {};
    if (!parsed.managementDecisions) parsed.managementDecisions = {};
    if (!parsed.candidateInformationRequests) parsed.candidateInformationRequests = {};
    if (!parsed.talentPoolEntries) parsed.talentPoolEntries = {};
    if (!parsed.backgroundVerifications) parsed.backgroundVerifications = {};
    if (!parsed.verificationChecks) parsed.verificationChecks = {};
    if (!parsed.candidateDocuments) parsed.candidateDocuments = {};
    if (!parsed.clarificationRequests) parsed.clarificationRequests = {};
    if (!parsed.verificationAIInsights) parsed.verificationAIInsights = {};
    if (!parsed.verificationRiskFlags) parsed.verificationRiskFlags = {};
    if (!parsed.documentAccessLogs) parsed.documentAccessLogs = {};
    if (!parsed.salaryBreakups) parsed.salaryBreakups = {};
    if (!parsed.compensationAIReviews) parsed.compensationAIReviews = {};
    if (!parsed.compensationRevisionHistory) parsed.compensationRevisionHistory = {};
    if (!parsed.compensationApprovals) parsed.compensationApprovals = {};
    if (!parsed.offers) parsed.offers = {};
    if (!parsed.offerApprovals) parsed.offerApprovals = {};
    if (!parsed.offerResponses) parsed.offerResponses = {};
    if (!parsed.offerClarifications) parsed.offerClarifications = {};
    if (!parsed.offerVersions) parsed.offerVersions = {};
    if (!parsed.offerAIReviews) parsed.offerAIReviews = {};
    if (!parsed.preJoiningChecklists) parsed.preJoiningChecklists = {};
    if (!parsed.preJoiningChecklistItems) parsed.preJoiningChecklistItems = {};
    if (!parsed.preJoiningDocuments) parsed.preJoiningDocuments = {};
    if (!parsed.preJoiningQueries) parsed.preJoiningQueries = {};
    if (!parsed.joiningConfirmations) parsed.joiningConfirmations = {};
    if (!parsed.onboardingHandovers) parsed.onboardingHandovers = {};
    if (!parsed.joiningOutcomes) parsed.joiningOutcomes = {};
    if (!parsed.auditLogs) parsed.auditLogs = {};
    if (!parsed.notifications) parsed.notifications = {};
    if (!parsed.preJoiningAIInsights) parsed.preJoiningAIInsights = {};
    if (!parsed.talentPoolRecords) parsed.talentPoolRecords = {};
    if (!parsed.talentPoolAIInsights) parsed.talentPoolAIInsights = {};
    if (!parsed.talentPoolReactions) parsed.talentPoolReactions = {};
    if (!parsed.communicationThreads) parsed.communicationThreads = {};
    if (!parsed.communications) parsed.communications = {};
    if (!parsed.communicationTemplates) parsed.communicationTemplates = {};
    if (!parsed.communicationAutomations) parsed.communicationAutomations = {};
    if (!parsed.communicationAIInsights) parsed.communicationAIInsights = {};
    if (!parsed.communicationDeliveryEvents) parsed.communicationDeliveryEvents = {};
    if (!parsed.candidateReplies) parsed.candidateReplies = {};
    return parsed;
  }
  return {
    requirements: {},
    requirementAIDrafts: {},
    jdVersions: {},
    requirementApprovals: {},
    jobs: {},
    candidateProfiles: {},
    resumes: {},
    applications: {},
    assessments: {},
    interviews: {},
    aiInterviews: {},
    interviewQuestions: {},
    interviewResponses: {},
    interviewTranscripts: {},
    interviewConsents: {},
    readinessChecks: {},
    interviewSummaries: {},
    aiInterviewEvaluations: {},
    fitnessEvaluations: {},
    scoreCorrections: {},
    humanInterviewRounds: {},
    humanInterviewFeedback: {},
    hrFinalReviews: {},
    managementDecisions: {},
    candidateInformationRequests: {},
    talentPoolEntries: {},
    backgroundVerifications: {},
    verificationChecks: {},
    candidateDocuments: {},
    clarificationRequests: {},
    verificationAIInsights: {},
    verificationRiskFlags: {},
    documentAccessLogs: {},
    salaryBreakups: {},
    compensationAIReviews: {},
    compensationRevisionHistory: {},
    compensationApprovals: {},
    offers: {},
    offerApprovals: {},
    offerResponses: {},
    offerClarifications: {},
    offerVersions: {},
    offerAIReviews: {},
    preJoiningChecklists: {},
    preJoiningChecklistItems: {},
    preJoiningDocuments: {},
    preJoiningQueries: {},
    joiningConfirmations: {},
    onboardingHandovers: {},
    joiningOutcomes: {},
    auditLogs: {},
    notifications: {},
    preJoiningAIInsights: {},
    talentPoolRecords: {},
    talentPoolAIInsights: {},
    talentPoolReactions: {},
    communicationThreads: {},
    communications: {},
    communicationTemplates: {},
    communicationAutomations: {},
    communicationAIInsights: {},
    communicationDeliveryEvents: {},
    candidateReplies: {}
  };
};

const saveDB = (db: DBState) => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(db));
    window.dispatchEvent(new Event('db_updated'));
  } catch (e: any) {
    if (e.name === 'QuotaExceededError' || e.message?.includes('exceeded the quota')) {
      // Try to free up space by removing older resume fileUrls
      const resumes = Object.values(db.resumes || {}).sort((a: any, b: any) => 
        new Date(a.uploadDate).getTime() - new Date(b.uploadDate).getTime()
      );
      
      let freedSpace = false;
      for (const resume of resumes) {
        if (resume.fileUrl && resume.fileUrl.startsWith('data:')) {
          resume.fileUrl = ''; // Clear base64 data to save space
          freedSpace = true;
          break; // Free up one at a time and retry
        }
      }
      
      if (freedSpace) {
        saveDB(db);
      } else {
        console.error('Local storage full, could not save data.', e);
        alert('Storage quota exceeded. Some data could not be saved. Please clear some storage.');
      }
    } else {
      console.error('Error saving to local storage', e);
    }
  }
};

export const api = {
  // Requirements
  createRequirement: (req: Omit<RecruitmentRequirement, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => {
    const db = getDB();
    const id = uuidv4();
    const newReq: RecruitmentRequirement = {
      ...req,
      id,
      status: 'Draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.requirements[id] = newReq;
    saveDB(db);
    return newReq;
  },
  getRequirements: () => Object.values(getDB().requirements),
  getRequirement: (id: EntityId) => getDB().requirements[id],
  updateRequirement: (id: EntityId, updates: Partial<RecruitmentRequirement>) => {
    const db = getDB();
    if (db.requirements[id]) {
      db.requirements[id] = { ...db.requirements[id], ...updates, updatedAt: new Date().toISOString() };
      saveDB(db);
    }
  },
  updateRequirementStatus: (id: EntityId, status: RequirementStatus) => {
    const db = getDB();
    if (db.requirements[id]) {
      db.requirements[id].status = status;
      db.requirements[id].updatedAt = new Date().toISOString();
      if (status === 'Submitted for Approval') {
        db.requirements[id].submittedAt = new Date().toISOString();
      } else if (status === 'Approved') {
        db.requirements[id].approvedAt = new Date().toISOString();
      } else if (status === 'Rejected') {
        db.requirements[id].rejectedAt = new Date().toISOString();
      }
      saveDB(db);
    }
  },
  createRequirementAIDraft: (draft: Omit<RequirementAIDraft, 'id' | 'generatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const newDraft: RequirementAIDraft = {
      ...draft,
      id,
      generatedAt: new Date().toISOString()
    };
    db.requirementAIDrafts[id] = newDraft;
    saveDB(db);
    return newDraft;
  },
  getRequirementAIDraft: (id: EntityId) => getDB().requirementAIDrafts[id],
  updateRequirementAIDraft: (id: EntityId, updates: Partial<RequirementAIDraft>) => {
    const db = getDB();
    if (db.requirementAIDrafts[id]) {
        db.requirementAIDrafts[id] = { ...db.requirementAIDrafts[id], ...updates };
        saveDB(db);
    }
  },
  createJDVersion: (version: Omit<JDVersion, 'id' | 'createdAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const newVersion: JDVersion = {
      ...version,
      id,
      createdAt: new Date().toISOString()
    };
    db.jdVersions[id] = newVersion;
    saveDB(db);
    return newVersion;
  },
  getRequirementJDVersions: (requirementId: EntityId) => {
    const db = getDB();
    return Object.values(db.jdVersions)
      .filter(v => v.requirementId === requirementId)
      .sort((a, b) => b.versionNumber - a.versionNumber);
  },
  
  // Jobs
  createJob: (job: Omit<Job, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => {
    const db = getDB();
    const id = uuidv4();
    const newJob: Job = {
      ...job,
      id,
      status: 'Draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.jobs[id] = newJob;
    saveDB(db);
    return newJob;
  },
  updateJob: (id: string, updates: Partial<Job>) => { 
  const db = getDB();
  if (db.jobs[id]) {
    db.jobs[id] = { ...db.jobs[id], ...updates, updatedAt: new Date().toISOString() };
    saveDB(db);
  }
},
  getJobs: () => Object.values(getDB().jobs),
  updateJobStatus: (id: EntityId, status: JobStatus) => {
    const db = getDB();
    if (db.jobs[id]) {
      db.jobs[id].status = status;
      db.jobs[id].updatedAt = new Date().toISOString();
      saveDB(db);
    }
  },
  getPublishedJobs: () => Object.values(getDB().jobs).filter(j => j.status === 'Published'),
  getJob: (id: EntityId) => getDB().jobs[id],
  getAllJobs: () => Object.values(getDB().jobs),

  // Profiles
  saveCandidateProfile: (profile: CandidateProfile) => {
    const db = getDB();
    db.candidateProfiles[profile.userId] = profile;
    saveDB(db);
  },
  getCandidateProfile: (userId: string) => getDB().candidateProfiles[userId] || null,
  getAllCandidateProfiles: () => Object.values(getDB().candidateProfiles),

  // Resumes
  saveResume: (resume: Omit<Resume, 'id' | 'uploadDate'>) => {
    const db = getDB();
    const id = uuidv4();
    const newResume: Resume = {
      ...resume,
      id,
      uploadDate: new Date().toISOString()
    };
    db.resumes[id] = newResume;
    saveDB(db);
    return newResume;
  },
  getResumesByUser: (userId: string) => Object.values(getDB().resumes).filter(r => r.userId === userId),
  getResume: (id: EntityId) => getDB().resumes[id],



  // Applications
  submitApplication: (app: Omit<ApplicationContext, 'id' | 'stage' | 'timeline' | 'createdAt'>) => {
    console.log('Inside submitApplication', app);
    const db = getDB();
    
    // Duplicate rule relaxed for demo/testing
    
    const id = uuidv4();
    const nowStr = new Date().toISOString();
    
    // Initialize application-level values mapping cleanly to "Application Submitted"
    let resumeUrl = (app as any).resumeUrl || undefined;
    let resumeFileName = (app as any).resumeFileName || undefined;
    
    if (app.resumeId && db.resumes[app.resumeId]) {
      const res = db.resumes[app.resumeId];
      if (!resumeUrl) resumeUrl = res.fileUrl;
      if (!resumeFileName) resumeFileName = res.fileName;
    }

    const newApp: ApplicationContext = {
      ...app,
      id,
      resumeUrl,
      resumeFileName,
      stage: 'Application Submitted',
      timeline: [{ stage: 'Application Submitted', timestamp: nowStr }],
      createdAt: nowStr,
      candidateStatus: 'Application Submitted',
      candidateStatusMessage: 'Your application has been received successfully.',
      candidateNextAction: 'No action needed. Our team will review your application.',
      lastStatusUpdatedAt: nowStr,
      lastStatusUpdatedBy: 'system',
      statusHistory: [{
        status: 'Application Submitted',
        message: 'Your application has been received successfully.',
        updatedAt: nowStr,
        updatedBy: 'system',
        visibleToCandidate: true
      }],
      aiAnalysisStatus: 'Pending'
    };
    db.applications[id] = newApp;
    saveDB(db);
    
    // Create Audit Log for application submission
    const candidateProfile = db.candidateProfiles[app.userId];
    const candidateName = candidateProfile?.fullName || 'Candidate';
    api.createAuditLog({
      actorId: app.userId,
      actorName: candidateName,
      actorRole: 'Candidate',
      action: 'Application submitted',
      recordType: 'application',
      recordId: id,
      applicationId: id,
      candidateId: app.userId,
      jobId: app.jobId
    });
    
    // Audit Log for AI Analysis started
    api.createAuditLog({
      actorId: 'system',
      actorName: 'AI Engine',
      actorRole: 'System',
      action: 'AI resume analysis started',
      recordType: 'application',
      recordId: id,
      applicationId: id,
      candidateId: app.userId,
      jobId: app.jobId
    });
    // Automatically run AI resume validation and screening in background, preserving the initial Application Submitted stage!
    setTimeout(() => {
      const currentDB = getDB();
      if (currentDB.applications[id]) {
        currentDB.applications[id].aiAnalysisStatus = 'Completed';
        currentDB.applications[id].resumeValidationStatus = 'Validated';
        
        if (!currentDB.applications[id].screeningReport) {
          currentDB.applications[id].screeningReport = {
            totalScore: 85,
            parameters: {
              relevantExperience: { score: 90, evidence: "5 years experience found" },
              education: { score: 80, evidence: "B.S. Computer Science" },
              achievements: { score: 70, evidence: "Lead architect role" },
              projects: { score: 85, evidence: "Built real-time system" },
              jobStability: { score: 90, evidence: "Average tenure 2.5 years" },
              resumeStructure: { score: 95, evidence: "Clean ATS-friendly format" },
              atsKeywords: { score: 80, evidence: "Matched 8/10 keywords" },
              culturalFit: { score: 85, evidence: "Mentorship experience" },
            },
            jdMatched: ["React", "TypeScript", "Node.js"],
            jdMissing: ["GraphQL"],
            skillsDetected: ["React", "TypeScript", "Node.js"],
            skillsMissing: ["GraphQL"],
            achievementsIdentified: ["Reduced latency by 30%"],
            experienceSummary: "Solid engineering background with leadership skills.",
            jobProgressionSummary: "Progressed from Junior to Technical Lead steadily.",
            atsKeywordsFound: ["React", "TypeScript", "Node.js"],
            atsKeywordsMissing: ["GraphQL"],
            strengths: ["Architecture", "Leadership"],
            concerns: ["Limited GraphQL experience"],
            rejectionFlags: [],
            recommendedQuestions: ["Can you describe a challenging architectural decision?"],
            confidenceLevel: "High",
            processingDate: new Date().toISOString(),
            evaluationVersion: 1
          };
        }
        saveDB(currentDB);
        
        // Audit Log for AI Analysis completed
        api.createAuditLog({
          actorId: 'system',
          actorName: 'AI Engine',
          actorRole: 'System',
          action: 'AI resume analysis completed',
          recordType: 'application',
          recordId: id,
          applicationId: id,
          candidateId: app.userId,
          jobId: app.jobId
        });
        
        window.dispatchEvent(new Event('db_updated'));
      }
    }, 2000);
    
    return newApp;
  },
  updateApplicationStage: (id: EntityId, stage: ApplicationStage) => {
    const db = getDB();
    if (db.applications[id]) {
      const app = db.applications[id];
      app.stage = stage;
      app.timeline.push({
        stage,
        timestamp: new Date().toISOString()
      });
      
      // Sync candidate-facing values
      syncCandidateStatus(app, stage, 'Admin');
      
      saveDB(db);
      
      // Trigger audit logging
      triggerAuditLogForStageUpdate(id, stage, app.userId, app.jobId, 'Admin');
    }
  },
  updateApplication: (id: EntityId, updates: Partial<ApplicationContext>, note?: string) => {
    const db = getDB();
    if (db.applications[id]) {
      const app = db.applications[id];
      const stageChanged = updates.stage && updates.stage !== app.stage;
      
      db.applications[id] = { ...app, ...updates };
      
      if (updates.stage) {
        db.applications[id].timeline.push({
          stage: updates.stage as ApplicationStage,
          timestamp: new Date().toISOString()
        });
        // Sync candidate status
        syncCandidateStatus(db.applications[id], updates.stage, 'Admin');
      }
      saveDB(db);
      
      if (updates.stage && stageChanged) {
        triggerAuditLogForStageUpdate(id, updates.stage, app.userId, app.jobId, 'Admin');
      }
    }
  },
  getApplicationsByUser: (userId: string) => Object.values(getDB().applications).filter(a => a.userId === userId),
  getAllApplications: () => Object.values(getDB().applications),

  // Assessments
  createAssessment: (assessment: Omit<SeniorAssessment, 'id' | 'status'>) => {
    const db = getDB();
    const id = uuidv4();
    const newAssessment: SeniorAssessment = {
      ...assessment,
      id,
      status: 'Assigned'
    };
    db.assessments[id] = newAssessment;
    saveDB(db);
    return newAssessment;
  },
  getAllAssessments: () => Object.values(getDB().assessments),
  getAssessment: (id: EntityId) => getDB().assessments[id],
  getAssessmentByApplication: (appId: EntityId) => Object.values(getDB().assessments).find(a => a.applicationId === appId),
  updateAssessment: (id: string, updates: Partial<SeniorAssessment>) => {
    const db = getDB();
    if (db.assessments[id]) {
      db.assessments[id] = { ...db.assessments[id], ...updates };
      saveDB(db);
    }
  },

  // Interviews
  createInterview: (interview: Omit<InterviewSchedule, 'id' | 'createdAt' | 'updatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const newInterview: InterviewSchedule = {
      ...interview,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.interviews[id] = newInterview;
    saveDB(db);
    return newInterview;
  },
  getInterview: (id: EntityId) => getDB().interviews[id],
  getInterviewsByApplication: (appId: EntityId) => Object.values(getDB().interviews).filter(i => i.applicationId === appId),
  getInterviewsByCandidate: (candidateId: string) => Object.values(getDB().interviews).filter(i => i.candidateId === candidateId),
  getAllInterviews: () => Object.values(getDB().interviews),
  updateInterview: (id: EntityId, updates: Partial<InterviewSchedule>) => {
    const db = getDB();
    if (db.interviews[id]) {
      db.interviews[id] = { ...db.interviews[id], ...updates, updatedAt: new Date().toISOString() };
      saveDB(db);
    }
  },
  
  // -- AI INTERVIEWS --
  createAIInterview: (aiInterview: Omit<AIInterview, 'id' | 'createdAt' | 'updatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const newAiInt: AIInterview = {
      ...aiInterview,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.aiInterviews[id] = newAiInt;
    saveDB(db);
    return newAiInt;
  },
  getAIInterview: (id: EntityId) => getDB().aiInterviews[id],
  getAIInterviewBySchedule: (scheduleId: EntityId) => Object.values(getDB().aiInterviews).find(i => i.interviewScheduleId === scheduleId),
  getAllAIInterviews: () => Object.values(getDB().aiInterviews),
  updateAIInterview: (id: EntityId, updates: Partial<AIInterview>) => {
    const db = getDB();
    if (db.aiInterviews[id]) {
      db.aiInterviews[id] = { ...db.aiInterviews[id], ...updates, updatedAt: new Date().toISOString() };
      saveDB(db);
    }
  },

  // AI Interview Questions
  saveInterviewQuestion: (q: Omit<InterviewQuestion, 'id' | 'createdAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const newQ = { ...q, id, createdAt: new Date().toISOString() };
    db.interviewQuestions[id] = newQ;
    saveDB(db);
    return newQ;
  },
  getQuestionsForInterview: (aiInterviewId: EntityId) => 
    Object.values(getDB().interviewQuestions).filter(q => q.aiInterviewId === aiInterviewId).sort((a,b) => a.questionNumber - b.questionNumber),

  // Readiness Checks
  saveReadinessCheck: (r: Omit<ReadinessCheck, 'id'>) => {
    const db = getDB();
    const id = uuidv4();
    db.readinessChecks[id] = { ...r, id };
    saveDB(db);
  },
  getReadinessCheck: (aiInterviewId: EntityId) => Object.values(getDB().readinessChecks).find(r => r.aiInterviewId === aiInterviewId),

  // Consent
  saveConsent: (c: Omit<InterviewConsent, 'id'>) => {
    const db = getDB();
    const id = uuidv4();
    db.interviewConsents[id] = { ...c, id };
    saveDB(db);
  },
  getConsent: (aiInterviewId: EntityId) => Object.values(getDB().interviewConsents).find(c => c.aiInterviewId === aiInterviewId),

  // Responses
  saveResponse: (r: Omit<InterviewResponse, 'id' | 'createdAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const newRes = { ...r, id, createdAt: new Date().toISOString() };
    db.interviewResponses[id] = newRes;
    saveDB(db);
    return newRes;
  },
  getResponsesForInterview: (aiInterviewId: EntityId) => Object.values(getDB().interviewResponses).filter(r => r.aiInterviewId === aiInterviewId),
  updateResponse: (id: EntityId, updates: Partial<InterviewResponse>) => {
    const db = getDB();
    if (db.interviewResponses[id]) {
      db.interviewResponses[id] = { ...db.interviewResponses[id], ...updates };
      saveDB(db);
    }
  },

  // Transcripts
  saveTranscript: (t: Omit<InterviewTranscript, 'id'>) => {
    const db = getDB();
    const id = uuidv4();
    db.interviewTranscripts[id] = { ...t, id };
    saveDB(db);
  },
  getTranscriptForResponse: (responseId: EntityId) => Object.values(getDB().interviewTranscripts).find(t => t.responseId === responseId),

  // Summaries
  saveInterviewSummary: (s: Omit<InterviewSummary, 'id' | 'generatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const sum = { ...s, id, generatedAt: new Date().toISOString() };
    db.interviewSummaries[id] = sum;
    saveDB(db);
    return sum;
  },
  getInterviewSummary: (aiInterviewId: EntityId) => Object.values(getDB().interviewSummaries).find(s => s.aiInterviewId === aiInterviewId),
  updateInterviewSummary: (id: EntityId, updates: Partial<InterviewSummary>) => {
    const db = getDB();
    if (db.interviewSummaries[id]) {
      db.interviewSummaries[id] = { ...db.interviewSummaries[id], ...updates };
      saveDB(db);
    }
  },

  // AI Evaluations
  saveAIEvaluation: (e: Omit<AIInterviewEvaluation, 'id' | 'generatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const ev = { ...e, id, generatedAt: new Date().toISOString() };
    db.aiInterviewEvaluations[id] = ev;
    saveDB(db);
    return ev;
  },
  getAIEvaluation: (aiInterviewId: EntityId) => Object.values(getDB().aiInterviewEvaluations).find(ev => ev.aiInterviewId === aiInterviewId),
  updateAIEvaluation: (id: EntityId, updates: Partial<AIInterviewEvaluation>) => {
    const db = getDB();
    if (db.aiInterviewEvaluations[id]) {
      db.aiInterviewEvaluations[id] = { ...db.aiInterviewEvaluations[id], ...updates };
      saveDB(db);
    }
  },

  // Fitness Evaluations
  saveFitnessEvaluation: (f: Omit<FitnessEvaluation, 'id' | 'generatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const fit = { ...f, id, generatedAt: new Date().toISOString() };
    db.fitnessEvaluations[id] = fit;
    saveDB(db);
    return fit;
  },
  getFitnessEvaluation: (applicationId: EntityId) => Object.values(getDB().fitnessEvaluations).find(f => f.applicationId === applicationId),
  updateFitnessEvaluation: (id: EntityId, updates: Partial<FitnessEvaluation>) => {
    const db = getDB();
    if (db.fitnessEvaluations[id]) {
        db.fitnessEvaluations[id] = { ...db.fitnessEvaluations[id], ...updates };
        saveDB(db);
    }
  },

  // Score Corrections
  saveScoreCorrection: (c: Omit<ScoreCorrection, 'id'>) => {
    const db = getDB();
    const id = uuidv4();
    db.scoreCorrections[id] = { ...c, id };
    saveDB(db);
  },

  // Phase 8 APIs
  createHumanInterviewRound: (round: Omit<HumanInterviewRound, 'id' | 'createdAt' | 'updatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const newRound: HumanInterviewRound = {
      ...round,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.humanInterviewRounds[id] = newRound;
    saveDB(db);
    return newRound;
  },
  updateHumanInterviewRound: (id: EntityId, updates: Partial<HumanInterviewRound>) => {
    const db = getDB();
    if (db.humanInterviewRounds[id]) {
      db.humanInterviewRounds[id] = { ...db.humanInterviewRounds[id], ...updates, updatedAt: new Date().toISOString() };
      saveDB(db);
    }
  },
  getHumanInterviewRoundsByApplication: (appId: EntityId) => Object.values(getDB().humanInterviewRounds).filter(r => r.applicationId === appId),
  getAllHumanInterviewRounds: () => Object.values(getDB().humanInterviewRounds),

  saveHumanInterviewFeedback: (feedback: Omit<HumanInterviewFeedback, 'id'>) => {
    const db = getDB();
    const id = uuidv4();
    const fb = { ...feedback, id };
    db.humanInterviewFeedback[id] = fb;
    saveDB(db);
    return fb;
  },
  getHumanInterviewFeedbackByRound: (roundId: EntityId) => Object.values(getDB().humanInterviewFeedback).find(f => f.humanInterviewRoundId === roundId),

  saveHRFinalReview: (review: Omit<HRFinalReview, 'id'>) => {
    const db = getDB();
    const id = uuidv4();
    const r = { ...review, id };
    db.hrFinalReviews[id] = r;
    saveDB(db);
    return r;
  },
  getHRFinalReviewByApplication: (appId: EntityId) => Object.values(getDB().hrFinalReviews).find(r => r.applicationId === appId),

  saveManagementDecision: (decision: Omit<ManagementDecision, 'id'>) => {
    const db = getDB();
    const id = uuidv4();
    const d = { ...decision, id };
    db.managementDecisions[id] = d;
    saveDB(db);
    return d;
  },
  getManagementDecisionByApplication: (appId: EntityId) => Object.values(getDB().managementDecisions).find(d => d.applicationId === appId),
  
  createCandidateInformationRequest: (req: Omit<CandidateInformationRequest, 'id' | 'createdAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const r = { ...req, id, createdAt: new Date().toISOString() };
    db.candidateInformationRequests[id] = r;
    saveDB(db);
    return r;
  },
  getCandidateInformationRequestsByApplication: (appId: EntityId) => Object.values(getDB().candidateInformationRequests).filter(r => r.applicationId === appId),

  saveTalentPoolEntry: (entry: Omit<TalentPoolEntry, 'id'>) => {
    const db = getDB();
    const id = uuidv4();
    const e = { ...entry, id };
    db.talentPoolEntries[id] = e;
    saveDB(db);
    return e;
  },
  getTalentPoolEntries: () => Object.values(getDB().talentPoolEntries),

  // Verification & Compensation APIs
  createBackgroundVerification: (v: Omit<BackgroundVerification, 'id' | 'createdAt' | 'updatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const bgv = { ...v, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    db.backgroundVerifications[id] = bgv;
    saveDB(db);
    return bgv;
  },
  updateBackgroundVerification: (id: EntityId, updates: Partial<BackgroundVerification>) => {
    const db = getDB();
    if (db.backgroundVerifications[id]) {
      db.backgroundVerifications[id] = { ...db.backgroundVerifications[id], ...updates, updatedAt: new Date().toISOString() };
      saveDB(db);
    }
  },
  getBackgroundVerificationByApplication: (appId: EntityId) => Object.values(getDB().backgroundVerifications).find(v => v.applicationId === appId),
  getAllBackgroundVerifications: () => Object.values(getDB().backgroundVerifications),

  createVerificationCheck: (c: Omit<VerificationCheck, 'id' | 'createdAt' | 'updatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const check = { ...c, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    db.verificationChecks[id] = check;
    saveDB(db);
    return check;
  },
  updateVerificationCheck: (id: EntityId, updates: Partial<VerificationCheck>) => {
    const db = getDB();
    if (db.verificationChecks[id]) {
      db.verificationChecks[id] = { ...db.verificationChecks[id], ...updates, updatedAt: new Date().toISOString() };
      saveDB(db);
    }
  },
  getVerificationChecksByVerificationId: (verId: EntityId) => Object.values(getDB().verificationChecks).filter(c => c.verificationId === verId),

  createCandidateDocument: (d: Omit<CandidateDocument, 'id'>) => {
    const db = getDB();
    const id = uuidv4();
    const doc = { ...d, id };
    db.candidateDocuments[id] = doc;
    saveDB(db);
    return doc;
  },
  updateCandidateDocument: (id: EntityId, updates: Partial<CandidateDocument>) => {
    const db = getDB();
    if (db.candidateDocuments[id]) {
        db.candidateDocuments[id] = { ...db.candidateDocuments[id], ...updates };
        saveDB(db);
    }
  },
  getCandidateDocumentsByApplication: (appId: EntityId) => Object.values(getDB().candidateDocuments).filter(d => d.applicationId === appId),
  getCandidateDocumentsByCandidateId: (candidateId: string) => Object.values(getDB().candidateDocuments).filter(d => d.candidateId === candidateId),

  createVerificationAIInsight: (i: Omit<VerificationAIInsight, 'id' | 'generatedAt'>) => {
      const db = getDB();
      const id = uuidv4();
      const insight = { ...i, id, generatedAt: new Date().toISOString() };
      db.verificationAIInsights[id] = insight;
      saveDB(db);
      return insight;
  },
  getVerificationAIInsightsByVerification: (vId: EntityId) => Object.values(getDB().verificationAIInsights).filter(i => i.verificationId === vId),

  createVerificationRiskFlag: (f: Omit<VerificationRiskFlag, 'id' | 'createdAt'>) => {
      const db = getDB();
      const id = uuidv4();
      const flag = { ...f, id, createdAt: new Date().toISOString() };
      db.verificationRiskFlags[id] = flag;
      saveDB(db);
      return flag;
  },
  updateVerificationRiskFlag: (id: EntityId, updates: Partial<VerificationRiskFlag>) => {
      const db = getDB();
      if (db.verificationRiskFlags[id]) {
          db.verificationRiskFlags[id] = { ...db.verificationRiskFlags[id], ...updates };
          saveDB(db);
      }
  },
  getVerificationRiskFlagsByVerification: (vId: EntityId) => Object.values(getDB().verificationRiskFlags).filter(f => f.verificationId === vId),
  getVerificationRiskFlagsByCandidateId: (cId: string) => Object.values(getDB().verificationRiskFlags).filter(f => f.candidateId === cId),
  getAllVerificationRiskFlags: () => Object.values(getDB().verificationRiskFlags),

  createClarificationRequest: (r: Omit<ClarificationRequest, 'id' | 'createdAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const cr = { ...r, id, createdAt: new Date().toISOString() };
    db.clarificationRequests[id] = cr;
    saveDB(db);
    return cr;
  },
  updateClarificationRequest: (id: EntityId, updates: Partial<ClarificationRequest>) => {
    const db = getDB();
    if (db.clarificationRequests[id]) {
        db.clarificationRequests[id] = { ...db.clarificationRequests[id], ...updates };
        saveDB(db);
    }
  },
  getClarificationRequestsByVerificationId: (verId: EntityId) => Object.values(getDB().clarificationRequests).filter(c => c.verificationId === verId),
  getClarificationRequestsByCandidateId: (candidateId: string) => Object.values(getDB().clarificationRequests).filter(c => c.candidateId === candidateId),

  createCompensationApproval: (c: Omit<CompensationApproval, 'id' | 'createdAt' | 'updatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const comp = { ...c, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    db.compensationApprovals[id] = comp;
    saveDB(db);
    return comp;
  },
  updateCompensationApproval: (id: EntityId, updates: Partial<CompensationApproval>) => {
    const db = getDB();
    if (db.compensationApprovals[id]) {
      db.compensationApprovals[id] = { ...db.compensationApprovals[id], ...updates, updatedAt: new Date().toISOString() };
      saveDB(db);
    }
  },
  getCompensationApprovalByApplication: (appId: EntityId) => Object.values(getDB().compensationApprovals).find(c => c.applicationId === appId),
  getAllCompensationApprovals: () => Object.values(getDB().compensationApprovals),

  createSalaryBreakup: (s: Omit<SalaryBreakup, 'id' | 'createdAt' | 'updatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const entry = { ...s, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    db.salaryBreakups[id] = entry;
    saveDB(db);
    return entry;
  },
  updateSalaryBreakup: (id: EntityId, updates: Partial<SalaryBreakup>) => {
    const db = getDB();
    if (db.salaryBreakups[id]) {
      db.salaryBreakups[id] = { ...db.salaryBreakups[id], ...updates, updatedAt: new Date().toISOString() };
      saveDB(db);
    }
  },
  getSalaryBreakupByProposal: (proposalId: EntityId) => Object.values(getDB().salaryBreakups).find(c => c.proposalId === proposalId),
  getAllSalaryBreakups: () => Object.values(getDB().salaryBreakups),

  createCompensationAIReview: (c: Omit<CompensationAIReview, 'id' | 'generatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const entry = { ...c, id, generatedAt: new Date().toISOString() };
    db.compensationAIReviews[id] = entry;
    saveDB(db);
    return entry;
  },
  getCompensationAIReviewByProposal: (proposalId: EntityId) => Object.values(getDB().compensationAIReviews).find(c => c.proposalId === proposalId),
  getAllCompensationAIReviews: () => Object.values(getDB().compensationAIReviews),

  createCompensationRevisionHistory: (c: Omit<CompensationRevisionHistory, 'id' | 'createdAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const entry = { ...c, id, createdAt: new Date().toISOString() };
    db.compensationRevisionHistory[id] = entry;
    saveDB(db);
    return entry;
  },
  getCompensationRevisionHistoryByProposal: (proposalId: EntityId) => Object.values(getDB().compensationRevisionHistory).filter(c => c.proposalId === proposalId),

  createOffer: (offerData: Omit<Offer, 'id' | 'createdAt' | 'updatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const offer = { ...offerData, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    db.offers[id] = offer;
    saveDB(db);
    return offer;
  },
  getOffer: (id: EntityId) => getDB().offers[id],
  getOffersByApplication: (appId: EntityId) => Object.values(getDB().offers).filter(o => o.applicationId === appId),
  getAllOffers: () => Object.values(getDB().offers),
  updateOffer: (id: EntityId, updates: Partial<Offer>) => {
    const db = getDB();
    if (db.offers[id]) {
      db.offers[id] = { ...db.offers[id], ...updates, updatedAt: new Date().toISOString() };
      saveDB(db);
    }
  },

  createOfferAIReview: (review: Omit<OfferAIReview, 'id' | 'generatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const entry = { ...review, id, generatedAt: new Date().toISOString() };
    db.offerAIReviews[id] = entry;
    saveDB(db);
    return entry;
  },
  getOfferAIReviewByOfferId: (offerId: EntityId) => Object.values(getDB().offerAIReviews).find(r => r.offerId === offerId),
  getAllOfferAIReviews: () => Object.values(getDB().offerAIReviews),

  createOfferApproval: (data: Omit<OfferApproval, 'id' | 'createdAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const approval = { ...data, id, createdAt: new Date().toISOString() };
    db.offerApprovals[id] = approval;
    saveDB(db);
    return approval;
  },
  getOfferApprovalsByOffer: (offerId: EntityId) => Object.values(getDB().offerApprovals).filter(o => o.offerId === offerId),

  createOfferVersion: (data: Omit<OfferVersion, 'id' | 'createdAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const version = { ...data, id, createdAt: new Date().toISOString() };
    db.offerVersions[id] = version;
    saveDB(db);
    return version;
  },
  
  updateOfferVersion: (id: EntityId, updates: Partial<OfferVersion>) => {
    const db = getDB();
    if (db.offerVersions[id]) {
      db.offerVersions[id] = { ...db.offerVersions[id], ...updates };
      saveDB(db);
    }
  },
  getOfferVersionsByOffer: (offerId: EntityId) => Object.values(getDB().offerVersions).filter(o => o.offerId === offerId),

  createOfferClarification: (data: Omit<OfferClarification, 'id' | 'createdAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const cl = { ...data, id, createdAt: new Date().toISOString() };
    db.offerClarifications[id] = cl;
    saveDB(db);
    return cl;
  },
  updateOfferClarification: (id: EntityId, updates: Partial<OfferClarification>) => {
    const db = getDB();
    if (db.offerClarifications[id]) {
        db.offerClarifications[id] = { ...db.offerClarifications[id], ...updates };
        saveDB(db);
    }
  },
  getOfferClarificationsByOffer: (offerId: EntityId) => Object.values(getDB().offerClarifications).filter(o => o.offerId === offerId),

  createOfferResponse: (data: Omit<OfferResponse, 'id' | 'respondedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const resp = { ...data, id, respondedAt: new Date().toISOString() };
    db.offerResponses[id] = resp;
    saveDB(db);
    return resp;
  },
  getOfferResponsesByOffer: (offerId: EntityId) => Object.values(getDB().offerResponses).filter(o => o.offerId === offerId),

  getAllAuditLogs: () => Object.values(getDB().auditLogs),

  createAuditLog: (log: AuditLog | Omit<AuditLog, 'id' | 'timestamp'>) => {
    const db = getDB();
    const id = (log as any).id || uuidv4();
    const timestamp = (log as any).timestamp || new Date().toISOString();
    const entry = { ...log, id, timestamp } as AuditLog;
    db.auditLogs[id] = entry;
    saveDB(db);
  },
  getAuditLogsByApplication: (appId: EntityId) => Object.values(getDB().auditLogs).filter(l => l.applicationId === appId),

  createNotification: (n: Omit<Notification, 'id' | 'createdAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const entry = { ...n, id, createdAt: new Date().toISOString() };
    db.notifications[id] = entry;
    saveDB(db);
  },
  getNotificationsByUser: (userId: string) => Object.values(getDB().notifications).filter(n => n.recipientId === userId),
  
  createPreJoiningAIInsight: (data: Omit<PreJoiningAIInsight, 'id' | 'generatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const item: PreJoiningAIInsight = { ...data, id, generatedAt: new Date().toISOString() };
    db.preJoiningAIInsights[id] = item;
    saveDB(db);
    return item;
  },
  getPreJoiningAIInsightByAppId: (appId: EntityId) => Object.values(getDB().preJoiningAIInsights).find(i => i.applicationId === appId),

  createTalentPoolRecord: (data: Omit<TalentPoolRecord, 'id' | 'addedAt' | 'updatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const item: TalentPoolRecord = { ...data, id, addedAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    db.talentPoolRecords[id] = item;
    saveDB(db);
    return item;
  },
  updateTalentPoolRecord: (id: EntityId, updates: Partial<TalentPoolRecord>) => {
    const db = getDB();
    if(db.talentPoolRecords[id]) {
      db.talentPoolRecords[id] = { ...db.talentPoolRecords[id], ...updates, updatedAt: new Date().toISOString() };
      saveDB(db);
    }
  },
  getAllTalentPoolRecords: () => Object.values(getDB().talentPoolRecords),

  createTalentPoolAIInsight: (data: Omit<TalentPoolAIInsight, 'id' | 'generatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const item: TalentPoolAIInsight = { ...data, id, generatedAt: new Date().toISOString() };
    db.talentPoolAIInsights[id] = item;
    saveDB(db);
    return item;
  },
  getTalentPoolAIInsightByPoolId: (poolId: EntityId) => Object.values(getDB().talentPoolAIInsights).find(i => i.talentPoolId === poolId),

  createTalentPoolReactivationLog: (data: Omit<TalentPoolReactivationLog, 'id' | 'createdAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const item: TalentPoolReactivationLog = { ...data, id, createdAt: new Date().toISOString() };
    db.talentPoolReactions[id] = item;
    saveDB(db);
    return item;
  },
  getTalentPoolReactionsByPoolId: (poolId: EntityId) => Object.values(getDB().talentPoolReactions).filter(i => i.talentPoolId === poolId),

  // --- PRE-JOINING ---
  createPreJoiningChecklist: (data: Omit<PreJoiningChecklist, 'id' | 'createdAt' | 'updatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const item: PreJoiningChecklist = { ...data, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    db.preJoiningChecklists[id] = item;
    saveDB(db);
    return item;
  },
  updatePreJoiningChecklist: (id: EntityId, updates: Partial<PreJoiningChecklist>) => {
    const db = getDB();
    if (db.preJoiningChecklists[id]) {
      db.preJoiningChecklists[id] = { ...db.preJoiningChecklists[id], ...updates, updatedAt: new Date().toISOString() };
      saveDB(db);
      return db.preJoiningChecklists[id];
    }
  },
  getPreJoiningChecklistByAppId: (appId: EntityId) => Object.values(getDB().preJoiningChecklists).find(c => c.applicationId === appId),
  getAllPreJoiningChecklists: () => Object.values(getDB().preJoiningChecklists),

  createPreJoiningChecklistItem: (data: Omit<PreJoiningChecklistItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const item: PreJoiningChecklistItem = { ...data, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    db.preJoiningChecklistItems[id] = item;
    saveDB(db);
    return item;
  },
  updatePreJoiningChecklistItem: (id: EntityId, updates: Partial<PreJoiningChecklistItem>) => {
    const db = getDB();
    if (db.preJoiningChecklistItems[id]) {
      db.preJoiningChecklistItems[id] = { ...db.preJoiningChecklistItems[id], ...updates, updatedAt: new Date().toISOString() };
      saveDB(db);
      return db.preJoiningChecklistItems[id];
    }
  },
  getPreJoiningChecklistItemsByChecklistId: (checklistId: EntityId) => Object.values(getDB().preJoiningChecklistItems).filter(i => i.checklistId === checklistId),

  createPreJoiningDocument: (data: Omit<PreJoiningDocument, 'id' | 'uploadedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const doc: PreJoiningDocument = { ...data, id, uploadedAt: new Date().toISOString() };
    db.preJoiningDocuments[id] = doc;
    saveDB(db);
    return doc;
  },
  updatePreJoiningDocument: (id: EntityId, updates: Partial<PreJoiningDocument>) => {
    const db = getDB();
    if (db.preJoiningDocuments[id]) {
      db.preJoiningDocuments[id] = { ...db.preJoiningDocuments[id], ...updates };
      saveDB(db);
      return db.preJoiningDocuments[id];
    }
  },
  getPreJoiningDocumentsByChecklistId: (checklistId: EntityId) => Object.values(getDB().preJoiningDocuments).filter(d => d.checklistId === checklistId),
  getPreJoiningDocumentsByAppId: (appId: EntityId) => Object.values(getDB().preJoiningDocuments).filter(d => d.applicationId === appId),

  createPreJoiningQuery: (data: Omit<PreJoiningQuery, 'id' | 'createdAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const query: PreJoiningQuery = { ...data, id, createdAt: new Date().toISOString() };
    db.preJoiningQueries[id] = query;
    saveDB(db);
    return query;
  },
  updatePreJoiningQuery: (id: EntityId, updates: Partial<PreJoiningQuery>) => {
    const db = getDB();
    if (db.preJoiningQueries[id]) {
      db.preJoiningQueries[id] = { ...db.preJoiningQueries[id], ...updates };
      saveDB(db);
      return db.preJoiningQueries[id];
    }
  },
  getPreJoiningQueriesByChecklistId: (checklistId: EntityId) => Object.values(getDB().preJoiningQueries).filter(q => q.checklistId === checklistId),

  createJoiningConfirmation: (data: Omit<JoiningConfirmation, 'id' | 'confirmedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const confirmation: JoiningConfirmation = { ...data, id, confirmedAt: new Date().toISOString() };
    db.joiningConfirmations[id] = confirmation;
    saveDB(db);
    return confirmation;
  },
  getJoiningConfirmationByAppId: (appId: EntityId) => Object.values(getDB().joiningConfirmations).find(c => c.applicationId === appId),

  createOnboardingHandover: (data: Omit<OnboardingHandover, 'id' | 'createdAt' | 'updatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const h: OnboardingHandover = { ...data, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    db.onboardingHandovers[id] = h;
    saveDB(db);
    return h;
  },
  updateOnboardingHandover: (id: EntityId, updates: Partial<OnboardingHandover>) => {
    const db = getDB();
    if (db.onboardingHandovers[id]) {
        db.onboardingHandovers[id] = { ...db.onboardingHandovers[id], ...updates, updatedAt: new Date().toISOString() };
        saveDB(db);
        return db.onboardingHandovers[id];
    }
  },
  getOnboardingHandoverByAppId: (appId: EntityId) => Object.values(getDB().onboardingHandovers).find(h => h.applicationId === appId),
  getAllOnboardingHandovers: () => Object.values(getDB().onboardingHandovers),

  createJoiningOutcome: (data: Omit<JoiningOutcome, 'id' | 'markedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const outcome: JoiningOutcome = { ...data, id, markedAt: new Date().toISOString() };
    db.joiningOutcomes[id] = outcome;
    saveDB(db);
    return outcome;
  },
  getJoiningOutcomeByAppId: (appId: EntityId) => Object.values(getDB().joiningOutcomes).find(o => o.applicationId === appId),

  // --- COMMUNICATIONS ---
  createCommunicationThread: (data: Omit<CommunicationThread, 'id' | 'createdAt' | 'updatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const item = { ...data, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    db.communicationThreads[id] = item;
    saveDB(db);
    return item;
  },
  updateCommunicationThread: (id: EntityId, updates: Partial<CommunicationThread>) => {
    const db = getDB();
    if (db.communicationThreads[id]) {
      db.communicationThreads[id] = { ...db.communicationThreads[id], ...updates, updatedAt: new Date().toISOString() };
      saveDB(db);
    }
  },
  getCommunicationThreads: () => Object.values(getDB().communicationThreads),
  getCommunicationThreadsByCandidate: (candidateId: EntityId) => Object.values(getDB().communicationThreads).filter(t => t.candidateId === candidateId),

  createCommunication: (data: Omit<Communication, 'id' | 'createdAt' | 'updatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const item = { ...data, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    db.communications[id] = item;
    saveDB(db);
    return item;
  },
  updateCommunication: (id: EntityId, updates: Partial<Communication>) => {
    const db = getDB();
    if (db.communications[id]) {
      db.communications[id] = { ...db.communications[id], ...updates, updatedAt: new Date().toISOString() };
      saveDB(db);
    }
  },
  getCommunications: () => Object.values(getDB().communications),
  getCommunicationsByThread: (threadId: EntityId) => Object.values(getDB().communications).filter(c => c.threadId === threadId).sort((a,b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),

  createCommunicationTemplate: (data: Omit<CommunicationTemplate, 'id' | 'createdAt' | 'updatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const item = { ...data, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    db.communicationTemplates[id] = item;
    saveDB(db);
    return item;
  },
  updateCommunicationTemplate: (id: EntityId, updates: Partial<CommunicationTemplate>) => {
    const db = getDB();
    if (db.communicationTemplates[id]) {
      db.communicationTemplates[id] = { ...db.communicationTemplates[id], ...updates, updatedAt: new Date().toISOString() };
      saveDB(db);
    }
  },
  getCommunicationTemplates: () => Object.values(getDB().communicationTemplates),

  createCommunicationAutomation: (data: Omit<CommunicationAutomation, 'id' | 'createdAt' | 'updatedAt'>) => {
    const db = getDB();
    const id = uuidv4();
    const item = { ...data, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    db.communicationAutomations[id] = item;
    saveDB(db);
    return item;
  },
  updateCommunicationAutomation: (id: EntityId, updates: Partial<CommunicationAutomation>) => {
    const db = getDB();
    if (db.communicationAutomations[id]) {
        db.communicationAutomations[id] = { ...db.communicationAutomations[id], ...updates, updatedAt: new Date().toISOString() };
        saveDB(db);
    }
  },
  getCommunicationAutomations: () => Object.values(getDB().communicationAutomations),

  createCommunicationAIInsight: (data: Omit<CommunicationAIInsight, 'id' | 'generatedAt'>) => {
      const db = getDB();
      const id = uuidv4();
      const item = { ...data, id, generatedAt: new Date().toISOString() };
      db.communicationAIInsights[id] = item;
      saveDB(db);
      return item;
  },
  getCommunicationAIInsights: () => Object.values(getDB().communicationAIInsights),
  getCommunicationAIInsightsByThread: (threadId: EntityId) => Object.values(getDB().communicationAIInsights).filter(i => i.threadId === threadId),

  clearDatabase: () => {
    localStorage.removeItem(storageKey);
    window.dispatchEvent(new Event('db_updated'));
  },

  seedDummyData: () => {
    api.clearDatabase();
    
    // Create Dummy Jobs
    const job1 = api.createJob({
      title: 'Lead Full-Stack Engineer',
      department: 'Engineering',
      location: 'Bengaluru, India',
      experience: '8+ Years',
      description: 'Designing high-performance, real-time sync systems using node backend, robust state managers, and Redis caching blocks.',
      requirements: ['React 19', 'Vite', 'Express.js', 'PostgreSQL', 'Tailwind CSS', 'TypeScript', 'Docker', 'AWS'],
      responsibilities: ['Lead engineering team', 'Design architecture'],
      salaryRange: '25,00,000 - 35,00,000 INR',
      requiredSkills: ['React', 'Node.js', 'System Design']
    } as any);

    const job2 = api.createJob({
      title: 'Senior UI/UX Developer',
      department: 'Product & Design',
      location: 'Mumbai, India',
      experience: '5-8 Years',
      description: 'Crafting responsive fluid layouts, custom micro-interactions, custom animations, and checking accessibility/contrast indices directly on layout cards.',
      requirements: ['Tailwind CSS', 'Framer Motion', 'React 18', 'Satoshi Typography', 'CSS-Variables', 'Figma', 'Systemic Theme Architectures'],
      responsibilities: ['Design and implement UI', 'Work with product team'],
      salaryRange: '15,00,000 - 22,00,000 INR',
      requiredSkills: ['Figma', 'React', 'Tailwind']
    } as any);

    // Create Candidate 1
    const userId1 = 'user-demo-1';
    api.saveCandidateProfile({
      userId: userId1,
      firstName: 'Siddharth',
      lastName: 'Sharma',
      fullName: 'Siddharth Sharma',
      email: 'siddharth.s@thinkerplace.io',
      phone: '+91 98450 11204',
      city: 'Bengaluru',
      portfolioUrl: 'https://github.com/siddharth-sharma-codes'
    } as any);

    const resume1 = api.saveResume({
      userId: userId1,
      fileName: 'Siddharth_Sharma_Lead_Engineer.pdf',
      fileUrl: '',
      fileSize: 102400,
      mimeType: 'application/pdf',
      status: 'Parsed',
      parsedSkills: ['React 19', 'Vite', 'Express.js', 'PostgreSQL', 'Tailwind CSS', 'TypeScript', 'Docker', 'AWS'],
      parsedExperience: '8+ Years (Senior Lead)',
      parsedEducation: 'B.Tech Computer Science'
    } as any);

    api.submitApplication({
      jobId: job1.id,
      userId: userId1,
      resumeId: resume1.id,
      coverNote: 'I thrive in engineering workspaces where code clarity, deliberate styling, and absolute craftsmanship are treated as default principles.',
      expectedSalary: '28,00,000 / Year',
      linkedInUrl: 'https://linkedin.com/in/siddharth-sharma-dev'
    } as any);

    // Create Candidate 2
    const userId2 = 'user-demo-2';
    api.saveCandidateProfile({
      userId: userId2,
      firstName: 'Neha',
      lastName: 'Patel',
      fullName: 'Neha Patel',
      email: 'neha.patel@creativepixel.com',
      phone: '+91 97732 44321',
      city: 'Mumbai',
      portfolioUrl: 'https://github.com/neha-patel-crafts'
    } as any);

    const resume2 = api.saveResume({
      userId: userId2,
      fileName: 'Neha_Patel_UI_Specialist.pdf',
      fileUrl: '',
      fileSize: 204800,
      mimeType: 'application/pdf',
      status: 'Parsed',
      parsedSkills: ['Tailwind CSS', 'Framer Motion', 'React 18', 'Satoshi Typography', 'CSS-Variables', 'Figma', 'Systemic Theme Architectures'],
      parsedExperience: '5-8 Years (Intermediate to Senior)',
      parsedEducation: 'B.Des'
    } as any);

    api.submitApplication({
      jobId: job2.id,
      userId: userId2,
      resumeId: resume2.id,
      coverNote: 'Excellent visual polish is what separates generic template websites from professional products. I want to build distinctive user setups.',
      expectedSalary: '18,50,000 / Year',
      linkedInUrl: 'https://linkedin.com/in/neha-patel-design'
    } as any);

    window.dispatchEvent(new Event('db_updated'));
  }
};

import { auditService } from './auditHelper';
auditService.initAuditHooks();


// Candidate Status Utilities and Mappings
export interface CandidateStatusConfig {
  label: string;
  explanation: string;
  nextAction: string;
  milestoneIndex: number; // 0 to 4 mapping to milestone list
}

export const CANDIDATE_STATUS_MAPPING: Record<string, CandidateStatusConfig> = {
  "Application Submitted": {
    label: "Application Submitted",
    explanation: "Your application has been received successfully.",
    nextAction: "No action needed. Our team will review your application.",
    milestoneIndex: 0
  },
  "Resume Under Review": {
    label: "Resume Under Review",
    explanation: "Our hiring team is reviewing your profile and resume.",
    nextAction: "No action needed. We are reviewing your resume.",
    milestoneIndex: 1
  },
  "Assessment Assigned": {
    label: "Assessment Assigned",
    explanation: "An assessment has been assigned to you. Please complete it before the deadline.",
    nextAction: "Complete your assessment before the deadline.",
    milestoneIndex: 2
  },
  "Assessment Submitted": {
    label: "Assessment Submitted",
    explanation: "Your assessment has been submitted and is currently under review.",
    nextAction: "No action needed. Your assessment has been submitted and is under review.",
    milestoneIndex: 2
  },
  "Interview Scheduled": {
    label: "Interview Scheduled",
    explanation: "Your interview has been scheduled. Please check the details and confirm.",
    nextAction: "Please confirm your interview availability.",
    milestoneIndex: 2
  },
  "Interview Completed": {
    label: "Interview Completed",
    explanation: "Thank you for attending the interview. Your application is now under review.",
    nextAction: "No action needed. The team is evaluating your interview results.",
    milestoneIndex: 2
  },
  "Final Review": {
    label: "Final Review",
    explanation: "Your application is in the final review stage.",
    nextAction: "No action needed. We are conducting a final evaluation of your profile.",
    milestoneIndex: 3
  },
  "Verification Requested": {
    label: "Verification Requested",
    explanation: "Additional verification details are required. Please upload the requested documents.",
    nextAction: "Upload the requested documents.",
    milestoneIndex: 3
  },
  "Offer Released": {
    label: "Offer Released",
    explanation: "Your offer is ready for review.",
    nextAction: "Review and respond to your offer.",
    milestoneIndex: 4
  },
  "Offer Accepted": {
    label: "Offer Accepted",
    explanation: "Your offer has been accepted successfully.",
    nextAction: "No action needed. Offer accepted.",
    milestoneIndex: 4
  },
  "Pre-Joining Started": {
    label: "Pre-Joining Started",
    explanation: "Your pre-joining process has started. Please complete the required steps.",
    nextAction: "Complete your pre-joining checklist.",
    milestoneIndex: 4
  },
  "Joined": {
    label: "Joined",
    explanation: "Your joining process is complete.",
    nextAction: "Welcome to the team!",
    milestoneIndex: 4
  },
  "Not Selected": {
    label: "Not Selected",
    explanation: "Thank you for your interest. We are unable to move forward with your application at this time.",
    nextAction: "No action needed.",
    milestoneIndex: 4
  },
  "On Hold": {
    label: "On Hold",
    explanation: "Your application is currently on hold. We will update you when there is progress.",
    nextAction: "No action needed. We will keep you updated.",
    milestoneIndex: 3
  },
  "Withdrawn": {
    label: "Withdrawn",
    explanation: "Your application has been withdrawn.",
    nextAction: "No action needed.",
    milestoneIndex: 4
  }
};

export function mapInternalStageToCandidateStatus(stage: string): string {
  switch (stage) {
    case 'Applied':
    case 'Application Submitted':
    case 'Resume Review Pending':
      return 'Application Submitted';
      
    case 'Resume Review':
    case 'Screening':
    case 'AI Validation Pending':
    case 'HR Screening':
    case 'Resume Under Review':
    case 'Resume Review Completed':
    case 'Approved':
      return 'Resume Under Review';
      
    case 'Assessment Pending':
    case 'Assessment Assigned':
      return 'Assessment Assigned';
      
    case 'Assessment Submitted':
    case 'Assessment Completed':
      return 'Assessment Submitted';
      
    case 'Interview Pending':
    case 'Interview Scheduled':
    case 'Ready for Interview':
      return 'Interview Scheduled';
      
    case 'Interview Completed':
    case 'Interview Feedback Pending':
      return 'Interview Completed';
      
    case 'Background Verification Pending':
    case 'Verification Documents Requested':
      return 'Verification Requested';
      
    case 'Background Verification Submitted':
    case 'Verification Submitted':
      return 'Verification Submitted';
      
    case 'Final Review':
    case 'Shortlisted':
    case 'Ready for Offer Generation':
    case 'HR Review Pending':
      return 'Final Review';
      
    case 'Offer Released':
    case 'Compensation Approval Pending':
    case 'Compensation Approved':
    case 'Offer Pending':
      return 'Offer Released';
      
    case 'Accepted':
    case 'Offer Accepted':
      return 'Offer Accepted';
      
    case 'Pre-Joining Pending':
    case 'Pre-Joining Started':
      return 'Pre-Joining Started';
      
    case 'Joined':
      return 'Joined';
      
    case 'Rejected':
    case 'Verification Failed':
      return 'Not Selected';
      
    case 'On Hold':
    case 'On hold':
    case 'Talent Pool':
      return 'On Hold';
      
    case 'Withdrawn':
    case 'Did Not Join':
    case 'Offer Declined / HR Review Required':
      return 'Withdrawn';
      
    default:
      return 'Resume Under Review';
  }
}

export function syncCandidateStatus(app: ApplicationContext, stage: string, actorName: string = 'Admin') {
  const candStatus = mapInternalStageToCandidateStatus(stage);
  const now = new Date().toISOString();
  const config = CANDIDATE_STATUS_MAPPING[candStatus] || {
    label: candStatus,
    explanation: 'Your application is being evaluated.',
    nextAction: 'Await further updates.',
    milestoneIndex: 1
  };
  
  app.candidateStatus = candStatus;
  app.candidateStatusMessage = config.explanation;
  app.candidateNextAction = config.nextAction;
  app.lastStatusUpdatedAt = now;
  app.lastStatusUpdatedBy = actorName;
  
  if (!app.statusHistory) {
    app.statusHistory = [];
  }
  
  const lastHistory = app.statusHistory[app.statusHistory.length - 1];
  if (!lastHistory || lastHistory.status !== candStatus) {
    app.statusHistory.push({
      status: candStatus,
      message: config.explanation,
      updatedAt: now,
      updatedBy: actorName,
      visibleToCandidate: true
    });
  }
}

export function triggerAuditLogForStageUpdate(id: string, stage: string, userId: string, jobId: string, actorName: string = 'Admin') {
  const candStatus = mapInternalStageToCandidateStatus(stage);
  
  // Base update log
  api.createAuditLog({
    actorId: 'admin_user',
    actorName: actorName,
    actorRole: 'Admin',
    action: `Candidate status updated to: ${candStatus}`,
    recordType: 'application',
    recordId: id,
    applicationId: id,
    candidateId: userId,
    jobId: jobId
  });

  // Action-specific logs
  if (stage === 'Assessment Assigned') {
    api.createAuditLog({
      actorId: 'admin_user', actorName: actorName, actorRole: 'Admin',
      action: 'Candidate moved to assessment',
      recordType: 'application', recordId: id, applicationId: id, candidateId: userId, jobId: jobId
    });
    api.createAuditLog({
      actorId: 'admin_user', actorName: actorName, actorRole: 'Admin',
      action: 'Assessment assigned',
      recordType: 'application', recordId: id, applicationId: id, candidateId: userId, jobId: jobId
    });
  } else if (stage === 'Interview Scheduled' || stage === 'Ready for Interview') {
    api.createAuditLog({
      actorId: 'admin_user', actorName: actorName, actorRole: 'Admin',
      action: 'Interview scheduled',
      recordType: 'application', recordId: id, applicationId: id, candidateId: userId, jobId: jobId
    });
  } else if (stage === 'Shortlisted' || stage === 'HR Review Pending') {
    api.createAuditLog({
      actorId: 'admin_user', actorName: actorName, actorRole: 'Admin',
      action: 'Candidate moved to final review',
      recordType: 'application', recordId: id, applicationId: id, candidateId: userId, jobId: jobId
    });
  } else if (stage === 'Background Verification Pending' || stage === 'Verification Documents Requested') {
    api.createAuditLog({
      actorId: 'admin_user', actorName: actorName, actorRole: 'Admin',
      action: 'Verification requested',
      recordType: 'application', recordId: id, applicationId: id, candidateId: userId, jobId: jobId
    });
  } else if (stage === 'Offer Released') {
    api.createAuditLog({
      actorId: 'admin_user', actorName: actorName, actorRole: 'Admin',
      action: 'Offer released',
      recordType: 'application', recordId: id, applicationId: id, candidateId: userId, jobId: jobId
    });
  } else if (stage === 'Rejected') {
    api.createAuditLog({
      actorId: 'admin_user', actorName: actorName, actorRole: 'Admin',
      action: 'Candidate rejected',
      recordType: 'application', recordId: id, applicationId: id, candidateId: userId, jobId: jobId
    });
  } else if (stage === 'On Hold' || stage === 'On hold' || stage === 'Talent Pool') {
    api.createAuditLog({
      actorId: 'admin_user', actorName: actorName, actorRole: 'Admin',
      action: 'Candidate put on hold',
      recordType: 'application', recordId: id, applicationId: id, candidateId: userId, jobId: jobId
    });
  }
}


