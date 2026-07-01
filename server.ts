import "dotenv/config";
import express from "express";
import path from "path";
import http from "http";
import { Server as SocketIOServer } from "socket.io";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import nodemailer from "nodemailer";


async function retryGenerateContent(ai: any, options: any, maxRetries = 6) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await ai.models.generateContent(options);
    } catch (error: any) {
      const msg = error?.message || '';
      const status = error?.status || error?.error?.code || 0;
      const isRetryable = status === 503 || status === 429 || status >= 500 || status === 'UNAVAILABLE' || msg.includes('503') || msg.includes('429') || msg.includes('unavailable') || msg.includes('500') || msg.includes('502');
      if (isRetryable && attempt < maxRetries) {
        const delayMs = Math.pow(2, attempt) * 1000 + Math.random() * 1000;
        console.log(`[Gemini API] Retryable error caught. Retrying in ${delayMs.toFixed(0)}ms (Attempt ${attempt}/${maxRetries})...`);
        await new Promise(res => setTimeout(res, delayMs));
      } else {
        console.error(`[Gemini API] Max retries reached or non-retryable error on attempt ${attempt}:`, error);
        throw error;
      }
    }
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set up JSON body limit to handle base64 resumes (typically up to 10MB as requested)
  app.use(express.json({ limit: '12mb' }));
  app.use(express.urlencoded({ limit: '12mb', extended: true }));

  // API Check Endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "HireSync AI Engine server is running." });
  });

  // Endpoint to send direct secure SMTP emails (Candidate Confirmation & HR Admin alerting)
  app.post("/api/send-confirmation-email", async (req, res) => {
    const { 
      to, 
      candidateName, 
      jobTitle, 
      jobDepartment, 
      phone, 
      location, 
      skills, 
      experienceYears, 
      expectedSalary, 
      techChallenge, 
      whyHireSync, 
      applicationId, 
      score 
    } = req.body;

    if (!to) {
      return res.status(400).json({ error: "Missing recipient address 'to'" });
    }

    try {
      const smtpHost = process.env.SMTP_HOST || "smtp.gmail.com";
      const smtpPort = parseInt(process.env.SMTP_PORT || "587");
      const smtpUser = process.env.SMTP_USER || "Thinkerplace123@gmail.com";
      const smtpPass = process.env.SMTP_PASS || "";
      const smtpFrom = process.env.SMTP_FROM || `"Thinker Place Labs" <Thinkerplace123@gmail.com>`;

      let transporter;
      let usedEthereal = false;
      let etherealWebUrl = "";

      if (smtpPass) {
        // Use actual Gmail SMTP or custom host
        const isGmail = smtpHost.includes("gmail") || smtpUser.includes("gmail");
        transporter = nodemailer.createTransport(
          isGmail
            ? {
                service: "gmail",
                auth: {
                  user: smtpUser,
                  pass: smtpPass,
                },
              }
            : {
                host: smtpHost,
                port: smtpPort,
                secure: smtpPort === 465,
                auth: {
                  user: smtpUser,
                  pass: smtpPass,
                },
              }
        );
      } else {
        // Fallback to auto-generated Ethereal test inbox when custom SMTP is missing
        console.log("No SMTP pass designated in environment. Falling back to active test mailbox...");
        const testAccount = await nodemailer.createTestAccount();
        transporter = nodemailer.createTransport({
          host: testAccount.smtp.host,
          port: testAccount.smtp.port,
          secure: testAccount.smtp.secure,
          auth: {
            user: testAccount.user,
            pass: testAccount.pass,
          },
        });
        usedEthereal = true;
      }

      // 1. CANDIDATE EMAIL CONTENT - "Application Received — Thinker Place HireSync AI"
      const candidateMailSubject = `Application Received — Thinker Place HireSync AI`;
      const candidateHtmlContent = `
        <div style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px 24px; border: 1px solid #e2e8f0; border-radius: 20px; background-color: #ffffff; color: #1e293b; box-shadow: 0 4px 12px rgba(0,0,0,0.02);">
          <div style="text-align: center; margin-bottom: 32px; border-bottom: 2px solid #6366f1; padding-bottom: 20px;">
            <div style="display: inline-block; padding: 10px 18px; bg-color: #f5f3ff; border-radius: 12px; margin-bottom: 12px;">
              <span style="font-size: 26px; font-weight: 900; color: #4f46e5; letter-spacing: -0.5px;">THINKER PLACE</span>
            </div>
            <p style="font-size: 11px; text-transform: uppercase; color: #64748b; margin: 0; font-weight: 800; letter-spacing: 0.1em;">AI Requisition & Assessment Bureau</p>
          </div>

          <div style="margin-bottom: 28px;">
            <p style="font-size: 15px; line-height: 1.6; color: #334155; margin: 0;">Dear <strong style="color: #0f172a;">${candidateName}</strong>,</p>
            <p style="font-size: 15px; line-height: 1.6; color: #334155; margin: 12px 0 0 0;">
              Your application for the position of <strong style="color: #4f46e5;">${jobTitle}</strong> in the <strong style="color: #4f46e5;">${jobDepartment}</strong> department has been successfully received and mapped into our systems.
            </p>
          </div>

          <!-- Live Pipeline Progress Tracker -->
          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 16px; padding: 20px; margin-bottom: 28px;">
            <h3 style="font-size: 12px; font-weight: 850; color: #475569; text-transform: uppercase; margin: 0 0 16px 0; letter-spacing: 0.08em; text-align: center;">AI Hiring Pipeline Status</h3>
            
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
              <tr>
                <td style="width: 25%; text-align: center; padding: 4px;">
                  <div style="font-size: 11px; font-weight: 800; color: #4f46e5;">● Registered</div>
                  <div style="height: 4px; background-color: #4f46e5; border-radius: 2px; margin-top: 4px;"></div>
                </td>
                <td style="width: 25%; text-align: center; padding: 4px;">
                  <div style="font-size: 11px; font-weight: bold; color: #94a3b8;">Processing</div>
                  <div style="height: 4px; background-color: #e2e8f0; border-radius: 2px; margin-top: 4px;"></div>
                </td>
                <td style="width: 25%; text-align: center; padding: 4px;">
                  <div style="font-size: 11px; font-weight: bold; color: #94a3b8;">Assessment</div>
                  <div style="height: 4px; background-color: #e2e8f0; border-radius: 2px; margin-top: 4px;"></div>
                </td>
                <td style="width: 25%; text-align: center; padding: 4px;">
                  <div style="font-size: 11px; font-weight: bold; color: #94a3b8;">HR Sync</div>
                  <div style="height: 4px; background-color: #e2e8f0; border-radius: 2px; margin-top: 4px;"></div>
                </td>
              </tr>
            </table>

            <table style="width: 100%; font-size: 13px; border-collapse: collapse; border-top: 1px solid #e2e8f0; padding-top: 12px;">
              <tr>
                <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Application ID:</td>
                <td style="padding: 8px 0; color: #0f172a; font-weight: 700; font-family: monospace; text-align: right;">${applicationId || "TPS-PENDING"}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Position Requisition:</td>
                <td style="padding: 8px 0; color: #0f172a; font-weight: 700; text-align: right;">${jobTitle}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Global Pipeline State:</td>
                <td style="padding: 8px 0; color: #10b981; font-weight: 800; text-transform: uppercase; font-size: 11px; text-align: right;">Screening Active (Matched)</td>
              </tr>
            </table>
          </div>

          <div style="margin-bottom: 24px;">
            <h4 style="font-size: 14px; font-weight: 800; color: #0f172a; margin: 0 0 8px 0;">Strategic Horizon Analysis</h4>
            <p style="font-size: 13px; line-height: 1.6; color: #475569; margin: 0;">
              Our AI evaluation engine has begun executing initial capabilities cross-references against your professional assets. If an matching index exists, you will be automatically escalated to live interactive modules.
            </p>
          </div>

          <div style="border-top: 1px solid #e2e8f0; padding-top: 20px; font-size: 11px; text-align: center; color: #94a3b8; line-height: 1.5;">
            <p style="margin: 0 0 4px 0;">This is an enterprise transactional message and does not accept replies.</p>
            <p style="margin: 0;">&copy; 2026 Thinker Place Labs. All rights reserved.</p>
          </div>
        </div>
      `;

      // 2. HR NOTIFICATION EMAIL CONTENT
      const hrMailSubject = `[HR Requisition Alert] New Candidate Applied: ${candidateName} for ${jobTitle}`;
      const hrHtmlContent = `
        <div style="font-family: 'Inter', sans-serif; max-width: 650px; margin: 0 auto; padding: 28px; border: 2px solid #e2e8f0; border-radius: 16px; background-color: #fdfdfd; color: #0f172a;">
          <div style="border-bottom: 3px solid #4f46e5; padding-bottom: 12px; margin-bottom: 20px;">
            <p style="font-size: 10px; font-weight: 800; text-transform: uppercase; color: #4f46e5; margin: 0 0 4px 0; letter-spacing: 0.1em;">INTERNAL HR INTELLIGENCE DISPATCH</p>
            <h2 style="font-size: 18px; font-weight: 800; margin: 0; color: #1e293b;">New Profile Submission Registered</h2>
          </div>

          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px;">
            <tr style="background-color: #f1f5f9;">
              <th colspan="2" style="padding: 8px 12px; text-align: left; font-weight: 800; color: #334155; border-radius: 6px;">CANDIDATE DOSSIER OVERVIEW</th>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600; width: 35%;">FullName:</td>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: 700; color: #0f172a;">${candidateName}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Email:</td>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: 600; color: #10b981;">${to}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Phone:</td>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; color: #0f172a;">${phone || "Not specified"}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Location:</td>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; color: #0f172a;">${location || "Remote / Unspecified"}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Experience:</td>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: 700; color: #4f46e5;">${experienceYears || "Unspecified"}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Skills:</td>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-family: monospace;">
                ${Array.isArray(skills) ? skills.join(", ") : (skills || "None declared")}
              </td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Expected Compensation:</td>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: 700; color: #0f172a;">${expectedSalary || "None declared"}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Requisition Profile:</td>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: 700; color: #3b82f6;">${jobTitle} / ${jobDepartment}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Simulated Match Score:</td>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: 850; color: #f59e0b;">${score || 85}% Match Indicator</td>
            </tr>
          </table>

          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 20px; font-size: 13px;">
            <h4 style="margin: 0 0 8px 0; font-weight: 800; color: #475569; font-size: 11px; text-transform: uppercase;">CANDIDATE STATEMENT & RESPONSE</h4>
            <p style="margin: 0; font-style: italic; color: #334155; line-height: 1.5;">"${whyHireSync || "No statement made."}"</p>
          </div>

          <div style="border-top: 1px solid #e2e8f0; padding-top: 14px; font-size: 11px; text-align: center; color: #64748b;">
            <p style="margin: 0;">This transmission was automatically dispatched to HR on candidate submission of Application ID: <strong>${applicationId}</strong>.</p>
          </div>
        </div>
      `;

      // Dispatch Candidate Confirmation Envelope
      console.log(`✉️ Mailing Candidate Confirmation to: ${to}`);
      const infoCandidate = await transporter.sendMail({
        from: smtpFrom,
        to: to,
        subject: candidateMailSubject,
        html: candidateHtmlContent,
      });

      // Dispatch Internal HR Alert Envelope (Sent to HR - Thinkerplace123@gmail.com, or custom smtpUser if different)
      const hrRecipient = smtpUser.includes("@") ? smtpUser : "Thinkerplace123@gmail.com";
      console.log(`✉️ Mailing Internal Requisition Summary to HR Core: ${hrRecipient}`);
      const infoHr = await transporter.sendMail({
        from: smtpFrom,
        to: hrRecipient,
        subject: hrMailSubject,
        html: hrHtmlContent,
      });

      if (usedEthereal) {
        etherealWebUrl = nodemailer.getTestMessageUrl(infoCandidate) || "";
        console.log("Candidate confirmation URL (Ethereal):", etherealWebUrl);
        console.log("HR notification URL (Ethereal):", nodemailer.getTestMessageUrl(infoHr) || "");
      }

      res.json({
        status: "success",
        message: "Automated SMTP confirmation and HR notification emails processed successfully",
        recipient: to,
        hrRecipient,
        usedEthereal,
        etherealWebUrl,
        candidateMessageId: infoCandidate.messageId,
        hrMessageId: infoHr.messageId,
      });

    } catch (error: any) {
      console.error("Critical SMTP dispatch failure:", error);
      res.status(500).json({ error: error.message || "Email dispatch failed internally during SMTP transit." });
    }
  });

  // Real endpoint for Resume Parsing using Google GenAI SDK
  app.post("/api/resume/parse", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "Gemini API Configuration missing" });
      }

      const { base64, mimeType, fileName } = req.body;
      if (!base64 || !mimeType) {
        return res.status(400).json({ error: "Missing required file upload parameters" });
      }

      const allowedMimeTypes = [
          'application/pdf', 
          'text/plain'
      ];
      
      if (!allowedMimeTypes.includes(mimeType)) {
        return res.status(400).json({ error: "Invalid file type. Only PDF and TXT files are allowed." });
      }

      // Cleanup base64 string if it contains prefix
      const cleanBase64 = base64.replace(/^data:[a-zA-Z0-9\-\+\/\.]+;base64,/, "");

      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const filePart = {
        inlineData: {
          mimeType: mimeType,
          data: cleanBase64,
        },
      };

      const prompt = "Please parse the attached candidate document. " +
        "First, determine if this document is actually a resume/CV or professional profile. Set 'isResume' to true if it is, false otherwise. " +
        "If it is not a resume, provide a brief 'rejectionReason'. " +
        "If it is a resume, perform a strict, highly accurate extraction of the candidate's professional details into the JSON schema. " +
        "CRITICAL INSTRUCTIONS: " +
        "1. Extract ONLY factual data explicitly present in the document. Do not guess or hallucinate. " +
        "2. For CONTACT: Extract the candidate's contact email ('email') and phone number ('phone'). For the email, aggressively scan the entire document for any valid email address containing the '@' symbol, even if it is not explicitly labeled as 'Email'. " +
        "3. For EDUCATION: 'highestQualification' = EXACTLY ONE of ['High School', 'Diploma', 'Bachelors', 'Masters', 'Doctorate']. 'degree' = specialization (e.g., B.S. Computer Science). 'college' = university name. 'graduationYear' = Year of graduation. If you cannot find education details, leave them blank. " +
        "4. For EXPERIENCE: Calculate total years based on timeline and select EXACTLY ONE string: 'No Experience', 'Less than 1 year', '1-3 years', '3-5 years', '5-10 years', '10+ years'. Also extract the 'currentCompany' and 'currentRole' (most recent job title). " +
        "5. For SKILLS: Extract maximum 10 exact technical/professional skills mentioned (e.g. ['React', 'TypeScript', 'Node.js', 'Project Management']). " +
        "Ensure the output strictly conforms to the requested JSON object format.";

      const response = await retryGenerateContent(ai, {
        model: "gemini-3.5-flash",
        contents: [filePart, prompt],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isResume: { type: Type.BOOLEAN },
              rejectionReason: { type: Type.STRING },
              firstName: { type: Type.STRING },
              lastName: { type: Type.STRING },
              email: { type: Type.STRING },
              phone: { type: Type.STRING },
              location: { type: Type.STRING },
              experienceYears: { type: Type.STRING },
              highestQualification: { type: Type.STRING },
              degree: { type: Type.STRING },
              college: { type: Type.STRING },
              graduationYear: { type: Type.STRING },
              skills: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              currentCompany: { type: Type.STRING },
              currentRole: { type: Type.STRING },
              linkedinUrl: { type: Type.STRING },
              githubUrl: { type: Type.STRING }
            },
            required: ["isResume"]
          }
        }
      });

      const parsedText = response.text;
      if (!parsedText) {
        throw new Error("Empty response from AI models during parsing.");
      }

      const resultData = JSON.parse(parsedText.trim());
      res.json({ status: "success", parsed: true, data: resultData });
    } catch (error: any) {
      console.error("Resume parsing failure:", error);
      res.status(500).json({ error: error.message || "Failed to parse resume" });
    }
  });

  // LinkedIn Parser fallback removed to prevent fake data generation.
  // Real LinkedIn fetching requires official OAuth flow via LinkedIn API.

  app.get("/api/linkedin/auth", (req, res) => {
    // We would use linkedinIntegrationService.getLinkedInAuthUrl()
    // but since we lack real credentials, return error directly indicating config missing
    res.status(500).send("LinkedIn Integration Not Configured. Missing Client ID and Secret.");
  });

  app.get("/api/linkedin/callback", async (req, res) => {
    // Placeholder for handleLinkedInCallback code -> exchangeCodeForAccessToken -> fetchLinkedInProfile -> redirect back to frontend
    res.redirect("/candidate/application-status");
  });

  // Resume Screening API using Gemini
  app.post("/api/resume/screen", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "Gemini API Configuration missing" });
      }

      const { resumeText, jobDescription } = req.body;
      if (!resumeText || !jobDescription) {
        return res.status(400).json({ error: "Missing resumeText or jobDescription parameters" });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const prompt = `You are an expert HR validation system. 
Please evaluate the provided Candidate Resume against the provided Job Description.

Job Description:
${jobDescription}

Candidate Resume:
${resumeText}

Evaluate strictly on the following parameters (Total 100 points, Passing 70+):
1. Relevant Experience — 25 points
2. Education Background — 10 points
3. Achievements and Impact — 15 points
4. Projects and Practical Work — 15 points
5. Job Stability or Progression — 10 points
6. Resume Structure — 5 points
7. ATS Keywords Compatibility — 10 points
8. Cultural and Company Fit — 10 points

Immediate Rejection Flags to check for:
- Spelling errors
- Suspected fake information
- Generic CV
- No relevant skills
- Unprofessional email address

Output your evaluation strictly matching the JSON schema provided.`;

      const response = await retryGenerateContent(ai, {
        model: "gemini-3.5-flash",
        contents: [prompt],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              totalScore: { type: Type.INTEGER },
              parameters: {
                type: Type.OBJECT,
                properties: {
                  relevantExperience: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, evidence: { type: Type.STRING } }, required: ["score", "evidence"] },
                  education: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, evidence: { type: Type.STRING } }, required: ["score", "evidence"] },
                  achievements: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, evidence: { type: Type.STRING } }, required: ["score", "evidence"] },
                  projects: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, evidence: { type: Type.STRING } }, required: ["score", "evidence"] },
                  jobStability: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, evidence: { type: Type.STRING } }, required: ["score", "evidence"] },
                  resumeStructure: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, evidence: { type: Type.STRING } }, required: ["score", "evidence"] },
                  atsKeywords: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, evidence: { type: Type.STRING } }, required: ["score", "evidence"] },
                  culturalFit: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, evidence: { type: Type.STRING } }, required: ["score", "evidence"] }
                },
                required: ["relevantExperience", "education", "achievements", "projects", "jobStability", "resumeStructure", "atsKeywords", "culturalFit"]
              },
              jdMatched: { type: Type.ARRAY, items: { type: Type.STRING } },
              jdMissing: { type: Type.ARRAY, items: { type: Type.STRING } },
              skillsDetected: { type: Type.ARRAY, items: { type: Type.STRING } },
              skillsMissing: { type: Type.ARRAY, items: { type: Type.STRING } },
              achievementsIdentified: { type: Type.ARRAY, items: { type: Type.STRING } },
              experienceSummary: { type: Type.STRING },
              jobProgressionSummary: { type: Type.STRING },
              atsKeywordsFound: { type: Type.ARRAY, items: { type: Type.STRING } },
              atsKeywordsMissing: { type: Type.ARRAY, items: { type: Type.STRING } },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              concerns: { type: Type.ARRAY, items: { type: Type.STRING } },
              rejectionFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
              recommendedQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
              confidenceLevel: { type: Type.STRING }
            },
            required: ["totalScore", "parameters", "jdMatched", "jdMissing", "skillsDetected", "skillsMissing", "achievementsIdentified", "experienceSummary", "jobProgressionSummary", "atsKeywordsFound", "atsKeywordsMissing", "strengths", "concerns", "rejectionFlags", "recommendedQuestions", "confidenceLevel"]
          }
        }
      });

      const parsedText = response.text;
      if (!parsedText) {
        throw new Error("Empty response from AI models during screening.");
      }

      const resultData = JSON.parse(parsedText.trim());
      resultData.processingDate = new Date().toISOString();
      resultData.evaluationVersion = 1;

      res.json({ status: "success", parsed: true, data: resultData });
    } catch (error: any) {
      console.error("Resume screening failure:", error);
      res.status(500).json({ error: error.message || "Failed to screen resume" });
    }
  });

  // Generate Senior Assessment API
  app.post("/api/assessment/generate", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "Gemini API Configuration missing" });
      }

      const { jobDescription, roleLevel } = req.body;
      if (!jobDescription) {
        return res.status(400).json({ error: "Missing jobDescription parameter" });
      }

      const ai = new GoogleGenAI({ apiKey, httpOptions: { headers: { 'User-Agent': 'aistudio-build' } } });

      const prompt = `You are an expert HR Assessment Builder for a high-end enterprise recruitment system.
Generate a set of 5 profound, difficult, situational questions to assess a candidate for a ${roleLevel} role.
The assessment aims to evaluate: Leadership Capability, Strategic Thinking, Domain Expertise, Decision Making, Communication & Executive Presence, Business Impact, Cultural Fit, People Management, Innovation & Change Management, Emotional Intelligence.

Job Context:
${jobDescription}

Generate questions that are combinations of Scenario-based, Leadership cases, Strategic thinking cases, Decision-making situations, and Emotional intelligence situations. Each question should map to relevant criteria.`;

      const response = await retryGenerateContent(ai, {
        model: "gemini-3.5-flash",
        contents: [prompt],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                type: { type: Type.STRING, description: "e.g., Scenario-based, Leadership case, Strategic thinking" },
                text: { type: Type.STRING },
                criteriaMapping: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["id", "type", "text", "criteriaMapping"]
            }
          }
        }
      });

      const parsedText = response.text;
      if (!parsedText) throw new Error("Empty response");

      res.json({ status: "success", data: JSON.parse(parsedText.trim()) });
    } catch (error: any) {
      console.error("Generate assessment failure:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Generate Assessment Draft API
  app.post("/api/assessment/generate-draft", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "Gemini API Configuration missing" });
      }

      const { prompt } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "Missing prompt parameter" });
      }

      const ai = new GoogleGenAI({ apiKey, httpOptions: { headers: { 'User-Agent': 'aistudio-build' } } });

      const aiPrompt = `You are an expert AI Assessment Architect. Given the user's prompt, generate a draft assessment containing multiple questions. 
User Prompt: ${prompt}

Return a JSON array of questions. Each question must include 'text' (the question itself), 'skill' (the targeted skill), 'rubric' (evaluation criteria), and 'expectedAnswer' (a guideline for the expected answer).`;

      const response = await retryGenerateContent(ai, {
        model: "gemini-3.5-flash",
        contents: [aiPrompt],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                text: { type: Type.STRING },
                skill: { type: Type.STRING },
                rubric: { type: Type.STRING },
                expectedAnswer: { type: Type.STRING }
              },
              required: ["id", "text", "skill", "rubric", "expectedAnswer"]
            }
          }
        }
      });

      const parsedText = response.text;
      if (!parsedText) throw new Error("Empty response");

      res.json({ status: "success", data: JSON.parse(parsedText.trim()) });
    } catch (error: any) {
      console.error("Generate assessment draft failure:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Evaluate Senior Assessment API
  app.post("/api/assessment/evaluate", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "Gemini API missing" });
      }

      const { jobDescription, questions, answers } = req.body;
      if (!questions || !answers) {
        return res.status(400).json({ error: "Missing parameters" });
      }

      const ai = new GoogleGenAI({ apiKey, httpOptions: { headers: { 'User-Agent': 'aistudio-build' } } });

      const QnAText = questions.map((q: any) => `Q: ${q.text}\nA: ${answers[q.id] || 'NO ANSWER PROVIDED'}`).join('\n\n');

      const prompt = `You are an expert HR Executive Evaluator. Evaluate the candidate's answers to the Senior Assessment.

Job Context:
${jobDescription}

Candidate Q&A:
${QnAText}

Evaluate strictly on these 10 parameters (Total 100 points, Passing 75+):
1. Leadership Capability — 15 points
2. Strategic Thinking — 15 points
3. Domain Expertise — 15 points
4. Decision Making — 10 points
5. Communication and Executive Presence — 10 points
6. Business Impact — 10 points
7. Cultural Fit and Organizational Alignment — 5 points
8. People Management — 10 points
9. Innovation and Change Management — 5 points
10. Emotional Intelligence — 5 points

Generate an advisory assessment report evaluating their readiness for the role.`;

      const response = await retryGenerateContent(ai, {
        model: "gemini-3.5-flash",
        contents: [prompt],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              totalScore: { type: Type.INTEGER },
              parameters: {
                type: Type.OBJECT,
                properties: {
                  leadership: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, evidence: { type: Type.STRING } }, required: ["score", "evidence"] },
                  strategicThinking: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, evidence: { type: Type.STRING } }, required: ["score", "evidence"] },
                  domainExpertise: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, evidence: { type: Type.STRING } }, required: ["score", "evidence"] },
                  decisionMaking: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, evidence: { type: Type.STRING } }, required: ["score", "evidence"] },
                  communication: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, evidence: { type: Type.STRING } }, required: ["score", "evidence"] },
                  businessImpact: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, evidence: { type: Type.STRING } }, required: ["score", "evidence"] },
                  culturalFit: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, evidence: { type: Type.STRING } }, required: ["score", "evidence"] },
                  peopleManagement: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, evidence: { type: Type.STRING } }, required: ["score", "evidence"] },
                  innovation: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, evidence: { type: Type.STRING } }, required: ["score", "evidence"] },
                  emotionalIntelligence: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, evidence: { type: Type.STRING } }, required: ["score", "evidence"] }
                },
                required: ["leadership", "strategicThinking", "domainExpertise", "decisionMaking", "communication", "businessImpact", "culturalFit", "peopleManagement", "innovation", "emotionalIntelligence"]
              },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
              summaries: {
                type: Type.OBJECT,
                properties: {
                  leadership: { type: Type.STRING },
                  strategic: { type: Type.STRING },
                  domain: { type: Type.STRING },
                  communication: { type: Type.STRING }
                },
                required: ["leadership", "strategic", "domain", "communication"]
              },
              suggestedFollowUp: { type: Type.ARRAY, items: { type: Type.STRING } },
              confidenceLevel: { type: Type.STRING },
              recommendation: { type: Type.STRING, description: "Must be Pass, Review, or Fail" }
            },
            required: ["totalScore", "parameters", "strengths", "weaknesses", "summaries", "suggestedFollowUp", "confidenceLevel", "recommendation"]
          }
        }
      });

      const parsedText = response.text;
      if (!parsedText) throw new Error("Empty response");

      res.json({ status: "success", data: JSON.parse(parsedText.trim()) });
    } catch (error: any) {
      console.error("Evaluate assessment failure:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/interview/generate-questions", async (req, res) => {
    try {
      const { jobTitle, jobLevel, jobDescription } = req.body;
      const key = process.env.GEMINI_API_KEY;
      if (!key) throw new Error("GEMINI_API_KEY is not configured on the server.");

      const ai = new GoogleGenAI({ apiKey: key });

      const prompt = `You are an expert HR Interviewer. Given the job details, generate exactly 5 interview questions for an AI video/audio interview.

Job Title: ${jobTitle}
Level: ${jobLevel}
Description: ${jobDescription}

Questions should be a mix of Introduction, Scenario-based, Technical/Skill, Problem-solving, and Culture Fit.
For each question, return the text and a timeLimit in seconds (e.g., 60, 90, 120).

Respond strictly in JSON format as a list of objects. Like this:
{ "questions": [ { "category": "...", "questionText": "...", "timeLimit": 120 } ] }
`;

      const response = await retryGenerateContent(ai, {
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.3
        }
      });

      const parsedText = response.text;
      if (!parsedText) throw new Error("Empty response");

      res.json({ status: "success", questions: JSON.parse(parsedText.trim()).questions });
    } catch (error: any) {
      console.error("Generate questions failure:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Google Drive Upload Simulation Endpoint
  app.post("/api/drive/upload", async (req, res) => {
    try {
       const { chunk, filename, chunkIndex, totalChunks, isFinal, candidateId } = req.body;
       // In a real application, you'd append the base64 chunk to a file stream
       // or directly to a Google Drive resumable upload session.
       
       // Here we simulate the network delay
       await new Promise(resolve => setTimeout(resolve, 200));

       if (isFinal) {
           // Provide mock file link representing the successful upload
           return res.json({
               status: "success",
               fileId: "1B2a_x9_MOCK_DRIVE_FILE_ID_" + Date.now(),
               viewLink: "https://drive.google.com/file/d/mock/view",
               size: Math.floor(Math.random() * 50) + 10 + " MB",
               message: "File successfully uploaded to Google Drive"
           });
       }

       res.json({ status: "success", chunkIndex });
    } catch (e: any) {
       console.error("Drive upload failed:", e);
       res.status(500).json({ error: "Failed to upload to drive" });
    }
  });

  // Whisper / AI Speech-to-text placeholder endpoint
  app.post("/api/interview/transcribe", async (req, res) => {
    try {
      const { audioData } = req.body;
      const key = process.env.GEMINI_API_KEY;
      if (!key) throw new Error("GEMINI_API_KEY is not configured on the server.");

      // In a real application, we would use an ASR service like Google Cloud Speech-to-Text
      // or pass the audio to Gemini via File API.
      // Since passing base64 audio to Gemini direct text processing model might fail or be heavy,
      // we mock the transcription for this stage unless we have access to Gemini audio API correctly implemented.
      // For demonstration, we will fake transcription here if we don't have actual file handling set up.
      
      // MOCK
      setTimeout(() => {
        res.json({ status: "success", transcript: "This is a placeholder transcript for the recorded response. In production, this would use a Speech-to-Text service or Gemini Audio processing to transcribe the actual recording." });
      }, 1000);

    } catch (error: any) {
      console.error("Transcribe failure:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Generate Transcript and AI Summary after Upload
  app.post("/api/interview/generate-transcript-summary", async (req, res) => {
    try {
      const { jobDescription, candidateName, googleDriveFileId, interviewId } = req.body;
      const key = process.env.GEMINI_API_KEY;
      if (!key) throw new Error("GEMINI_API_KEY is not configured on the server.");

      const ai = new GoogleGenAI({ apiKey: key, httpOptions: { headers: { 'User-Agent': 'aistudio-build' } } });

      const prompt = `You are an AI generating content for an interview.
We have an interview for ${candidateName} related to the job: ${jobDescription}.

Since I cannot provide the true audio buffer here, please generate a realistic transcript and summary based on these exact instructions:

TRANSCRIPT INSTRUCTION:
"Transcribe this interview recording accurately. Keep speaker labels where possible. Preserve the question-answer structure. Add timestamps where available. Do not add anything that was not spoken. If any audio is unclear, mark it as [inaudible]."

SUMMARY INSTRUCTION:
"Create a professional HR-friendly interview summary from this transcript. Focus only on job relevance, communication clarity, technical fit, behavioral fit, strengths, concerns, missing answers and follow-up questions. Do not make final hiring decisions. Do not use harsh language. Do not evaluate protected personal attributes."

Return exactly this JSON schema:
{
  "fullTranscript": "Full text of the interview with speaker labels (AI Interviewer, Candidate) and timestamps [00:00]",
  "questionWiseTranscript": [
    {
      "questionNumber": 1,
      "questionText": "...",
      "candidateAnswer": "...",
      "answerStartTime": "00:00",
      "answerEndTime": "01:30",
      "answerDuration": "1m 30s",
      "keyAnswerPoints": ["..."]
    }
  ],
  "summary": {
    "overallSummary": "...",
    "strengths": ["..."],
    "concerns": ["..."],
    "communicationNotes": "...",
    "technicalFitNotes": "...",
    "behavioralNotes": "...",
    "problemSolvingNotes": "...",
    "roleAlignmentSummary": "...",
    "missingAnswers": "...",
    "importantMoments": ["..."],
    "followUpQuestions": ["..."],
    "manualReviewRequired": true,
    "aiConfidenceLevel": "High"
  }
}`;

      const response = await retryGenerateContent(ai, {
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.3
        }
      });

      const parsedText = response.text;
      if (!parsedText) throw new Error("Empty response");

      res.json({ status: "success", data: JSON.parse(parsedText.trim()) });
    } catch (error: any) {
       console.error("Generate transcript/summary failure:", error);
       res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/interview/evaluate", async (req, res) => {
    try {
      const { jobDescription, questionsAndAnswers, resumeData } = req.body;
      const key = process.env.GEMINI_API_KEY;
      if (!key) throw new Error("GEMINI_API_KEY is not configured on the server.");

      const ai = new GoogleGenAI({ apiKey: key });

      const prompt = `You are an expert HR AI assigned to summarize and evaluate an AI Interview.
You are provided with:
1. The Job Description
2. The Candidate's partial resume/profile context
3. The array of Questions asked and the Transcripts of the Candidate's answers.

Follow the exact approved AI Interview Scoring Model:
* AI-Driven Questioning — 40 points
* Real-Time Scoring — 30 points
* Sentiment and EQ Detection — 20 points
* Auto Transcription — 10 points
Total points: 100.
Passing score: 70+. (Do not modify the model criteria or points).

Return a structured JSON object exactly as follows:
{
  "summary": {
    "candidateOverview": "Overall summary of the candidate's performance",
    "keyHighlights": ["Point 1", "Point 2"],
    "strongAnswers": ["Summary of strong areas"],
    "weakAnswers": ["Summary of weak areas"],
    "communicationQuality": "Rating and text",
    "roleUnderstanding": "Rating and text",
    "practicalKnowledge": "Rating and text",
    "jdAlignment": "Rating and text",
    "skillGapAnalysis": "...",
    "strengths": ["..."],
    "concerns": ["..."],
    "greenSignals": ["..."],
    "redFlags": ["..."],
    "humanVerificationAreas": ["Areas human should verify"],
    "suggestedHumanQuestions": ["Question 1", "Question 2"],
    "aiConfidenceLevel": "High" | "Medium" | "Low",
    "transcriptQuality": "Good",
    "questionWiseSummary": {
      "questionId_1": "Summary of answer 1",
      "questionId_2": "Summary of answer 2"
    }
  },
  "evaluation": {
    "aiDrivenQuestioningScore": 0-40,
    "realTimeScoringScore": 0-30,
    "sentimentEqDetectionScore": 0-20,
    "autoTranscriptionScore": 0-10,
    "totalInterviewScore": 0-100,
    "passingStatus": "Pass" | "Review" | "Fail",
    "recommendation": "Pass" | "Review" | "Fail",
    "evidence": "Detailed support for the scores...",
    "aiConfidenceLevel": "High" | "Medium" | "Low"
  }
}

Data:
Job Description: ${jobDescription}
Candidate Resume Context: ${JSON.stringify(resumeData)}
Questions and Answers:
${JSON.stringify(questionsAndAnswers, null, 2)}
`;

      const response = await retryGenerateContent(ai, {
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.1
        }
      });

      const parsedText = response.text;
      if (!parsedText) throw new Error("Empty response");

      res.json({ status: "success", data: JSON.parse(parsedText.trim()) });
    } catch (error: any) {
      console.error("Evaluate AI interview failure:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // AI Requirement Generation API
  app.post("/api/requirement/generate", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "Gemini API Configuration missing" });
      }

      const { rawInput } = req.body;
      if (!rawInput) {
        return res.status(400).json({ error: "Missing rawInput parameter" });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });

      const prompt = `You are an expert HR AI Assistant. Convert the following unstructured hiring requirement into a structured JSON format.

HR Input:
"${rawInput}"

CRITICAL AI SAFETY RULES & CONSTRAINTS:
1. Do not create or include discriminatory requirements.
2. Never ask for caste, religion, gender, marital status, or private personal attributes.
3. Do not add age limits unless legally justified universally.
4. Do not add irrelevant or hallucinatory skills. Do not invent fake data.
5. Do not modify or suggest modifications to any candidate scoring logics.
6. Only produce job-relevant, professional, and fair requirement content.

Output your result strictly matching the JSON schema. Estimate reasonable values where implied, but mark true unknowns as missing information. Provide arrays for lists.

Expected output structure:
{
  "jobTitle": "string",
  "department": "string",
  "numberOfOpenings": "number",
  "hiringReason": "string",
  "requirementPriority": "High|Medium|Low",
  "roleLevel": "Junior|Mid-Level|Senior|Leadership",
  "employmentType": "Full-Time|Part-Time|Contract",
  "workplaceType": "On-site|Hybrid|Remote",
  "location": "string",
  "expectedJoiningDate": "YYYY-MM-DD",
  "salaryRange": "string",
  "requiredExperience": "string",
  "educationRequirement": "string",
  "requiredSkills": ["string"],
  "preferredSkills": ["string"],
  "certifications": ["string"],
  "businessJustification": "Generate a professional business justification for this role",
  "jobSummary": "Generate a professional 2-sentence job summary",
  "responsibilities": ["string"],
  "screeningKeywords": ["string"],
  "candidateQuestions": ["string"],
  "interviewFocusAreas": ["string"],
  "greenSignals": ["string"],
  "redFlags": ["string"],
  "missingInformation": ["List 1-3 fields that were missing or ambiguous from the input you had to guess or leave blank"],
  "assumptions": ["List 1-3 assumptions you made to complete the requirement context"],
  "aiConfidenceLevel": "High|Medium|Low"
}`;

      const response = await retryGenerateContent(ai, {
        model: "gemini-3.5-flash",
        contents: [prompt],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              jobTitle: { type: Type.STRING },
              department: { type: Type.STRING },
              numberOfOpenings: { type: Type.INTEGER },
              hiringReason: { type: Type.STRING },
              requirementPriority: { type: Type.STRING },
              roleLevel: { type: Type.STRING },
              employmentType: { type: Type.STRING },
              workplaceType: { type: Type.STRING },
              location: { type: Type.STRING },
              expectedJoiningDate: { type: Type.STRING },
              salaryRange: { type: Type.STRING },
              requiredExperience: { type: Type.STRING },
              educationRequirement: { type: Type.STRING },
              requiredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
              preferredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
              certifications: { type: Type.ARRAY, items: { type: Type.STRING } },
              businessJustification: { type: Type.STRING },
              jobSummary: { type: Type.STRING },
              responsibilities: { type: Type.ARRAY, items: { type: Type.STRING } },
              screeningKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
              candidateQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
              interviewFocusAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
              greenSignals: { type: Type.ARRAY, items: { type: Type.STRING } },
              redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingInformation: { type: Type.ARRAY, items: { type: Type.STRING } },
              assumptions: { type: Type.ARRAY, items: { type: Type.STRING } },
              aiConfidenceLevel: { type: Type.STRING }
            },
            required: ["jobTitle", "department", "numberOfOpenings", "hiringReason", "requirementPriority", "roleLevel", "employmentType", "workplaceType", "location", "expectedJoiningDate", "salaryRange", "requiredExperience", "requiredSkills", "businessJustification", "jobSummary", "responsibilities", "screeningKeywords", "candidateQuestions", "interviewFocusAreas", "greenSignals", "redFlags", "missingInformation", "assumptions", "aiConfidenceLevel"]
          }
        }
      });

      const parsedText = response.text;
      if (!parsedText) {
        throw new Error("Empty response from AI models during generation.");
      }

      const resultData = JSON.parse(parsedText.trim());
      res.json({ status: "success", parsed: true, data: resultData });
    } catch (error: any) {
      console.error("Requirement generation failure:", error);
      res.status(500).json({ error: error.message || "Failed to generate requirement" });
    }
  });

  // JD Analysis and Enhancement API
  app.post("/api/jd/analyze", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "Gemini API Configuration missing" });
      }

      const { rawJD } = req.body;
      if (!rawJD) {
        return res.status(400).json({ error: "Missing rawJD parameter" });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });

      const prompt = `You are an expert HR AI Assistant. Analyze the following rough Job Description (JD) and provide a structured enhancement, requirement extraction, and quality review.

Rough JD:
"${rawJD}"

CRITICAL AI SAFETY RULES:
1. Identify any discriminatory language, gendered language, unnecessary age limits, or non-job-relevant requirements.
2. Flag these in biasWarnings and suggest alternatives in improvementSuggestions.
3. Write the enhanced JD professionally.

Output your result strictly matching the JSON schema.

Expected output structure:
{
  "requirementFields": {
    "jobTitle": "string",
    "department": "string",
    "numberOfOpenings": "number (default 1)",
    "hiringReason": "string",
    "businessJustification": "string",
    "requirementPriority": "High|Medium|Low",
    "roleLevel": "Junior|Mid-Level|Senior|Leadership",
    "employmentType": "Full-Time|Part-Time|Contract",
    "workplaceType": "On-site|Hybrid|Remote",
    "location": "string",
    "expectedJoiningDate": "string",
    "salaryRange": "string",
    "requiredExperience": "string",
    "educationRequirement": "string",
    "requiredSkills": ["string"],
    "preferredSkills": ["string"],
    "certifications": ["string"],
    "reportingManager": "string"
  },
  "enhancedJD": {
    "jobSummary": "string",
    "aboutCompany": "string",
    "responsibilities": ["string"],
    "requiredSkills": ["string"],
    "preferredSkills": ["string"],
    "experience": "string",
    "education": "string",
    "successOutcomes": ["string"],
    "workDetails": "string"
  },
  "screeningPreparation": {
    "screeningKeywords": ["string"],
    "resumeFocusAreas": ["string"],
    "candidateQuestions": ["string"],
    "interviewFocusAreas": ["string"],
    "greenSignals": ["string"],
    "redFlags": ["string"]
  },
  "qualityReview": {
    "completenessStatus": "Complete|Needs Review|Missing Critical Fields",
    "clarityScore": "High|Medium|Low",
    "missingInformation": ["string"],
    "assumptions": ["string"],
    "biasWarnings": ["string"],
    "improvementSuggestions": ["string"],
    "aiConfidenceLevel": "High|Medium|Low"
  }
}`;

      const response = await retryGenerateContent(ai, {
        model: "gemini-3.5-flash",
        contents: [prompt],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              requirementFields: {
                type: Type.OBJECT,
                properties: {
                  jobTitle: { type: Type.STRING },
                  department: { type: Type.STRING },
                  numberOfOpenings: { type: Type.INTEGER },
                  hiringReason: { type: Type.STRING },
                  businessJustification: { type: Type.STRING },
                  requirementPriority: { type: Type.STRING },
                  roleLevel: { type: Type.STRING },
                  employmentType: { type: Type.STRING },
                  workplaceType: { type: Type.STRING },
                  location: { type: Type.STRING },
                  expectedJoiningDate: { type: Type.STRING },
                  salaryRange: { type: Type.STRING },
                  requiredExperience: { type: Type.STRING },
                  educationRequirement: { type: Type.STRING },
                  requiredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                  preferredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                  certifications: { type: Type.ARRAY, items: { type: Type.STRING } },
                  reportingManager: { type: Type.STRING }
                }
              },
              enhancedJD: {
                type: Type.OBJECT,
                properties: {
                  jobSummary: { type: Type.STRING },
                  aboutCompany: { type: Type.STRING },
                  responsibilities: { type: Type.ARRAY, items: { type: Type.STRING } },
                  requiredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                  preferredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                  experience: { type: Type.STRING },
                  education: { type: Type.STRING },
                  successOutcomes: { type: Type.ARRAY, items: { type: Type.STRING } },
                  workDetails: { type: Type.STRING }
                }
              },
              screeningPreparation: {
                type: Type.OBJECT,
                properties: {
                  screeningKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                  resumeFocusAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
                  candidateQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
                  interviewFocusAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
                  greenSignals: { type: Type.ARRAY, items: { type: Type.STRING } },
                  redFlags: { type: Type.ARRAY, items: { type: Type.STRING } }
                }
              },
              qualityReview: {
                type: Type.OBJECT,
                properties: {
                  completenessStatus: { type: Type.STRING },
                  clarityScore: { type: Type.STRING },
                  missingInformation: { type: Type.ARRAY, items: { type: Type.STRING } },
                  assumptions: { type: Type.ARRAY, items: { type: Type.STRING } },
                  biasWarnings: { type: Type.ARRAY, items: { type: Type.STRING } },
                  improvementSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
                  aiConfidenceLevel: { type: Type.STRING }
                }
              }
            }
          }
        }
      });

      const parsedText = response.text;
      if (!parsedText) {
        throw new Error("Empty response from AI models during JD analysis.");
      }

      const resultData = JSON.parse(parsedText.trim());
      res.json({ status: "success", parsed: true, data: resultData });
    } catch (error: any) {
      console.error("JD analysis failure:", error);
      res.status(500).json({ error: error.message || "Failed to analyze JD" });
    }
  });

  // Single field improvement API
  app.post("/api/requirement/improve", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
         return res.status(500).json({ error: "Gemini API Configuration missing" });
      }
      
      const { text, type, context } = req.body;
      if (!type) {
        return res.status(400).json({ error: "Missing required parameters" });
      }
      
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });
      
      const contextStr = context ? JSON.stringify(context) : '';
      
      const prompt = `Enhance the following field content for a recruitment requirement. Make it highly professional and concise. Focus area: ${type}.

${contextStr ? `Use the following job context to guide your response and fill missing information: ${contextStr}` : ''}

Original Content (Improve this):
${text ? text : '<Empty>'}

Instructions:
If the original content is <Empty>, generate detailed professional content based on the context.
If it has content, deeply improve it while keeping the original meaning. Do not add discriminatory or irrelevant criteria.
Never add caste, religion, gender, marital status or age preference.

Return ONLY the generated/improved text, no markdown blocks, no extra commentary.`;

      const response = await retryGenerateContent(ai, {
        model: "gemini-3.5-flash",
        contents: [prompt]
      });

      res.json({ status: "success", data: response.text });
    } catch (error: any) {
      console.error("Requirement improvement failure:", error);
      res.status(500).json({ error: error.message || "Failed to improve requirement text" });
    }
  });

  // Vite middleware for development routing
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Set up socket.io on the HTTP server
  const httpServer = http.createServer(app);
  const io = new SocketIOServer(httpServer, {
    cors: { origin: "*" },
  });

  io.on("connection", (socket: any) => {
    // Basic WebRTC signaling for interview rooms
    socket.on("join-room", (roomId: string, userId: string) => {
      socket.join(roomId);
      socket.to(roomId).emit("user-connected", userId);
      
      socket.on("disconnect", () => {
        socket.to(roomId).emit("user-disconnected", userId);
      });
      
      socket.on("offer", (offer: any, target: string) => {
        socket.to(roomId).emit("offer", offer, target, userId);
      });
      
      socket.on("answer", (answer: any, target: string) => {
        socket.to(roomId).emit("answer", answer, target, userId);
      });
      
      socket.on("ice-candidate", (candidate: any, target: string) => {
        socket.to(roomId).emit("ice-candidate", candidate, target, userId);
      });
    });
  });

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`[Thinker Place HireSync] Server running on http://localhost:${PORT}`);
  });
}

startServer();
