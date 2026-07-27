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
import {
  Check,
  Upload,
  ArrowLeft,
  ArrowRight,
  PenTool,
  Sparkles,
  Linkedin,
  FileText,
  Mail,
  Lock,
  User,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { extractTextFromFile } from "@/utils/fileParser";
import { extractResumeDetails } from "@/utils/resumeExtractor";
import { resumeService } from "@/services/resumeService";
import { candidateProfileService } from "@/services/candidateProfileService";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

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
  const { apply, isApplying } = useApplications(
    currentUser ? { candidateId: currentUser.id } : undefined,
  );

  const job = jobs.find((j) => j.id === jobId);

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

  // Auth Dialog Modal State
  const [showAuthModal, setShowAuthModal] = React.useState(false);
  const [authTab, setAuthTab] = React.useState("login");
  const [authError, setAuthError] = React.useState("");

  // Auth Form Fields
  const [loginEmail, setLoginEmail] = React.useState("");
  const [loginPassword, setLoginPassword] = React.useState("");
  const [signupName, setSignupName] = React.useState("");
  const [signupEmail, setSignupEmail] = React.useState("");
  const [signupPassword, setSignupPassword] = React.useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = React.useState("");

  React.useEffect(() => {
    authService.getCurrentSessionProfile().then((profile) => {
      if (profile && profile.role === "candidate") {
        setCurrentUser(profile);
        // Pre-fill some details
        setName(profile.name || "");
        setEmail(profile.email || "");
        if ((profile as any).phone) setPhone((profile as any).phone);
        if ((profile as any).linkedin) setLinkedinUrl((profile as any).linkedin);
        if ((profile as any).current_role) setCurrentRole((profile as any).current_role);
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
        e.target.value = "";
      }
    }
  };

  const handleLinkedInConnect = () => {
    setLinkedInInput(linkedinUrl || "");
    setShowLinkedInModal(true);
  };

  const handleLinkedInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkedInInput.trim()) {
      toast.error("Please enter your LinkedIn Profile URL or Username.");
      return;
    }
    let formattedUrl = linkedInInput.trim();
    if (!formattedUrl.startsWith("http://") && !formattedUrl.startsWith("https://")) {
      if (formattedUrl.includes("linkedin.com")) {
        formattedUrl = "https://" + formattedUrl;
      } else {
        formattedUrl = "https://linkedin.com/in/" + formattedUrl.replace(/^@/, "");
      }
    }
    setLinkedinUrl(formattedUrl);
    setMethod("linkedin");
    setShowLinkedInModal(false);
    toast.success("LinkedIn profile linked successfully!");
    if (currentStep === 1) {
      setCurrentStep(2);
    }
  };

  const executeSubmit = async (user: any) => {
    setIsSubmitting(true);
    try {
      const payload = {
        resumeUrl: resumeFile ? URL.createObjectURL(resumeFile) : null,
        answers: {
          "why_in-935": q1,
          "suit_pos-412": q2,
        },
      };

      const application = await apply({ candidateId: user.id, jobId, data: payload });

      // Ensure candidate profile name matches the name on resume/form
      if (name && name.trim()) {
        await candidateProfileService.updateProfile(user.id, {
          name: name.trim(),
          phone: phone.trim() || undefined,
          linkedin: linkedinUrl.trim() || undefined,
          location: city.trim() || undefined,
          total_experience: experienceLevel || undefined,
          current_company: currentCompany.trim() || undefined,
          current_title: currentRole.trim() || undefined,
        });
      }

      // Immediately display success screen to candidate
      setIsSubmitted(true);
      toast.success("Application submitted successfully!");

      // Asynchronously handle resume upload in background without blocking UI response
      if (resumeFile && application?.id) {
        resumeService.uploadResume(application.id, resumeFile).catch((err) => {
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
      setShowAuthModal(true);
    } else {
      executeSubmit(currentUser);
    }
  };

  const handleModalLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (!loginEmail || !loginPassword) {
      setAuthError("Please enter your email and password.");
      return;
    }
    try {
      const profile = await authService.signIn(loginEmail, loginPassword);
      setCurrentUser(profile);
      setShowAuthModal(false);
      toast.success("Signed in successfully!");
      executeSubmit(profile);
    } catch (err: any) {
      setAuthError(err.message || "Invalid credentials.");
    }
  };

  const handleModalSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (!signupName || !signupEmail || !signupPassword || !signupConfirmPassword) {
      setAuthError("Please fill in all fields.");
      return;
    }
    if (signupPassword !== signupConfirmPassword) {
      setAuthError("Passwords do not match.");
      return;
    }
    if (signupPassword.length < 6) {
      setAuthError("Password must be at least 6 characters.");
      return;
    }
    try {
      await authService.signUp(signupEmail, signupPassword, signupName, "candidate", {
        phone,
        linkedin: linkedinUrl,
        experience: experienceLevel,
        currentRole,
      });
      const profile = await authService.signIn(signupEmail, signupPassword);
      setCurrentUser(profile);
      setShowAuthModal(false);
      toast.success("Account created and signed in!");
      executeSubmit(profile);
    } catch (err: any) {
      setAuthError(err.message || "Failed to create account.");
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError("");
    try {
      const profile = await authService.signInWithGoogle("candidate", `/jobs/apply/${jobId}`);
      if (profile.id !== "redirecting") {
        setCurrentUser(profile);
        setShowAuthModal(false);
        toast.success("Signed in with Google successfully!");
        executeSubmit(profile);
      }
    } catch (err: any) {
      setAuthError(err.message || "Google sign-in failed.");
    }
  };

  const handleLinkedInLogin = async () => {
    setAuthError("");
    try {
      const profile = await authService.signInWithLinkedIn("candidate", `/jobs/apply/${jobId}`);
      if (profile.id !== "redirecting") {
        setCurrentUser(profile);
        setShowAuthModal(false);
        toast.success("Signed in with LinkedIn successfully!");
        executeSubmit(profile);
      }
    } catch (err: any) {
      setAuthError(err.message || "LinkedIn sign-in failed.");
    }
  };

  if (loadingUser) return <div className="p-12 text-center">Loading...</div>;
  if (!job) return <div className="p-12 text-center">Job not found.</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.navigate({ to: `/jobs/${jobId}` })}
          className="rounded-full"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Apply for {job.title}</h1>
          <p className="text-sm text-muted-foreground">
            {job.department} • {job.location}
          </p>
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
                Thank you for applying to THINKER PLACE. Your profile and application for{" "}
                <span className="font-semibold text-foreground">{job.title}</span> have been
                recorded successfully.
              </p>
              <p className="text-xs text-muted-foreground pt-4 animate-pulse">
                You are being redirected to your candidate dashboard to track your status...
              </p>
            </div>
            <Button
              onClick={() => router.navigate({ to: "/candidate", search: {} })}
              className="rounded-xl px-6 h-11"
            >
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Progress Stepper */}
          <div className="relative flex items-center justify-between pb-8">
            <div className="absolute top-4 left-0 right-0 h-0.5 bg-border -z-10" />
            <div
              className="absolute top-4 left-0 h-0.5 bg-primary -z-10 transition-all duration-500"
              style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
            />

            {steps.map((step) => {
              const isCompleted = currentStep > step.id;
              const isCurrent = currentStep === step.id;
              return (
                <div key={step.id} className="flex flex-col items-center gap-2">
                  <div
                    className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                      isCompleted
                        ? "bg-success text-success-foreground"
                        : isCurrent
                          ? "bg-primary text-primary-foreground"
                          : "bg-card text-muted-foreground border border-border"
                    }`}
                  >
                    {isCompleted ? <Check className="h-4 w-4" /> : step.id}
                  </div>
                  <span
                    className={`text-[10px] sm:text-xs font-semibold ${isCurrent ? "text-primary" : "text-muted-foreground"}`}
                  >
                    {step.name}
                  </span>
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
                    <div
                      onClick={() => {
                        setMethod("manual");
                        setCurrentStep(2);
                      }}
                      className={`p-6 rounded-2xl border-2 cursor-pointer transition hover:border-primary/50 hover:bg-muted/50 ${method === "manual" ? "border-primary bg-primary/5" : "border-border"}`}
                    >
                      <div className="h-10 w-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-4">
                        <PenTool className="h-5 w-5" />
                      </div>
                      <h3 className="font-bold mb-2">Fill Manually</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        Enter your details step by step.
                      </p>
                    </div>

                    <div
                      className={`p-6 rounded-2xl border-2 transition ${method === "resume" ? "border-primary bg-primary/5" : "border-border"}`}
                    >
                      <div className="h-10 w-10 bg-info/10 text-info rounded-xl flex items-center justify-center mb-4">
                        <Sparkles className="h-5 w-5" />
                      </div>
                      <h3 className="font-bold mb-2">Auto-fill with Resume</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                        Upload your resume and let AI fill your application details.
                      </p>
                      <Button
                        variant="outline"
                        className="w-full relative rounded-xl"
                        disabled={isParsing}
                      >
                        {isParsing ? "Parsing..." : "Upload & Continue"}
                        <input
                          type="file"
                          accept=".pdf,.txt,.doc,.docx"
                          onChange={(e) => {
                            setMethod("resume");
                            handleResumeUpload(e);
                          }}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                      </Button>
                    </div>

                    <div
                      onClick={handleLinkedInConnect}
                      className={`p-6 rounded-2xl border-2 cursor-pointer transition hover:border-primary/50 hover:bg-muted/50 ${method === "linkedin" ? "border-primary bg-primary/5" : "border-border"}`}
                    >
                      <div className="h-10 w-10 bg-[#0077B5]/10 text-[#0077B5] rounded-xl flex items-center justify-center mb-4">
                        <Linkedin className="h-5 w-5" />
                      </div>
                      <h3 className="font-bold mb-2">Connect LinkedIn</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        Connect securely to auto-fill your details. You will review all information.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: DETAILS */}
              {currentStep === 2 && (
                <div className="space-y-6 animate-fade-in">
                  <h2 className="text-xl font-bold">Personal Details</h2>
                  <div className="grid md:grid-cols-2 gap-x-6 gap-y-4">
                    <div className="space-y-2">
                      <Label>Full Name *</Label>
                      <Input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="rounded-xl h-11 bg-muted/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Email *</Label>
                      <Input
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="rounded-xl h-11 bg-muted/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Phone Number *</Label>
                      <Input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="rounded-xl h-11 bg-muted/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Current City *</Label>
                      <Input
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="rounded-xl h-11 bg-muted/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Preferred Location</Label>
                      <Input
                        value={locationPref}
                        onChange={(e) => setLocationPref(e.target.value)}
                        placeholder="Optional"
                        className="rounded-xl h-11 bg-muted/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>LinkedIn Profile URL</Label>
                      <Input
                        value={linkedinUrl}
                        onChange={(e) => setLinkedinUrl(e.target.value)}
                        placeholder="Optional"
                        className="rounded-xl h-11 bg-muted/30"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label>Portfolio / Website URL</Label>
                      <Input
                        value={portfolio}
                        onChange={(e) => setPortfolio(e.target.value)}
                        placeholder="Optional"
                        className="rounded-xl h-11 bg-muted/30"
                      />
                    </div>
                  </div>
                  <div className="flex justify-between pt-6">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentStep(1)}
                      className="rounded-xl px-6 h-11"
                    >
                      Back
                    </Button>
                    <Button onClick={() => setCurrentStep(3)} className="rounded-xl px-8 h-11">
                      Next Step <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </div>
              )}

              {/* STEP 3: EDUCATION */}
              {currentStep === 3 && (
                <div className="space-y-8 animate-fade-in">
                  <div>
                    <h2 className="text-xl font-bold mb-4">Education</h2>
                    <div className="grid md:grid-cols-2 gap-x-6 gap-y-4">
                      <div className="space-y-2">
                        <Label>Highest Qualification</Label>
                        <Input
                          value={qualification}
                          onChange={(e) => setQualification(e.target.value)}
                          placeholder="Select or type..."
                          className="rounded-xl h-11 bg-muted/30"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Degree / Course</Label>
                        <Input
                          value={degree}
                          onChange={(e) => setDegree(e.target.value)}
                          placeholder="Select or type..."
                          className="rounded-xl h-11 bg-muted/30"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>University</Label>
                        <Input
                          value={university}
                          onChange={(e) => setUniversity(e.target.value)}
                          placeholder="Select or type..."
                          className="rounded-xl h-11 bg-muted/30"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Graduation Year</Label>
                        <Input
                          value={gradYear}
                          onChange={(e) => setGradYear(e.target.value)}
                          placeholder="YYYY"
                          className="rounded-xl h-11 bg-muted/30"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-xl font-bold mb-4">Experience</h2>
                    <div className="grid md:grid-cols-2 gap-x-6 gap-y-4">
                      <div className="space-y-2">
                        <Label>Total Experience *</Label>
                        <select
                          value={experienceLevel}
                          onChange={(e) => setExperienceLevel(e.target.value)}
                          className="w-full rounded-xl h-11 bg-muted/30 border border-border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                        >
                          <option>0-1 years</option>
                          <option>1-3 years</option>
                          <option>3-5 years</option>
                          <option>5+ years</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <Label>Current Company</Label>
                        <Input
                          value={currentCompany}
                          onChange={(e) => setCurrentCompany(e.target.value)}
                          className="rounded-xl h-11 bg-muted/30"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Current Role</Label>
                        <Input
                          value={currentRole}
                          onChange={(e) => setCurrentRole(e.target.value)}
                          className="rounded-xl h-11 bg-muted/30"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Key Skills *</Label>
                        <Input
                          value={skills}
                          onChange={(e) => setSkills(e.target.value)}
                          placeholder="Comma separated skills"
                          className="rounded-xl h-11 bg-muted/30"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between pt-6">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentStep(2)}
                      className="rounded-xl px-6 h-11"
                    >
                      Back
                    </Button>
                    <Button onClick={() => setCurrentStep(4)} className="rounded-xl px-8 h-11">
                      Next Step <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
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
                          <h4 className="font-bold text-lg">
                            {resumeFile?.name || "Uploaded_Resume.pdf"}
                          </h4>
                          <p className="text-sm text-muted-foreground mt-1">
                            Ready for submission.
                          </p>
                        </div>
                        <Button variant="outline" className="mt-4 relative rounded-xl">
                          Replace File
                          <input
                            type="file"
                            accept=".pdf,.txt,.doc,.docx"
                            onChange={handleResumeUpload}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-4">
                        <div className="h-16 w-16 bg-primary/10 text-primary rounded-full flex items-center justify-center">
                          <Upload className="h-8 w-8" />
                        </div>
                        <div>
                          <h4 className="font-bold text-lg">Upload your resume *</h4>
                          <p className="text-sm text-muted-foreground mt-1">
                            Accepted formats: PDF, TXT.
                          </p>
                        </div>
                        <Button className="mt-2 relative rounded-xl px-8 h-11">
                          Browse File
                          <input
                            type="file"
                            accept=".pdf,.txt,.doc,.docx"
                            onChange={handleResumeUpload}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between pt-6">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentStep(3)}
                      className="rounded-xl px-6 h-11"
                    >
                      Back
                    </Button>
                    <Button onClick={() => setCurrentStep(5)} className="rounded-xl px-8 h-11">
                      Next Step <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </div>
              )}

              {/* STEP 5: QUESTIONS */}
              {currentStep === 5 && (
                <div className="space-y-6 animate-fade-in">
                  <div>
                    <h2 className="text-xl font-bold">Additional Questions</h2>
                    <p className="text-sm text-muted-foreground mt-1">
                      Please answer all required questions below to proceed to application review.
                    </p>
                  </div>
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <Label className="text-base font-semibold">
                        Why are you interested in this role?{" "}
                        <span className="text-destructive">*</span>
                      </Label>
                      <Textarea
                        value={q1}
                        onChange={(e) => setQ1(e.target.value)}
                        placeholder="Share your motivation..."
                        className={`rounded-xl min-h-[120px] bg-muted/30 resize-none transition-colors ${
                          questionsTouched && !q1.trim()
                            ? "border-destructive focus-visible:ring-destructive"
                            : ""
                        }`}
                      />
                      {questionsTouched && !q1.trim() && (
                        <p className="text-xs text-destructive font-medium">
                          Please provide an answer for why you are interested in this role.
                        </p>
                      )}
                    </div>
                    <div className="space-y-3">
                      <Label className="text-base font-semibold">
                        What makes you suitable for this position?{" "}
                        <span className="text-destructive">*</span>
                      </Label>
                      <Textarea
                        value={q2}
                        onChange={(e) => setQ2(e.target.value)}
                        placeholder="Highlight your relevant experience..."
                        className={`rounded-xl min-h-[120px] bg-muted/30 resize-none transition-colors ${
                          questionsTouched && !q2.trim()
                            ? "border-destructive focus-visible:ring-destructive"
                            : ""
                        }`}
                      />
                      {questionsTouched && !q2.trim() && (
                        <p className="text-xs text-destructive font-medium">
                          Please provide an answer for why you are suitable for this position.
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex justify-between pt-6">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentStep(4)}
                      className="rounded-xl px-6 h-11"
                    >
                      Back
                    </Button>
                    <Button
                      onClick={() => {
                        setQuestionsTouched(true);
                        if (!q1.trim() || !q2.trim()) {
                          toast.error(
                            "Please answer all required questions before reviewing your application.",
                          );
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
                      <div>
                        <span className="text-muted-foreground">Name:</span>{" "}
                        <span className="font-medium">{name}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Email:</span>{" "}
                        <span className="font-medium">{email}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Phone:</span>{" "}
                        <span className="font-medium">{phone}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Location:</span>{" "}
                        <span className="font-medium">{city}</span>
                      </div>
                      <div className="md:col-span-2 pt-4 border-t border-border">
                        <span className="text-muted-foreground">Skills:</span>{" "}
                        <span className="font-medium">{skills}</span>
                      </div>
                      <div className="md:col-span-2">
                        <span className="text-muted-foreground">Experience:</span>{" "}
                        <span className="font-medium">
                          {experienceLevel} at {currentCompany || "N/A"}
                        </span>
                      </div>
                      <div className="md:col-span-2 pt-4 border-t border-border">
                        <span className="text-muted-foreground">Resume:</span>{" "}
                        <span className="font-medium">
                          {resumeFile?.name || (resumeUploaded ? "Uploaded" : "Missing")}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between pt-6">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentStep(5)}
                      className="rounded-xl px-6 h-11"
                      disabled={isSubmitting}
                    >
                      Back to Edit
                    </Button>
                    <Button
                      onClick={handleSubmitClick}
                      disabled={isSubmitting}
                      className="rounded-xl px-8 h-11 bg-success hover:bg-success/90 text-success-foreground"
                    >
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

      {/* Login/Signup Dialog for Submission authentication */}
      <Dialog open={showAuthModal} onOpenChange={setShowAuthModal}>
        <DialogContent className="sm:max-w-lg rounded-[2rem] p-6 border-border shadow-elevate bg-card">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black">Submit Your Application</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Please sign in or create a candidate account to finalize and submit your application.
            </DialogDescription>
          </DialogHeader>

          {authError && (
            <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-medium flex gap-2 items-start">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>{authError}</div>
            </div>
          )}

          <Tabs value={authTab} onValueChange={setAuthTab} className="w-full mt-4">
            <TabsList className="grid grid-cols-2 mb-6 w-full rounded-xl p-1 bg-muted">
              <TabsTrigger value="login" className="rounded-lg py-2">
                Sign In
              </TabsTrigger>
              <TabsTrigger value="signup" className="rounded-lg py-2">
                Sign Up
              </TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleModalLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="email"
                      placeholder="name@example.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="pl-10 rounded-xl h-11 border-border bg-muted/30 focus-visible:bg-background"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="password"
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="pl-10 rounded-xl h-11 border-border bg-muted/30 focus-visible:bg-background"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full h-11 rounded-xl font-semibold gap-2 mt-2 shadow-soft"
                >
                  Sign In & Submit Application <ArrowRight className="h-4 w-4" />
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleModalSignup} className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="text"
                      placeholder="Priya Sharma"
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                      className="pl-10 rounded-xl h-11 border-border bg-muted/30 focus-visible:bg-background"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="email"
                      placeholder="name@example.com"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      className="pl-10 rounded-xl h-11 border-border bg-muted/30 focus-visible:bg-background"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="password"
                        placeholder="••••••••"
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        className="pl-10 rounded-xl h-11 border-border bg-muted/30 focus-visible:bg-background"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      Confirm
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="password"
                        placeholder="••••••••"
                        value={signupConfirmPassword}
                        onChange={(e) => setSignupConfirmPassword(e.target.value)}
                        className="pl-10 rounded-xl h-11 border-border bg-muted/30 focus-visible:bg-background"
                      />
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full h-11 rounded-xl font-semibold gap-2 mt-3 shadow-soft"
                >
                  Create Account & Submit <ArrowRight className="h-4 w-4" />
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground font-semibold">
                Or continue with
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleGoogleLogin}
              className="w-full h-11 rounded-xl font-semibold gap-2 border-border shadow-soft bg-background hover:bg-muted/50"
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              Google
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleLinkedInLogin}
              className="w-full h-11 rounded-xl font-semibold gap-2 border-border shadow-soft bg-background hover:bg-muted/50"
            >
              <svg
                className="h-4 w-4 shrink-0 text-[#0A66C2]"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
              LinkedIn
            </Button>
          </div>
        </DialogContent>
      </Dialog>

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

          <form onSubmit={handleLinkedInSubmit} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="linkedin-input">
                LinkedIn Profile URL or ID Link <span className="text-destructive">*</span>
              </Label>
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
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowLinkedInModal(false)}
                className="rounded-xl px-5 h-11"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="rounded-xl px-6 h-11 bg-[#0077B5] hover:bg-[#0077B5]/90 text-white font-semibold flex items-center gap-2"
              >
                Import & Proceed <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
