export interface EducationHistory {
  id: string;
  collegeName: string;
  degree: string;
  graduationYear: string;
  certifications: string;
  achievements: string;
}

export interface CandidateApplicationData {
  // Step 1: Basic Info
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  portfolio: string;
  github: string;
  
  // Step 2: Resume
  resumeUrl: string;
  resumeFileName: string;
  isAiParsed: boolean;
  
  // Step 3: Professional
  currentRole: string;
  yearsOfExperience: string;
  skills: string[];
  preferredRole: string;
  expectedSalary: string;
  noticePeriod: string;
  
  // Step 4: Education
  education: EducationHistory[];
  
  // Step 5: Automated Pre-Screen
  aiResponses: Record<string, string>;
}

export const initialApplicationData: CandidateApplicationData = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  portfolio: "",
  github: "",
  resumeUrl: "",
  resumeFileName: "",
  isAiParsed: false,
  currentRole: "",
  yearsOfExperience: "",
  skills: [],
  preferredRole: "",
  expectedSalary: "",
  noticePeriod: "",
  education: [],
  aiResponses: {}
};
