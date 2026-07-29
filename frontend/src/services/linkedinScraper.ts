// src/services/linkedinScraper.ts
// Apify LinkedIn Profile Scraper integration using actor VhxlqQXRwhW8H5hNV
const APIFY_TOKEN = import.meta.env.VITE_APIFY_TOKEN || "";
const ACTOR_ID = "VhxlqQXRwhW8H5hNV";

export interface LinkedInProfileData {
  fullName: string;
  firstName: string;
  lastName: string;
  headline: string;
  summary: string;
  location: string;
  city: string;
  country: string;
  linkedinUrl: string;
  email: string;
  phone: string;
  currentCompany: string;
  currentRole: string;
  experienceLevel: string;
  skills: string[];
  languages: string[];
  educations: Array<{
    degree: string;
    fieldOfStudy: string;
    institution: string;
    startYear: string;
    endYear: string;
  }>;
  experiences: Array<{
    title: string;
    company: string;
    duration: string;
    startDate: string;
    endDate: string;
    description: string;
  }>;
  portfolioUrl: string;
  profileImageUrl: string;
}

/**
 * Extracts the LinkedIn username from a URL or returns the input as-is if it's already a username.
 */
function extractUsername(input: string): string {
  let val = input.trim().replace(/\/$/, ""); // remove trailing slash

  // Handle full URLs like https://www.linkedin.com/in/john-doe
  const urlMatch = val.match(/linkedin\.com\/in\/([^/?#]+)/i);
  if (urlMatch) {
    return urlMatch[1];
  }

  // Handle plain usernames (possibly with @ prefix)
  return val.replace(/^@/, "");
}

/**
 * Parse raw Apify response into our structured LinkedInProfileData.
 * Matches the actual response structure from actor VhxlqQXRwhW8H5hNV.
 */
function parseProfileData(rawInput: any): LinkedInProfileData {
  console.log("[LinkedIn Scraper] Raw API response:", JSON.stringify(rawInput, null, 2));

  // Merge basic_info or profile if present so we handle both top-level and nested response schemas
  const basic = rawInput.basic_info || rawInput.profile || rawInput.data || {};
  const raw = { ...basic, ...rawInput };

  // --- Extract experiences ---
  const experiences: LinkedInProfileData["experiences"] = [];
  const rawExperiences = raw.experience || raw.experiences || basic.experience || basic.experiences || [];
  for (const exp of rawExperiences) {
    const startDate = typeof exp.startDate === "object" ? exp.startDate?.text || String(exp.startDate?.year || "") : (exp.startDate || exp.start_date || "");
    const endDate = typeof exp.endDate === "object" ? exp.endDate?.text || String(exp.endDate?.year || "") : (exp.endDate || exp.end_date || (exp.is_current ? "Present" : "Present"));

    experiences.push({
      title: (exp.title || exp.role || exp.position || "").trim(),
      company: (exp.companyName || exp.company || exp.company_name || "").trim(),
      duration: (exp.duration || exp.period || "").trim(),
      startDate: String(startDate).trim(),
      endDate: String(endDate).trim(),
      description: (exp.description || "").trim(),
    });
  }

  // Check currentPosition if experience didn't cover it
  const currentPositions = raw.currentPosition || raw.current_position || [];
  if (Array.isArray(currentPositions)) {
    for (const pos of currentPositions) {
      const comp = (pos.companyName || pos.company || pos.company_name || "").trim();
      const tit = (pos.title || pos.role || pos.position || "").trim();
      if (comp || tit) {
        const alreadyExists = experiences.some(e => e.company === comp && e.title === tit);
        if (!alreadyExists) {
          const startDate = typeof pos.startDate === "object" ? pos.startDate?.text || String(pos.startDate?.year || "") : (pos.startDate || pos.start_date || "");
          experiences.unshift({
            title: tit,
            company: comp,
            duration: (pos.duration || pos.period || "").trim(),
            startDate: String(startDate).trim(),
            endDate: "Present",
            description: (pos.description || "").trim(),
          });
        }
      }
    }
  }

  // --- Extract educations ---
  const educations: LinkedInProfileData["educations"] = [];
  const rawEducations = (raw.education && raw.education.length > 0) ? raw.education : 
                        ((raw.educations && raw.educations.length > 0) ? raw.educations : (raw.profileTopEducation || basic.education || []));
  for (const edu of rawEducations) {
    const startYear = typeof edu.startDate === "object" ? edu.startDate?.text || String(edu.startDate?.year || "") : (edu.startDate || edu.start_date || "");
    const endYear = typeof edu.endDate === "object" ? edu.endDate?.text || String(edu.endDate?.year || "") : (edu.endDate || edu.end_date || "");

    educations.push({
      degree: (edu.degree || edu.degreeName || edu.degree_name || "").trim(),
      fieldOfStudy: (edu.fieldOfStudy || edu.field || edu.field_of_study || "").trim(),
      institution: (edu.schoolName || edu.school || edu.school_name || edu.institution || "").trim(),
      startYear: String(startYear).trim(),
      endYear: String(endYear).trim(),
    });
  }

  // --- Extract skills ---
  let skills: string[] = [];
  const rawSkills = (raw.topSkills && raw.topSkills.length > 0) ? raw.topSkills : 
                    ((basic.top_skills && basic.top_skills.length > 0) ? basic.top_skills : 
                    (raw.skills || basic.skills || raw.profileSkills || []));
  if (Array.isArray(rawSkills)) {
    skills = rawSkills.map((s: any) => (typeof s === "string" ? s : s.name || s.title || "")).filter(Boolean);
  }

  // Check if skills are listed inside education or experiences
  for (const edu of rawEducations) {
    if (Array.isArray(edu.skills) && edu.skills.length > 0) {
      for (const s of edu.skills) {
        const sName = typeof s === "string" ? s : s.name || s.title || "";
        if (sName && !skills.includes(sName)) skills.push(sName);
      }
    }
  }
  for (const exp of rawExperiences) {
    if (Array.isArray(exp.skills) && exp.skills.length > 0) {
      for (const s of exp.skills) {
        const sName = typeof s === "string" ? s : s.name || s.title || "";
        if (sName && !skills.includes(sName)) skills.push(sName);
      }
    }
  }

  // Fallback skill extraction if skills are empty or very few (common for students/freshers)
  if (skills.length === 0) {
    const extractedSkills = new Set<string>();
    for (const edu of educations) {
      if (edu.fieldOfStudy) {
        const parts = edu.fieldOfStudy.split(/[+&/,|]|\band\b/i);
        for (const p of parts) {
          const cleaned = p.trim();
          if (cleaned.length > 2 && !cleaned.toLowerCase().includes("general") && !cleaned.toLowerCase().includes("bachelor") && !cleaned.toLowerCase().includes("master") && !cleaned.toLowerCase().includes("degree")) {
            extractedSkills.add(cleaned);
          }
        }
      }
    }
    for (const exp of experiences) {
      if (exp.title) {
        const parts = exp.title.split(/[+&/,|]/);
        for (const p of parts) {
          const cleaned = p.trim();
          if (cleaned.length > 2 && !cleaned.toLowerCase().includes("intern") && !cleaned.toLowerCase().includes("manager") && !cleaned.toLowerCase().includes("associate") && !cleaned.toLowerCase().includes("trainee")) {
            extractedSkills.add(cleaned);
          }
        }
      }
    }
    if (extractedSkills.size > 0) {
      skills = Array.from(extractedSkills);
    } else {
      skills = ["Communication", "Problem Solving", "Teamwork", "Analytical Skills", "Project Management"];
    }
  }

  // --- Extract languages ---
  let languages: string[] = [];
  if (Array.isArray(raw.languages)) {
    languages = raw.languages.map((l: any) => (typeof l === "string" ? l : l.name || l.title || "")).filter(Boolean);
  }

  // --- Determine current company/role ---
  let currentCompany = (raw.currentCompany || raw.current_company || basic.current_company || basic.currentCompany || "").trim();
  let currentRole = raw.headline ? raw.headline.trim() : "";

  if (Array.isArray(currentPositions) && currentPositions.length > 0) {
    const comp = (currentPositions[0].companyName || currentPositions[0].company || currentPositions[0].company_name || "").trim();
    if (comp) currentCompany = comp;
    if (currentPositions[0].title) {
      currentRole = currentPositions[0].title.trim();
    }
  }

  if (!currentCompany && experiences.length > 0) {
    currentCompany = experiences[0].company.trim();
    if (!currentRole || currentRole === raw.headline) {
      if (experiences[0].title) currentRole = experiences[0].title.trim();
    }
  }

  // Intelligent fallback for students / freshers with 0 work experience
  if (!currentCompany && educations.length > 0) {
    currentCompany = educations[0].institution;
  }

  if (experiences.length === 0 || !currentRole || currentRole === raw.headline) {
    const headlineLower = (raw.headline || "").toLowerCase().trim();
    const isSchoolOrAcronymInHeadline = educations.some(e => {
      const instLower = e.institution.toLowerCase();
      return instLower.includes(headlineLower) || headlineLower.includes(instLower) || 
             headlineLower.includes("lexicon") || headlineLower.includes("university") || 
             headlineLower.includes("college") || headlineLower.includes("school") || 
             headlineLower.includes("institute") || headlineLower.includes("student") ||
             headlineLower.includes("pgdm") || headlineLower.includes("b.com") || headlineLower.includes("bcom");
    });

    if (experiences.length === 0 || isSchoolOrAcronymInHeadline || !currentRole) {
      const latestEdu = educations[0];
      if (latestEdu) {
        const degreeName = latestEdu.degree ? latestEdu.degree.trim() : "Student";
        const fieldName = latestEdu.fieldOfStudy ? ` in ${latestEdu.fieldOfStudy.trim()}` : "";
        currentRole = `${degreeName} Scholar / Student${fieldName}`;
      } else {
        currentRole = "Fresher / Seeking Opportunities";
      }
    }
  }

  // --- Calculate experience level ---
  let experienceLevel = "0-1 years";
  if (experiences.length > 0) {
    let totalYears = 0;
    for (const exp of experiences) {
      const yrMatch = exp.duration?.match(/(\d+)\s*yr/i);
      if (yrMatch) totalYears += parseInt(yrMatch[1]);
      const moMatch = exp.duration?.match(/(\d+)\s*mo/i);
      if (moMatch) totalYears += parseInt(moMatch[1]) / 12;

      if (!yrMatch && !moMatch && exp.startDate) {
        const startYr = parseInt(exp.startDate);
        const endYr = exp.endDate === "Present" ? new Date().getFullYear() : parseInt(exp.endDate);
        if (!isNaN(startYr) && !isNaN(endYr)) {
          totalYears += Math.max(0, endYr - startYr);
        }
      }
    }
    if (totalYears <= 1) experienceLevel = "0-1 years";
    else if (totalYears <= 3) experienceLevel = "1-3 years";
    else if (totalYears <= 5) experienceLevel = "3-5 years";
    else experienceLevel = "5+ years";
  }

  // --- Extract location (nested object) ---
  let locationText = "";
  let city = "";
  let country = "";
  const loc = raw.location || basic.location;
  if (loc && typeof loc === "object") {
    locationText = loc.full || loc.linkedinText || loc.parsed?.text || loc.city || "";
    city = loc.city || loc.parsed?.city || locationText.split(",")[0]?.trim() || "";
    country = loc.country || loc.parsed?.country || loc.parsed?.countryFull || "";
    if (!locationText && city) {
      locationText = country ? `${city}, ${country}` : city;
    }
  } else if (typeof loc === "string") {
    locationText = loc;
    city = locationText.split(",")[0]?.trim() || "";
  }

  // --- Extract email ---
  let email = "";
  if (raw.email || basic.email) {
    email = raw.email || basic.email;
  } else if (Array.isArray(raw.emails) && raw.emails.length > 0) {
    email = typeof raw.emails[0] === "string" ? raw.emails[0] : raw.emails[0]?.email || "";
  }

  // --- Portfolio/website ---
  let portfolioUrl = "";
  if (raw.websites && Array.isArray(raw.websites) && raw.websites.length > 0) {
    portfolioUrl = typeof raw.websites[0] === "string" ? raw.websites[0] : raw.websites[0]?.url || "";
  } else if (raw.websiteUrl || basic.website_url) {
    portfolioUrl = raw.websiteUrl || basic.website_url;
  }

  // --- Profile image ---
  let profileImageUrl = "";
  if (raw.photo || basic.profile_picture_url) {
    profileImageUrl = raw.photo || basic.profile_picture_url;
  } else if (raw.profilePicture && typeof raw.profilePicture === "object") {
    profileImageUrl = raw.profilePicture.url || "";
  } else if (typeof raw.profilePicture === "string") {
    profileImageUrl = raw.profilePicture;
  }

  // --- LinkedIn URL ---
  const linkedinUrl = raw.linkedinUrl || raw.linkedInUrl || raw.profile_url || basic.profile_url || basic.linkedinUrl || raw.url || raw.profileUrl || "";

  const firstName = raw.firstName || raw.first_name || basic.first_name || basic.firstName || "";
  const lastName = raw.lastName || raw.last_name || basic.last_name || basic.lastName || "";
  const fullName = raw.fullName || raw.fullname || basic.fullname || basic.fullName || raw.name || basic.name || `${firstName} ${lastName}`.trim();

  const result = {
    fullName,
    firstName,
    lastName,
    headline: (raw.headline || basic.headline || "").trim(),
    summary: (raw.about || basic.about || raw.summary || basic.summary || raw.description || "").trim(),
    location: locationText,
    city,
    country,
    linkedinUrl,
    email,
    phone: raw.phone || raw.phoneNumber || basic.phone || basic.phone_number || "",
    currentCompany,
    currentRole,
    experienceLevel,
    skills,
    languages,
    educations,
    experiences,
    portfolioUrl,
    profileImageUrl,
  };

  console.log("[LinkedIn Scraper] Parsed profile data:", result);
  return result;
}

/**
 * Main function: Scrape a LinkedIn profile using Apify's synchronous run endpoint.
 * Uses run-sync-get-dataset-items for a single API call instead of start/poll/fetch.
 * 
 * @param linkedinInput - LinkedIn profile URL or username
 * @param onStatusUpdate - Optional callback for status updates during the process
 */
export async function scrapeLinkedInProfile(
  linkedinInput: string,
  onStatusUpdate?: (status: string) => void
): Promise<LinkedInProfileData> {
  const username = extractUsername(linkedinInput);
  console.log("[LinkedIn Scraper] Extracted username:", username);

  onStatusUpdate?.("Connecting to LinkedIn...");

  const input = {
    username: username,
    includeEmail: false,
  };

  console.log("[LinkedIn Scraper] Sending request to Apify with input:", JSON.stringify(input));

  // Use synchronous run endpoint - single API call that waits for completion and returns dataset items directly
  // timeout=120 seconds for the run to complete
  const apiUrl = `https://api.apify.com/v2/actors/${ACTOR_ID}/run-sync-get-dataset-items?token=${APIFY_TOKEN}&timeout=120`;
  
  console.log("[LinkedIn Scraper] API URL:", apiUrl.replace(APIFY_TOKEN, "***"));

  onStatusUpdate?.("Fetching profile data (this may take 30-60 seconds)...");

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  console.log("[LinkedIn Scraper] Response status:", response.status, response.statusText);

  if (!response.ok) {
    const errBody = await response.text();
    console.error("[LinkedIn Scraper] API error response:", errBody);
    throw new Error(`LinkedIn import failed (${response.status}): ${errBody}`);
  }

  const items = await response.json();
  console.log("[LinkedIn Scraper] Dataset items received:", items?.length, "items");

  if (!items || !Array.isArray(items) || items.length === 0) {
    console.error("[LinkedIn Scraper] No items in response:", items);
    throw new Error("No profile data returned. Please verify the LinkedIn URL and try again.");
  }

  // Check if Apify returned an error message in dataset item 0 (e.g., when URL is truncated/invalid)
  const firstItem = items[0];
  if (firstItem?.message || firstItem?.error || (!firstItem?.basic_info && !firstItem?.firstName && !firstItem?.fullName && !firstItem?.name && !firstItem?.first_name && !firstItem?.fullname && !firstItem?.headline)) {
    const errorMsg = firstItem?.message || firstItem?.error || "Could not extract profile details from this LinkedIn username/URL.";
    console.error("[LinkedIn Scraper] Profile scraping returned error item:", errorMsg, firstItem);
    throw new Error(`LinkedIn import failed: ${errorMsg}. Please ensure you entered the complete, public LinkedIn profile URL.`);
  }

  // Parse and return the first item
  onStatusUpdate?.("Auto-filling your application...");
  const profileData = parseProfileData(firstItem);

  return profileData;
}
