// src/utils/resumeExtractor.ts

export interface ExtractedResumeDetails {
  name: string;
  email: string;
  phone: string;
  city: string;
  locationPref: string;
  linkedinUrl: string;
  portfolio: string;
  education: string;
  degree: string;
  university: string;
  gradYear: string;
  experienceLevel: string;
  currentCompany: string;
  currentRole: string;
  skills: string;
}

const COMMON_SKILLS = [
  "react",
  "node",
  "typescript",
  "javascript",
  "postgresql",
  "sql",
  "git",
  "rest api",
  "graphql",
  "figma",
  "agile",
  "scrum",
  "product management",
  "aws",
  "docker",
  "kubernetes",
  "python",
  "devops",
  "ci/cd",
  "html",
  "css",
  "next.js",
  "vue",
  "angular",
  "java",
  "c++",
  "c#",
  "ruby",
  "go",
  "rust",
];

import { createServerFn } from "@tanstack/react-start";

const fetchWithRetryServer = createServerFn({ method: "POST" })
  .validator(
    (data: { apiKey: string; prompt: string; systemMsg: string; retries?: number }) => data,
  )
  .handler(async ({ data }) => {
    const { apiKey, prompt, systemMsg, retries = 3 } = data;
    const url = "https://integrate.api.nvidia.com/v1/chat/completions";

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 90000);

        const res = await fetch(url, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "nvidia/nemotron-3-ultra-550b-a55b",
            messages: [
              { role: "system", content: systemMsg },
              { role: "user", content: prompt },
            ],
            temperature: 0.1,
            max_tokens: 3000,
          }),
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        if (res.ok) {
          const resData = await res.json();
          const content = resData.choices[0]?.message?.content;
          if (content && content.trim()) return content;
        } else {
          console.warn(
            `[AI Parser Server Attempt ${attempt}/${retries}] NVIDIA API status ${res.status}`,
          );
        }
      } catch (e: any) {
        console.warn(
          `[AI Parser Server Attempt ${attempt}/${retries}] NVIDIA API error:`,
          e.message,
        );
      }
    }
    return null;
  });

async function fetchWithRetry(
  apiKey: string,
  prompt: string,
  systemMsg: string,
  retries = 3,
): Promise<string | null> {
  return fetchWithRetryServer({ data: { apiKey, prompt, systemMsg, retries } });
}

const SYSTEM_PROMPT = `You are an enterprise-grade Resume Parsing AI used inside a professional Applicant Tracking System (ATS).

Your task is to extract ONLY the information required to auto-fill the job application form.

STRICT RULES

- Return ONLY valid JSON.
- Never return markdown.
- Never explain your answer.
- Never hallucinate or guess.
- If information is missing, return null.
- Preserve original spelling.
- Remove duplicate skills.
- Normalize whitespace.
- Ignore headers, footers, icons, page numbers, logos and decorative elements.
- Parse resumes from any country.
- Parse PDF, DOCX or text resumes.
- If multiple phone numbers exist, choose the primary one.
- If multiple emails exist, choose the professional one.
- If current employment exists, use that company and role.
- If employment has ended, use the most recent company.
- If graduation year is a range, return the completion year.
- If total experience is not explicitly written, calculate it from employment history.
- Never invent company names, skills, dates or qualifications.

Return ONLY this JSON schema.

{
  "personalDetails": {
    "fullName": null,
    "email": null,
    "phoneNumber": null,
    "currentCity": null,
    "preferredLocation": null,
    "linkedinUrl": null,
    "portfolioUrl": null
  },

  "education": {
    "highestQualification": null,
    "degree": null,
    "university": null,
    "graduationYear": null
  },

  "experience": {
    "totalExperience": null,
    "currentCompany": null,
    "currentRole": null
  },

  "skills": {
    "keySkills": []
  }
}

FIELD EXTRACTION RULES

fullName
→ Candidate's complete name.

email
→ Primary email.

phoneNumber
→ Primary phone number including country code.

currentCity
→ Current place of residence.

preferredLocation
→ Preferred work location only if explicitly mentioned.

linkedinUrl
→ LinkedIn profile URL.

portfolioUrl
→ Personal website, GitHub Pages, portfolio, Behance, Dribbble or similar.

highestQualification
Choose only one:
High School
Diploma
Bachelor's Degree
Master's Degree
PhD
MBA
Other

degree
Examples:
Bachelor of Computer Applications
Bachelor of Technology
Master of Science
MBA

university
University or College name.

graduationYear
Completion year only.

totalExperience
Return ONLY one of:
Fresher
0-1 years
1-3 years
3-5 years
5-7 years
7-10 years
10+ years

If not explicitly written, calculate from work history.

currentCompany
Most recent or current employer.

currentRole
Current designation.

keySkills
Return an array of technical and professional skills only.

FINAL RULE

Return ONLY JSON.
No markdown.
No explanation.
No comments.`;

export async function extractResumeDetails(text: string): Promise<ExtractedResumeDetails> {
  const nvidiaKey =
    import.meta.env.VITE_NVIDIA_API_KEY ||
    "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";

  try {
    const userPrompt = `Parse the following resume text and extract candidate information strictly according to the system prompt and JSON schema.

RESUME TEXT:
${text.substring(0, 15000)}`;

    const rawAiOutput = await fetchWithRetry(nvidiaKey, userPrompt, SYSTEM_PROMPT, 3);
    if (rawAiOutput) {
      const details = parseCleanJson(rawAiOutput, text);
      if (details) return details;
    }
  } catch (e) {
    console.error("[AI ATS Parser] NVIDIA Nemotron error:", e);
  }

  // Fallback to Heuristics if NVIDIA API encounters network issues
  return extractResumeDetailsHeuristic(text);
}

function normalizeExperienceLevel(rawExp: string): string {
  if (!rawExp) return "1-3 years";
  const lower = rawExp.toLowerCase();

  if (lower.includes("fresher")) return "0-1 years";
  if (lower.includes("10+")) return "8+ years";
  if (lower.includes("7-10") || lower.includes("5-7") || lower.includes("5+")) return "5-8 years";
  if (lower.includes("3-5")) return "3-5 years";
  if (lower.includes("1-3")) return "1-3 years";
  if (lower.includes("0-1")) return "0-1 years";

  const numMatch = lower.match(/(\d+)\+?\s*(?:years?|yrs?)/i) || lower.match(/(\d+)/);
  if (numMatch) {
    const years = parseInt(numMatch[1], 10);
    if (years >= 8) return "8+ years";
    if (years >= 5) return "5-8 years";
    if (years >= 3) return "3-5 years";
    if (years >= 1) return "1-3 years";
    return "0-1 years";
  }

  return "1-3 years";
}

function cleanDegreeName(rawDegree: string): string {
  if (!rawDegree) return "";
  return rawDegree
    .replace(/\d{1,2}\/\d{4}\s*-\s*\d{1,2}\/\d{4}/g, "")
    .replace(/\d{4}\s*-\s*\d{4}/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function parseCleanJson(rawText: string, originalRawResume?: string): ExtractedResumeDetails {
  try {
    let cleaned = rawText
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      cleaned = cleaned.substring(firstBrace, lastBrace + 1);
    }

    const parsed = JSON.parse(cleaned);

    // Support both the new enterprise schema and flat schemas safely
    const personal = parsed.personalDetails || parsed;
    const edu = parsed.education || parsed;
    const exp = parsed.experience || parsed;
    const skl = parsed.skills || parsed;

    const getValFromObj = (obj: any, ...keys: string[]): string => {
      if (!obj) return "";
      for (const k of keys) {
        if (
          obj[k] !== undefined &&
          obj[k] !== null &&
          String(obj[k]).trim() !== "" &&
          String(obj[k]).trim() !== "null"
        ) {
          if (Array.isArray(obj[k])) return obj[k].join(", ");
          return String(obj[k]).trim();
        }
      }
      return "";
    };

    const degreeStr = cleanDegreeName(getValFromObj(edu, "degree", "degreeName", "major"));
    const eduLevel = getValFromObj(edu, "highestQualification", "education", "qualification");

    const rawExperience = getValFromObj(
      exp,
      "totalExperience",
      "experienceLevel",
      "experience_level",
    );

    let skillsString = "";
    if (Array.isArray(skl.keySkills)) {
      skillsString = skl.keySkills.filter(Boolean).join(", ");
    } else if (Array.isArray(parsed.skills)) {
      skillsString = parsed.skills.filter(Boolean).join(", ");
    } else {
      skillsString = getValFromObj(skl, "keySkills", "skills", "key_skills");
    }

    const details: ExtractedResumeDetails = {
      name: getValFromObj(personal, "fullName", "name", "full_name"),
      email: getValFromObj(personal, "email", "emailAddress"),
      phone: getValFromObj(personal, "phoneNumber", "phone", "mobile"),
      city: getValFromObj(personal, "currentCity", "city", "location"),
      locationPref: getValFromObj(personal, "preferredLocation", "locationPref"),
      linkedinUrl: getValFromObj(personal, "linkedinUrl", "linkedin"),
      portfolio: getValFromObj(personal, "portfolioUrl", "portfolio", "website"),
      education: eduLevel,
      degree: degreeStr,
      university: getValFromObj(edu, "university", "universityName", "institution"),
      gradYear: getValFromObj(edu, "graduationYear", "gradYear", "passing_year"),
      experienceLevel: normalizeExperienceLevel(rawExperience),
      currentCompany: getValFromObj(exp, "currentCompany", "company", "current_company"),
      currentRole: getValFromObj(exp, "currentRole", "role", "current_role"),
      skills: skillsString,
    };

    // Regex Safety Fusion
    const textToSearch = originalRawResume || rawText;
    if (!details.email) {
      const emailMatch = textToSearch.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i);
      if (emailMatch) details.email = emailMatch[1];
    }
    if (!details.phone) {
      const phoneMatch = textToSearch.match(
        /(?:(?:\+?\d{1,3}[\s.-]?)?\(?\d{2,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{3,4})/i,
      );
      if (phoneMatch) details.phone = phoneMatch[0];
    }
    if (!details.name || details.name.length < 2) {
      const lines = textToSearch
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      for (const line of lines.slice(0, 5)) {
        const clean = line
          .replace(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g, "")
          .replace(/[0-9•|\-()]+/g, "")
          .trim();
        if (
          clean.length > 2 &&
          clean.length < 40 &&
          !clean.toLowerCase().includes("resume") &&
          !clean.toLowerCase().includes("summary")
        ) {
          details.name = clean;
          break;
        }
      }
    }

    return details;
  } catch (e) {
    console.error("Failed to parse JSON from AI response:", rawText, e);
    throw new Error("AI returned malformed JSON");
  }
}

export function extractResumeDetailsHeuristic(text: string): ExtractedResumeDetails {
  const normalizedText = text.replace(/\r\n/g, "\n");
  const lines = normalizedText
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const lowerText = text.toLowerCase();

  const details: ExtractedResumeDetails = {
    name: "",
    email: "",
    phone: "",
    city: "",
    locationPref: "",
    linkedinUrl: "",
    portfolio: "",
    education: "",
    degree: "",
    university: "",
    gradYear: "",
    experienceLevel: "",
    currentCompany: "",
    currentRole: "",
    skills: "",
  };

  // 1. Email Extraction
  const emailRegex = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i;
  const emailMatch = text.match(emailRegex);
  if (emailMatch) {
    details.email = emailMatch[1];
  }

  // 2. Phone Extraction
  const phoneRegex = /(?:(?:\+?\d{1,3}[\s.-]?)?\(?\d{2,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{3,4})/i;
  const phoneMatch = text.match(phoneRegex);
  if (phoneMatch) {
    details.phone = phoneMatch[0];
  }

  // 3. Name Extraction (Strong Heuristic)
  const invalidNameKeywords = [
    "resume",
    "cv",
    "curriculum",
    "vitae",
    "profile",
    "summary",
    "experience",
    "education",
    "skills",
    "contact",
    "email",
    "phone",
    "address",
    "portfolio",
    "github",
    "linkedin",
  ];

  for (let i = 0; i < Math.min(lines.length, 20); i++) {
    // Strip emails, phones, URLs from the line
    const cleanLine = lines[i]
      .replace(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g, "")
      .replace(/(?:(?:\+?\d{1,3}[\s.-]?)?\(?\d{2,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{3,4})/g, "")
      .replace(/https?:\/\/\S+/g, "")
      .trim();

    if (!cleanLine) continue;

    const words = cleanLine.split(/\s+/);
    const lLower = cleanLine.toLowerCase();

    if (
      words.length >= 2 &&
      words.length <= 4 &&
      !cleanLine.match(/\d/) &&
      !cleanLine.match(/[@#%^&*()_+=|<>?/{}[\]~]/) &&
      !invalidNameKeywords.some((kw) => lLower.includes(kw))
    ) {
      details.name = cleanLine;
      break;
    }
  }

  // 4. Role & Company Extraction
  const roleKeywords = [
    "engineer",
    "developer",
    "manager",
    "lead",
    "architect",
    "designer",
    "analyst",
    "consultant",
    "intern",
    "specialist",
    "administrator",
    "director",
    "executive",
    "associate",
  ];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lLower = line.toLowerCase();

    if (!details.currentRole && roleKeywords.some((kw) => lLower.includes(kw))) {
      if (line.length < 80) {
        if (lLower.includes(" at ")) {
          const parts = line.split(/ at /i);
          details.currentRole = parts[0].trim();
          if (!details.currentCompany && parts[1]) {
            details.currentCompany = parts[1].trim();
          }
        } else if (line.includes(" - ")) {
          const parts = line.split(" - ");
          details.currentRole = parts[0].trim();
          if (!details.currentCompany && parts[1]) {
            details.currentCompany = parts[1].trim();
          }
        } else {
          details.currentRole = line.trim();
        }
      }
    }

    if (
      !details.currentCompany &&
      (lLower.includes("inc") ||
        lLower.includes("ltd") ||
        lLower.includes("corp") ||
        lLower.includes("technologies") ||
        lLower.includes("solutions") ||
        lLower.includes("systems") ||
        lLower.includes("labs") ||
        lLower.includes("services"))
    ) {
      if (line.length < 60 && !lLower.includes("university") && !lLower.includes("college")) {
        details.currentCompany = line.trim();
      }
    }
  }

  // 5. Skills Extraction
  const matchedSkills: string[] = [];
  const escapeRegExp = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  COMMON_SKILLS.forEach((skill) => {
    const escapedSkill = escapeRegExp(skill);
    const regex = new RegExp(`(^|\\W)${escapedSkill}($|\\W)`, "i");
    if (regex.test(lowerText)) {
      matchedSkills.push(skill);
    }
  });
  details.skills = matchedSkills
    .slice(0, 12)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(", ");

  // 6. Experience Extraction
  let years = 0;
  const expMatches = Array.from(lowerText.matchAll(/(\d+)\+?\s*(?:yrs|years?)\s*exp/gi));
  const expMatches2 = Array.from(lowerText.matchAll(/(\d+)\+?\s*years? of/gi));

  const allExpMatches = [...expMatches, ...expMatches2];
  if (allExpMatches.length > 0) {
    const yearNumbers = allExpMatches.map((m) => parseInt(m[1], 10)).filter((y) => y < 40);
    if (yearNumbers.length > 0) {
      years = Math.max(...yearNumbers);
    }
  }

  if (years > 0) {
    if (years >= 8) details.experienceLevel = "Senior (8+ years)";
    else if (years >= 4) details.experienceLevel = "Mid-Level (4-7 years)";
    else if (years >= 1) details.experienceLevel = "Junior (1-3 years)";
  } else {
    if (lowerText.includes("senior") || lowerText.includes("lead"))
      details.experienceLevel = "Senior (8+ years)";
    else if (lowerText.includes("mid-level") || lowerText.includes("intermediate"))
      details.experienceLevel = "Mid-Level (4-7 years)";
    else details.experienceLevel = "Entry Level / Unknown";
  }

  // 7. Education / Degree Extraction
  const eduKeywords = ["university", "college", "institute", "school", "academy"];
  const degreeKeywords = [
    "bachelor",
    "master",
    "phd",
    "b.s",
    "b.a",
    "b.tech",
    "m.s",
    "m.tech",
    "mba",
    "b.sc",
    "m.sc",
    "degree",
    "diploma",
  ];

  for (const line of lines) {
    const l = line.toLowerCase();

    if (!details.education && eduKeywords.some((kw) => l.includes(kw))) {
      if (line.split(" ").length > 1 && line.length < 100) {
        details.education = line.trim();
        details.university = line.trim();
      }
    }

    if (!details.degree && degreeKeywords.some((kw) => l.includes(kw))) {
      if (line.length < 80) {
        details.degree = line.trim();
      }
    }
  }

  // 8. City/Location Extraction
  const cityKeywords = [
    "mumbai",
    "pune",
    "bangalore",
    "bengaluru",
    "hyderabad",
    "chennai",
    "delhi",
    "noida",
    "gurgaon",
    "kolkata",
    "ahmedabad",
    "london",
    "new york",
    "san francisco",
    "seattle",
    "austin",
    "toronto",
  ];

  for (const line of lines.slice(0, 25)) {
    const l = line.toLowerCase();
    const foundCity = cityKeywords.find((city) => l.includes(city));
    if (foundCity) {
      details.city = foundCity.charAt(0).toUpperCase() + foundCity.slice(1);
      break;
    }
  }

  if (!details.degree) details.degree = "Degree / Diploma";
  if (!details.education) details.education = "Education Institution";

  return details;
}
