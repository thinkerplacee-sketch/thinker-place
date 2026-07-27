// src/constants/index.ts

export const Roles = {
  ADMIN: "admin",
  CANDIDATE: "candidate",
} as const;

export type RoleType = (typeof Roles)[keyof typeof Roles];

export const JobStatus = {
  DRAFT: "Draft",
  PUBLISHED: "Published",
  CLOSED: "Closed",
  ARCHIVED: "Archived",
} as const;

export type JobStatusType = (typeof JobStatus)[keyof typeof JobStatus];

export const ApplicationStatus = {
  APPLIED: "Applied",
  SCREENING: "Screening",
  ASSESSMENT: "Assessment",
  INTERVIEW: "Interview",
  OFFER: "Offer",
  HIRED: "Hired",
  REJECTED: "Rejected",
} as const;

export type ApplicationStatusType = (typeof ApplicationStatus)[keyof typeof ApplicationStatus];

export const InterviewStatus = {
  SCHEDULED: "Scheduled",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  RESCHEDULED: "Rescheduled",
} as const;

export type InterviewStatusType = (typeof InterviewStatus)[keyof typeof InterviewStatus];

export const AssessmentStatus = {
  STARTED: "started",
  SUBMITTED: "submitted",
  EVALUATED: "evaluated",
} as const;

export type AssessmentStatusType = (typeof AssessmentStatus)[keyof typeof AssessmentStatus];

export const OfferStatus = {
  DRAFT: "Draft",
  SENT: "Sent",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  EXPIRED: "Expired",
  WITHDRAWN: "Withdrawn",
} as const;

export type OfferStatusType = (typeof OfferStatus)[keyof typeof OfferStatus];

export const ValidationMessages = {
  REQUIRED: "This field is required.",
  INVALID_EMAIL: "Please enter a valid email address.",
  PASSWORD_SHORT: "Password must be at least 6 characters.",
  FUTURE_DATE: "Date must be in the future.",
} as const;
