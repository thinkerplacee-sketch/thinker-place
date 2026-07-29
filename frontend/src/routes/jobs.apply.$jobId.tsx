import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import * as React from "react";
import { authService } from "@/services/authService";
import { useApplications } from "@/hooks/useApplications";
import { useJobs } from "@/hooks/useJobs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Check, Upload, ArrowLeft, ArrowRight, PenTool, Sparkles, Linkedin, FileText, Mail, Lock, User, AlertCircle, CheckCircle2 } from "lucide-react";
import { extractTextFromFile } from "@/utils/fileParser";
import { extractResumeDetails } from "@/utils/resumeExtractor";
import { resumeService } from "@/services/resumeService";
import { candidateProfileService } from "@/services/candidateProfileService";
import { scrapeLinkedInProfile } from "@/services/linkedinScraper";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/jobs/apply/$jobId")({
  component: PublicApplicationWizard,
});

const steps = [
  { id: 1, name: "Method" },
  { id: 2, name: "Details" },
  { id: 3, name: "Education" },
  { id: 4, name: "Resume" },
  { id: 5, name: "Questions" },
  { id: 6, name: "Review" },
];

function PublicApplicationWizard() {
  const { jobId } = Route.useParams();
  const router = useRouter();

  const [currentUser, setCurrentUser] = React.useState<any>(null);
  const [loadingUser, setLoadingUser] = React.useState(true);
  const { jobs } = useJobs({ status: "Published" });
  const { apply, isApplying } = useApplications(currentUser ? { candidateId: currentUser.id } : undefined);

  const job = jobs.find(j => j.id === jobId);

  // Wizard State
  const [currentStep, setCurrentStep] = React.useState(1);
  const [method, setMethod] = React.useState<"manual" | "resume" | "linkedin" | null>(null);

  // Details Form
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [city, setCity] = React.useState("");
  const [locationPref, setLocationPref] = React.useState("");
  const [linkedinUrl, setLinkedinUrl] = React.useState("");
  const [portfolio, setPortfolio] = React.useState("");

  // LinkedIn Modal State
  const [showLinkedInModal, setShowLinkedInModal] = React.useState(false);
  const [linkedInInput, setLinkedInInput] = React.useState("");
  const [linkedInLoading, setLinkedInLoading] = React.useState(false);
  const [linkedInStatus, setLinkedInStatus] = React.useState("");

  // Edu & Exp Form
  const [qualification, setQualification] = React.useState("");
  const [degree, setDegree] = React.useState("");
  const [university, setUniversity] = React.useState("");
  const [gradYear, setGradYear] = React.useState("");
  const [experienceLevel, setExperienceLevel] = React.useState("0-1 years");
  const [currentCompany, setCurrentCompany] = React.useState("");
  const [currentRole, setCurrentRole] = React.useState("");
  const [skills, setSkills] = React.useState("");

  // Resume State
  const [resumeFile, setResumeFile] = React.useState<File | null>(null);
  const [resumeUploaded, setResumeUploaded] = React.useState(false);
  const [isParsing, setIsParsing] = React.useState(false);

  // Questions Form
  const [q1, setQ1] = React.useState("");
  const [q2, setQ2] = React.useState("");
  const [questionsTouched, setQuestionsTouched] = React.useState(false);

  // Submission Status
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    authService.getCurrentSessionProfile().then(profile => {
      if (profile && profile.role === "candidate") {
        setCurrentUser(profile);
        // Pre-fill some details
        setName(profile.name || "");
        setEmail(profile.email || "");
        if ((profile as any).phone) setPhone((profile as any).phone);
        if ((profile as any).linkedin) setLinkedinUrl((profile as any).linkedin);
        if ((profile as any).current_role) setCurrentRole((profile as any).current_role);

        // Check if returning from sign in / sign up page with autoSubmit request
        const isAutoSubmit = window.location.search.includes("autoSubmit=true") || window.location.href.includes("autoSubmit=true");
        if (isAutoSubmit) {
          try {
            const saved = localStorage.getItem(`tp_draft_apply_${jobId}`);
            let restoredData: any = null;
            if (saved) {
              restoredData = JSON.parse(saved);
              if (restoredData.name) setName(restoredData.name);
              if (restoredData.email) setEmail(restoredData.email);
              if (restoredData.phone) setPhone(restoredData.phone);
              if (restoredData.locationPref) setLocationPref(restoredData.locationPref);
              if (restoredData.resumeUploaded) setResumeUploaded(restoredData.resumeUploaded);
              if (restoredData.linkedinUrl) setLinkedinUrl(restoredData.linkedinUrl);
              if (restoredData.experienceLevel) setExperienceLevel(restoredData.experienceLevel);
              if (restoredData.currentCompany) setCurrentCompany(restoredData.currentCompany);
              if (restoredData.currentRole) setCurrentRole(restoredData.currentRole);
              if (restoredData.q1) setQ1(restoredData.q1);
              if (restoredData.q2) setQ2(restoredData.q2);
              if (restoredData.skills) setSkills(restoredData.skills);
              if (restoredData.city) setCity(restoredData.city);
              localStorage.removeItem(`tp_draft_apply_${jobId}`);
            }
            window.history.replaceState({}, "", `/jobs/apply/${jobId}`);
            setTimeout(() => {
              executeSubmit(profile, restoredData);
            }, 300);
          } catch (e) {
            executeSubmit(profile);
          }
        }
      }
      setLoadingUser(false);
    });
  }, [jobId]);

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setResumeFile(file);
      setResumeUploaded(true);
      toast.success("Resume uploaded successfully.");

      setIsParsing(true);
      try {
        const text = await extractTextFromFile(file);
        const details = await extractResumeDetails(text);

        // Unconditional 100% Production Field Overwrite for Multi-User Integrity
        setName(details.name || "");
        setEmail(details.email || "");
        setPhone(details.phone || "");
        setCity(details.city || "");
        setLocationPref(""); // Left blank for candidate manual entry
        setLinkedinUrl(details.linkedinUrl || "");
        setPortfolio(details.portfolio || "");
        setQualification(details.education || "");
        setDegree(details.degree || "");
        setUniversity(details.university || "");
        setGradYear(details.gradYear || "");
        setExperienceLevel(details.experienceLevel || "1-3 years");
        setCurrentCompany(details.currentCompany || "");
        setCurrentRole(details.currentRole || "");
        setSkills(details.skills || "");

        toast.success("Details extracted from resume!");

        if (currentStep === 1) {
          setCurrentStep(2);
        }
      } catch (error: any) {
        console.error("Resume parsing error:", error);
        toast.error(error.message || "Failed to parse resume.");
      } finally {
        setIsParsing(false);
        e.target.value = '';
      }
    }
  };

  const handleLinkedInConnect = () => {
    setLinkedInInput(linkedinUrl || "");
    setShowLinkedInModal(true);
  };

  const handleLinkedInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkedInInput.trim()) {
      toast.error("Please enter your LinkedIn Profile URL or Username.");
      return;
    }

    setLinkedInLoading(true);
    setLinkedInStatus("Starting LinkedIn profile import...");

    try {
      const profileData = await scrapeLinkedInProfile(
        linkedInInput.trim(),
        (status) => setLinkedInStatus(status)
      );

      // Auto-fill ALL form fields from LinkedIn data
      if (profileData.fullName) setName(profileData.fullName);
      if (profileData.email) setEmail(profileData.email);
      if (profileData.phone) setPhone(profileData.phone);
      if (profileData.location || profileData.city) setCity(profileData.location || profileData.city);
      if (!locationPref && (profileData.location || profileData.city || profileData.country)) {
        setLocationPref(profileData.country ? `Anywhere in ${profileData.country} / Remote` : "Remote / Flexible");
      }
      if (profileData.linkedinUrl) {
        setLinkedinUrl(profileData.linkedinUrl);
      } else {
        // Fallback: use the input URL
        let formattedUrl = linkedInInput.trim();
        if (!formattedUrl.startsWith("http://") && !formattedUrl.startsWith("https://")) {
          if (formattedUrl.includes("linkedin.com")) {
            formattedUrl = "https://" + formattedUrl;
          } else {
            formattedUrl = "https://linkedin.com/in/" + formattedUrl.replace(/^@/, "");
          }
        }
        setLinkedinUrl(formattedUrl);
      }
      if (profileData.portfolioUrl) setPortfolio(profileData.portfolioUrl);

      // Education fields
      if (profileData.educations.length > 0) {
        const latestEdu = profileData.educations[0];
        const degreeParts = [latestEdu.degree, latestEdu.fieldOfStudy].filter(Boolean);
        if (degreeParts.length > 0) setDegree(degreeParts.join(" in ").trim());
        if (latestEdu.institution) setUniversity(latestEdu.institution.trim());
        if (latestEdu.endYear) setGradYear(latestEdu.endYear.trim());
        if (latestEdu.degree) setQualification(latestEdu.degree.trim());
      }

      // Experience fields
      if (profileData.currentCompany) setCurrentCompany(profileData.currentCompany);
      if (profileData.currentRole) setCurrentRole(profileData.currentRole);
      if (profileData.experienceLevel) setExperienceLevel(profileData.experienceLevel);

      // Skills
      if (profileData.skills.length > 0) setSkills(profileData.skills.join(", "));

      setMethod("linkedin");
      setShowLinkedInModal(false);
      toast.success("LinkedIn profile imported! All fields have been auto-filled.");

      if (currentStep === 1) {
        setCurrentStep(2);
      }
    } catch (error: any) {
      console.error("LinkedIn import error:", error);
      toast.error(error.message || "Failed to import LinkedIn profile. Please try again.");
    } finally {
      setLinkedInLoading(false);
      setLinkedInStatus("");
    }
  };

  const executeSubmit = async (user: any, overrideData?: any) => {
    setIsSubmitting(true);
    try {
      const payload = {
        resumeUrl: resumeFile ? URL.createObjectURL(resumeFile) : null,
        answers: {
          "why_in-935": overrideData?.q1 || q1,
          "suit_pos-412": overrideData?.q2 || q2
        }
      };

      const finalName = overrideData?.name || name;
      const finalPhone = overrideData?.phone || phone;
      const finalLinkedin = overrideData?.linkedinUrl || linkedinUrl;
      const finalCity = overrideData?.city || city;
      const finalExp = overrideData?.experienceLevel || experienceLevel;
      const finalCompany = overrideData?.currentCompany || currentCompany;
      const finalRole = overrideData?.currentRole || currentRole;

      // Ensure candidate profile name matches the name on resume/form FIRST before creating the application
      if (finalName && finalName.trim()) {
        await candidateProfileService.updateProfile(user.id, {
          name: finalName.trim(),
          phone: finalPhone.trim() || undefined,
          linkedin: finalLinkedin.trim() || undefined,
          location: finalCity.trim() || undefined,
          total_experience: finalExp || undefined,
          current_company: finalCompany.trim() || undefined,
          current_title: finalRole.trim() || undefined,
        });
      }

      const application = await apply({ candidateId: user.id, jobId, data: payload });

      // Immediately display success screen to candidate
      setIsSubmitted(true);
      toast.success("Application submitted successfully!");

      // Asynchronously handle resume upload in background without blocking UI response
      if (resumeFile && application?.id) {
        resumeService.uploadResume(application.id, resumeFile).catch(err => {
          console.warn("Background resume upload error:", err);
        });
      }

      setTimeout(() => {
        router.navigate({ to: "/candidate", search: {} });
      }, 4000);
    } catch (err: any) {
      console.error("Application submission error:", err);
      toast.error(err.message || "Failed to submit application");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitClick = () => {
    if (!currentUser) {
      const draft = {
        name, email, phone, locationPref, resumeUploaded, linkedinUrl,
        experienceLevel, currentCompany, currentRole, q1, q2, skills, city
      };
      try {
        localStorage.setItem(`tp_draft_apply_${jobId}`, JSON.stringify(draft));
      } catch (e) {
        console.error("Error saving application draft", e);
      }
      router.navigate({
        to: "/candidate",
        search: { redirect: `/jobs/apply/${jobId}?autoSubmit=true` }
      });
    } else {
      executeSubmit(currentUser);
    }
  };

  if (loadingUser) return <div className="p-12 text-center">Loading...</div>;
  if (!job) return <div className="p-12 text-center">Job not found.</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.navigate({ to: `/jobs/${jobId}` })} className="rounded-full">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Apply for {job.title}</h1>
          <p className="text-sm text-muted-foreground">{job.department} • {job.location}</p>
        </div>
      </div>

      {isSubmitted ? (
        <Card className="rounded-[2rem] border-border shadow-elevate p-10 text-center space-y-6">
          <CardContent className="py-12 space-y-6 animate-scale-up">
            <div className="h-20 w-20 bg-success/10 text-success rounded-full flex items-center justify-center mx-auto">
              <Check className="h-10 w-10" />
            </div>
            <div className="space-y-2 max-w-md mx-auto">
              <h2 className="text-2xl font-bold">Application Submitted!</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Thank you for applying to THINKER PLACE. Your profile and application for <span className="font-semibold text-foreground">{job.title}</span> have been recorded successfully.
              </p>
              <p className="text-xs text-muted-foreground pt-4 animate-pulse">
                You are being redirected to your candidate dashboard to track your status...
              </p>
            </div>
            <Button onClick={() => router.navigate({ to: "/candidate", search: {} })} className="rounded-xl px-6 h-11">
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Progress Stepper */}
          <div className="relative flex items-center justify-between pb-8">
            <div className="absolute top-4 left-0 right-0 h-0.5 bg-border -z-10" />
            <div className="absolute top-4 left-0 h-0.5 bg-primary -z-10 transition-all duration-500" style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }} />

            {steps.map((step) => {
              const isCompleted = currentStep > step.id;
              const isCurrent = currentStep === step.id;
              return (
                <div key={step.id} className="flex flex-col items-center gap-2">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${isCompleted ? "bg-success text-success-foreground" : isCurrent ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground border border-border"
                    }`}>
                    {isCompleted ? <Check className="h-4 w-4" /> : step.id}
                  </div>
                  <span className={`text-[10px] sm:text-xs font-semibold ${isCurrent ? "text-primary" : "text-muted-foreground"}`}>{step.name}</span>
                </div>
              );
            })}
          </div>

          <Card className="rounded-[2rem] border-border shadow-elevate">
            <CardContent className="p-6 md:p-10 min-h-[400px]">

              {/* STEP 1: METHOD */}
              {currentStep === 1 && (
                <div className="space-y-6 animate-fade-in">
                  <h2 className="text-xl font-bold">Choose Application Method</h2>
                  <div className="grid md:grid-cols-3 gap-4">

                    <div onClick={() => { setMethod("manual"); setCurrentStep(2); }} className={`p-6 rounded-2xl border-2 cursor-pointer transition hover:border-primary/50 hover:bg-muted/50 ${method === "manual" ? "border-primary bg-primary/5" : "border-border"}`}>
                      <div className="h-10 w-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-4">
                        <PenTool className="h-5 w-5" />
                      </div>
                      <h3 className="font-bold mb-2">Fill Manually</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">Enter your details step by step.</p>
                    </div>

                    <div className={`p-6 rounded-2xl border-2 transition ${method === "resume" ? "border-primary bg-primary/5" : "border-border"}`}>
                      <div className="h-10 w-10 bg-info/10 text-info rounded-xl flex items-center justify-center mb-4">
                        <Sparkles className="h-5 w-5" />
                      </div>
                      <h3 className="font-bold mb-2">Auto-fill with Resume</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-4">Upload your resume and let AI fill your application details.</p>
                      <Button variant="outline" className="w-full relative rounded-xl" disabled={isParsing}>
                        {isParsing ? "Parsing..." : "Upload & Continue"}
                        <input type="file" accept=".pdf,.txt,.doc,.docx" onChange={(e) => { setMethod("resume"); handleResumeUpload(e); }} className="absolute inset-0 opacity-0 cursor-pointer" />
                      </Button>
                    </div>

                    <div onClick={handleLinkedInConnect} className={`p-6 rounded-2xl border-2 cursor-pointer transition hover:border-primary/50 hover:bg-muted/50 ${method === "linkedin" ? "border-primary bg-primary/5" : "border-border"}`}>
                      <div className="h-10 w-10 bg-[#0077B5]/10 text-[#0077B5] rounded-xl flex items-center justify-center mb-4">
                        <Linkedin className="h-5 w-5" />
                      </div>
                      <h3 className="font-bold mb-2">Connect LinkedIn</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">Connect securely to auto-fill your details. You will review all information.</p>
                    </div>

                  </div>
                </div>
              )}

              {/* STEP 2: DETAILS */}
              {currentStep === 2 && (
                <div className="space-y-6 animate-fade-in">
                  <h2 className="text-xl font-bold">Personal Details</h2>
                  <div className="grid md:grid-cols-2 gap-x-6 gap-y-4">
                    <div className="space-y-2"><Label>Full Name *</Label><Input value={name} onChange={e => setName(e.target.value)} className="rounded-xl h-11 bg-muted/30" /></div>
                    <div className="space-y-2"><Label>Email *</Label><Input value={email} onChange={e => setEmail(e.target.value)} className="rounded-xl h-11 bg-muted/30" /></div>
                    <div className="space-y-2"><Label>Phone Number *</Label><Input value={phone} onChange={e => setPhone(e.target.value)} className="rounded-xl h-11 bg-muted/30" /></div>
                    <div className="space-y-2"><Label>Current City *</Label><Input value={city} onChange={e => setCity(e.target.value)} className="rounded-xl h-11 bg-muted/30" /></div>
                    <div className="space-y-2"><Label>Preferred Location</Label><Input value={locationPref} onChange={e => setLocationPref(e.target.value)} placeholder="Optional" className="rounded-xl h-11 bg-muted/30" /></div>
                    <div className="space-y-2"><Label>LinkedIn Profile URL</Label><Input value={linkedinUrl} onChange={e => setLinkedinUrl(e.target.value)} placeholder="Optional" className="rounded-xl h-11 bg-muted/30" /></div>
                    <div className="space-y-2 md:col-span-2"><Label>Portfolio / Website URL</Label><Input value={portfolio} onChange={e => setPortfolio(e.target.value)} placeholder="Optional" className="rounded-xl h-11 bg-muted/30" /></div>
                  </div>
                  <div className="flex justify-between pt-6">
                    <Button variant="outline" onClick={() => setCurrentStep(1)} className="rounded-xl px-6 h-11">Back</Button>
                    <Button onClick={() => setCurrentStep(3)} className="rounded-xl px-8 h-11">Next Step <ArrowRight className="h-4 w-4 ml-2" /></Button>
                  </div>
                </div>
              )}

              {/* STEP 3: EDUCATION */}
              {currentStep === 3 && (
                <div className="space-y-8 animate-fade-in">
                  <div>
                    <h2 className="text-xl font-bold mb-4">Education</h2>
                    <div className="grid md:grid-cols-2 gap-x-6 gap-y-4">
                      <div className="space-y-2"><Label>Highest Qualification</Label><Input value={qualification} onChange={e => setQualification(e.target.value)} placeholder="Select or type..." className="rounded-xl h-11 bg-muted/30" /></div>
                      <div className="space-y-2"><Label>Degree / Course</Label><Input value={degree} onChange={e => setDegree(e.target.value)} placeholder="Select or type..." className="rounded-xl h-11 bg-muted/30" /></div>
                      <div className="space-y-2"><Label>University</Label><Input value={university} onChange={e => setUniversity(e.target.value)} placeholder="Select or type..." className="rounded-xl h-11 bg-muted/30" /></div>
                      <div className="space-y-2"><Label>Graduation Year</Label><Input value={gradYear} onChange={e => setGradYear(e.target.value)} placeholder="YYYY" className="rounded-xl h-11 bg-muted/30" /></div>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-xl font-bold mb-4">Experience</h2>
                    <div className="grid md:grid-cols-2 gap-x-6 gap-y-4">
                      <div className="space-y-2">
                        <Label>Total Experience *</Label>
                        <select value={experienceLevel} onChange={e => setExperienceLevel(e.target.value)} className="w-full rounded-xl h-11 bg-muted/30 border border-border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20">
                          <option>0-1 years</option><option>1-3 years</option><option>3-5 years</option><option>5+ years</option>
                        </select>
                      </div>
                      <div className="space-y-2"><Label>Current Company</Label><Input value={currentCompany} onChange={e => setCurrentCompany(e.target.value)} className="rounded-xl h-11 bg-muted/30" /></div>
                      <div className="space-y-2"><Label>Current Role</Label><Input value={currentRole} onChange={e => setCurrentRole(e.target.value)} className="rounded-xl h-11 bg-muted/30" /></div>
                      <div className="space-y-2 md:col-span-2"><Label>Key Skills *</Label><Input value={skills} onChange={e => setSkills(e.target.value)} placeholder="Comma separated skills" className="rounded-xl h-11 bg-muted/30" /></div>
                    </div>
                  </div>

                  <div className="flex justify-between pt-6">
                    <Button variant="outline" onClick={() => setCurrentStep(2)} className="rounded-xl px-6 h-11">Back</Button>
                    <Button onClick={() => setCurrentStep(4)} className="rounded-xl px-8 h-11">Next Step <ArrowRight className="h-4 w-4 ml-2" /></Button>
                  </div>
                </div>
              )}

              {/* STEP 4: RESUME */}
              {currentStep === 4 && (
                <div className="space-y-6 animate-fade-in">
                  <h2 className="text-xl font-bold">Resume Upload</h2>

                  <div className="border-2 border-dashed border-border rounded-2xl p-12 text-center bg-muted/10">
                    {resumeUploaded ? (
                      <div className="flex flex-col items-center gap-3">
                        <div className="h-16 w-16 bg-success/10 text-success rounded-full flex items-center justify-center">
                          <FileText className="h-8 w-8" />
                        </div>
                        <div>
                          <h4 className="font-bold text-lg">{resumeFile?.name || "Uploaded_Resume.pdf"}</h4>
                          <p className="text-sm text-muted-foreground mt-1">Ready for submission.</p>
                        </div>
                        <Button variant="outline" className="mt-4 relative rounded-xl">
                          Replace File
                          <input type="file" accept=".pdf,.txt,.doc,.docx" onChange={handleResumeUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-4">
                        <div className="h-16 w-16 bg-primary/10 text-primary rounded-full flex items-center justify-center">
                          <Upload className="h-8 w-8" />
                        </div>
                        <div>
                          <h4 className="font-bold text-lg">Upload your resume *</h4>
                          <p className="text-sm text-muted-foreground mt-1">Accepted formats: PDF, TXT.</p>
                        </div>
                        <Button className="mt-2 relative rounded-xl px-8 h-11">
                          Browse File
                          <input type="file" accept=".pdf,.txt,.doc,.docx" onChange={handleResumeUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between pt-6">
                    <Button variant="outline" onClick={() => setCurrentStep(3)} className="rounded-xl px-6 h-11">Back</Button>
                    <Button onClick={() => setCurrentStep(5)} className="rounded-xl px-8 h-11">Next Step <ArrowRight className="h-4 w-4 ml-2" /></Button>
                  </div>
                </div>
              )}

              {/* STEP 5: QUESTIONS */}
              {currentStep === 5 && (
                <div className="space-y-6 animate-fade-in">
                  <div>
                    <h2 className="text-xl font-bold">Additional Questions</h2>
                    <p className="text-sm text-muted-foreground mt-1">Please answer all required questions below to proceed to application review.</p>
                  </div>
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <Label className="text-base font-semibold">
                        Why are you interested in this role? <span className="text-destructive">*</span>
                      </Label>
                      <Textarea
                        value={q1}
                        onChange={e => setQ1(e.target.value)}
                        placeholder="Share your motivation..."
                        className={`rounded-xl min-h-[120px] bg-muted/30 resize-none transition-colors ${questionsTouched && !q1.trim() ? "border-destructive focus-visible:ring-destructive" : ""
                          }`}
                      />
                      {questionsTouched && !q1.trim() && (
                        <p className="text-xs text-destructive font-medium">Please provide an answer for why you are interested in this role.</p>
                      )}
                    </div>
                    <div className="space-y-3">
                      <Label className="text-base font-semibold">
                        What makes you suitable for this position? <span className="text-destructive">*</span>
                      </Label>
                      <Textarea
                        value={q2}
                        onChange={e => setQ2(e.target.value)}
                        placeholder="Highlight your relevant experience..."
                        className={`rounded-xl min-h-[120px] bg-muted/30 resize-none transition-colors ${questionsTouched && !q2.trim() ? "border-destructive focus-visible:ring-destructive" : ""
                          }`}
                      />
                      {questionsTouched && !q2.trim() && (
                        <p className="text-xs text-destructive font-medium">Please provide an answer for why you are suitable for this position.</p>
                      )}
                    </div>
                  </div>
                  <div className="flex justify-between pt-6">
                    <Button variant="outline" onClick={() => setCurrentStep(4)} className="rounded-xl px-6 h-11">Back</Button>
                    <Button
                      onClick={() => {
                        setQuestionsTouched(true);
                        if (!q1.trim() || !q2.trim()) {
                          toast.error("Please answer all required questions before reviewing your application.");
                          return;
                        }
                        setCurrentStep(6);
                      }}
                      disabled={!q1.trim() || !q2.trim()}
                      className="rounded-xl px-8 h-11"
                    >
                      Review Application <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </div>
              )}

              {/* STEP 6: REVIEW */}
              {currentStep === 6 && (
                <div className="space-y-6 animate-fade-in">
                  <h2 className="text-xl font-bold">Review Application</h2>
                  <div className="bg-muted/30 rounded-2xl p-6 space-y-6">
                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                      <div><span className="text-muted-foreground">Name:</span> <span className="font-medium">{name}</span></div>
                      <div><span className="text-muted-foreground">Email:</span> <span className="font-medium">{email}</span></div>
                      <div><span className="text-muted-foreground">Phone:</span> <span className="font-medium">{phone}</span></div>
                      <div><span className="text-muted-foreground">Location:</span> <span className="font-medium">{city}</span></div>
                      <div className="md:col-span-2 pt-4 border-t border-border">
                        <span className="text-muted-foreground">Skills:</span> <span className="font-medium">{skills}</span>
                      </div>
                      <div className="md:col-span-2">
                        <span className="text-muted-foreground">Experience:</span> <span className="font-medium">{experienceLevel} at {currentCompany || "N/A"}</span>
                      </div>
                      <div className="md:col-span-2 pt-4 border-t border-border">
                        <span className="text-muted-foreground">Resume:</span> <span className="font-medium">{resumeFile?.name || (resumeUploaded ? "Uploaded" : "Missing")}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between pt-6">
                    <Button variant="outline" onClick={() => setCurrentStep(5)} className="rounded-xl px-6 h-11" disabled={isSubmitting}>Back to Edit</Button>
                    <Button onClick={handleSubmitClick} disabled={isSubmitting} className="rounded-xl px-8 h-11 bg-success hover:bg-success/90 text-success-foreground">
                      {isSubmitting ? "Submitting..." : "Submit Application"}
                      {!isSubmitting && <Check className="h-4 w-4 ml-2" />}
                    </Button>
                  </div>
                </div>
              )}

            </CardContent>
          </Card>
        </>
      )}


      {/* LINKEDIN URL INPUT MODAL */}
      <Dialog open={showLinkedInModal} onOpenChange={setShowLinkedInModal}>
        <DialogContent className="sm:max-w-[480px] rounded-3xl p-6">
          <DialogHeader>
            <div className="h-12 w-12 bg-[#0077B5]/10 text-[#0077B5] rounded-2xl flex items-center justify-center mb-2">
              <Linkedin className="h-6 w-6" />
            </div>
            <DialogTitle className="text-xl font-bold">Apply with LinkedIn</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Please enter your LinkedIn Profile URL or ID link to proceed with your application.
            </DialogDescription>
          </DialogHeader>

          {linkedInLoading ? (
            <div className="py-8 space-y-6">
              <div className="flex flex-col items-center gap-4">
                <div className="relative">
                  <div className="h-16 w-16 rounded-full border-4 border-[#0077B5]/20 border-t-[#0077B5] animate-spin" />
                </div>
                <div className="text-center space-y-1">
                  <p className="text-sm font-medium text-foreground">{linkedInStatus}</p>
                  <p className="text-xs text-muted-foreground">This usually takes 30-60 seconds</p>
                </div>
              </div>
              <div className="w-full bg-muted/50 rounded-full h-1.5 overflow-hidden">
                <div className="bg-[#0077B5] h-full rounded-full animate-pulse" style={{ width: '60%' }} />
              </div>
            </div>
          ) : (
            <form onSubmit={handleLinkedInSubmit} className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label htmlFor="linkedin-input">LinkedIn Profile URL or ID Link <span className="text-destructive">*</span></Label>
                <Input
                  id="linkedin-input"
                  type="text"
                  value={linkedInInput}
                  onChange={(e) => setLinkedInInput(e.target.value)}
                  placeholder="e.g. https://www.linkedin.com/in/john-doe or john-doe"
                  className="rounded-xl h-11 bg-muted/30"
                  autoFocus
                  required
                />
              </div>
              <div className="flex items-center justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setShowLinkedInModal(false)} className="rounded-xl px-5 h-11">
                  Cancel
                </Button>
                <Button type="submit" className="rounded-xl px-6 h-11 bg-[#0077B5] hover:bg-[#0077B5]/90 text-white font-semibold flex items-center gap-2">
                  Import & Proceed <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
