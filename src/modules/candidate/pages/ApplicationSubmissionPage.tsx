import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { api, Job, ApplicationContext, CandidateProfile } from '../../../lib/db';
import { ChevronLeft, FileText, CheckCircle2, ChevronRight, Upload, X, MapPin, Building2, Briefcase, FileSignature, Sparkles, Linkedin, PenTool, Search, AlertCircle } from 'lucide-react';
import { AppBackgroundShell, PremiumGlassCard } from '../../../components/AccountModuleShared';
import { Combobox } from '../../../components/Combobox';
import { QUALIFICATION_OPTIONS, DEGREE_OPTIONS, COLLEGE_OPTIONS, UNIVERSITY_OPTIONS, INDIAN_CITIES, UNIVERSITIES_BY_CITY, COLLEGES_BY_CITY, ALL_UNIVERSITIES, ALL_COLLEGES } from '../data/dropdowns';

type ApplicationMethod = 'manual' | 'resume' | 'linkedin' | null;

export function ApplicationSubmissionPage() {
  const { id: jobId } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const userId = profile?.uid || 'guest';
  const pageTopRef = useRef<HTMLDivElement>(null);

  const [job, setJob] = useState<Job | null>(null);
  const [hasApplied, setHasApplied] = useState(false);
  
  // Method Method -> Details -> Edu/Exp -> Resume/LinkedIn -> Questions -> Review -> Submit
  // Let's use numeric mapping to 6 steps:
  // 1 = Method, 2 = Details, 3 = Edu/Exp, 4 = Resume/LinkedIn, 5 = Questions, 6 = Review, 7 = Submit/Success
  const [currentStep, setCurrentStep] = useState(1);
  const [applicationMethod, setApplicationMethod] = useState<ApplicationMethod>(null);

  // Form State - Details
  const currentProfile = api.getCandidateProfile(profile?.uid || 'guest');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [currentCity, setCurrentCity] = useState('');
  const [preferredLocation, setPreferredLocation] = useState('');
  const [linkedInUrl, setLinkedInUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');

  // Form State - Edu / Exp
  const [highestQualification, setHighestQualification] = useState('');
  const [degree, setDegree] = useState('');
  const [college, setCollege] = useState('');
  const [university, setUniversity] = useState('');
  const [educationCity, setEducationCity] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [specialization, setSpecialization] = useState('');
  
  const [totalExperience, setTotalExperience] = useState('');
  const [currentCompany, setCurrentCompany] = useState('');
  const [currentRole, setCurrentRole] = useState('');
  const [skills, setSkills] = useState('');

  // Form State - Questions 
  const [whyInterested, setWhyInterested] = useState('');
  const [whatMakesSuitable, setWhatMakesSuitable] = useState('');
  const [declarations, setDeclarations] = useState(false);
  const [consent, setConsent] = useState(false);
  
  // File State
  const [file, setFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'failed'>('idle');
  const [uploadError, setUploadError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [screeningReport, setScreeningReport] = useState<any>(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  
  // LinkedIn state
  const [linkedinConfigured, setLinkedinConfigured] = useState(false); // Simulate if linkedin integration is there

  const activeUniversities = educationCity && UNIVERSITIES_BY_CITY[educationCity] ? UNIVERSITIES_BY_CITY[educationCity] : ALL_UNIVERSITIES;
  const activeColleges = educationCity && COLLEGES_BY_CITY[educationCity] ? COLLEGES_BY_CITY[educationCity] : ALL_COLLEGES;

  useEffect(() => {
    if (jobId) {
      const allJobs = api.getJobs();
      const foundJob = allJobs.find(j => j.id === jobId);
      if (foundJob) setJob(foundJob);

      const apps = api.getAllApplications();
      const existing = apps.find(a => a.jobId === jobId && a.userId === userId);
      if (existing) setHasApplied(true);
    }
  }, [jobId, userId]);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleNext = () => {
    setCurrentStep(prev => prev + 1);
    pageTopRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  const handlePrev = () => {
    setCurrentStep(prev => prev - 1);
    pageTopRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const simulateUploadAndExtract = async (targetFile?: File) => {
    const f = targetFile || file;
    if (!f) return;
    setUploadStatus('uploading');
    setUploadError('');
    setUploadProgress(20);

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target?.result as string;

        try {
            setUploadProgress(50);
            const response = await fetch('/api/resume/parse', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    base64,
                    mimeType: f.type || 'application/pdf',
                    fileName: f.name
                })
            });

            const data = await response.json();
            if (!response.ok) {
                setUploadStatus('failed');
                setFile(null);
                setUploadError(data.error || 'Failed to parse resume');
                return;
            }

            setUploadProgress(100);

            if (!data.data.isResume) {
                setUploadStatus('failed');
                setFile(null);
                setUploadError(data.data.rejectionReason || 'Uploaded document is not a valid resume.');
                return;
            }

            setUploadError('');
            setUploadStatus('success');
            
            const newResume = api.saveResume({
                userId,
                fileName: f.name,
                fileUrl: base64,
                fileSize: f.size,
                mimeType: f.type || 'application/pdf',
                status: 'Parsed'
            });
            
            // Save to local storage mock docs
            const docs = JSON.parse(localStorage.getItem(`docs_${userId}`) || '[]');
            const newDocId = newResume.id;
            docs.unshift({
                id: newDocId,
                name: f.name,
                type: 'Resume',
                size: (f.size / (1024 * 1024)).toFixed(1) + ' MB',
                uploadedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                status: 'Uploaded'
            });
            localStorage.setItem(`docs_${userId}`, JSON.stringify(docs));
            setSelectedResumeId(newDocId);
            triggerToast('Resume parsed successfully.');
            
            const parsed = data.data;
            setScreeningReport(parsed);
            const currentProfile = api.getCandidateProfile(userId);
            
            setFullName((parsed.firstName && parsed.lastName ? `${parsed.firstName} ${parsed.lastName}` : parsed.firstName) || (profile?.role === 'admin' ? '' : (currentProfile?.fullName || profile?.name || '')));
            setEmail(parsed.email || (profile?.role === 'admin' ? '' : (currentProfile?.email || profile?.email || '')));
            setPhone(parsed.phone || (profile?.role === 'admin' ? '' : (currentProfile?.phone || '')));
            setCurrentCity(parsed.location || (profile?.role === 'admin' ? '' : (currentProfile?.city || '')));
            setLinkedInUrl(parsed.linkedinUrl || (profile?.role === 'admin' ? '' : (currentProfile?.linkedinUrl || '')));
            
            if (parsed.highestQualification) {
                setHighestQualification(parsed.highestQualification);
            } else if (currentProfile?.education) {
                const eduParts = currentProfile.education.split(' - ');
                setHighestQualification(eduParts[0] || '');
            } else {
                setHighestQualification('');
            }

                if (parsed.degree) {
      setDegree(parsed.degree);
  } else if (currentProfile?.education) {
                    const eduParts = currentProfile.education.split(' - ');
                    setDegree(eduParts[1] || '');
                } else {
                    setDegree('');
                }
                
                setCollege(parsed.college || '');
                setUniversity(parsed.university || '');
                setGraduationYear(parsed.graduationYear || '');
                setTotalExperience(parsed.experienceYears || currentProfile?.totalExperience || '');
                setCurrentCompany(parsed.currentCompany || currentProfile?.currentOrganisation || '');
                setCurrentRole(parsed.currentRole || currentProfile?.currentDesignation || '');
                
                if (parsed.skills && Array.isArray(parsed.skills) && parsed.skills.length > 0) {
                    setSkills(parsed.skills.join(', '));
                } else if (currentProfile?.skills && currentProfile.skills.length > 0) {
                    setSkills(currentProfile.skills.join(', '));
                } else {
                    setSkills('');
                }
        } catch (error: any) {
            console.error("Parse Error:", error);
            setUploadStatus('failed');
            setFile(null);
            setUploadError("Error parsing document. Please ensure you upload clear text PDFs.");
        }
      };
      reader.readAsDataURL(f);
    } catch (e) {
      setUploadStatus('failed');
      setFile(null);
      setUploadError("Error reading file.");
      console.error(e);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      const validTypes = ['application/pdf', 'text/plain'];
      if (!validTypes.includes(selectedFile.type) && !selectedFile.name.endsWith('.pdf') && !selectedFile.name.endsWith('.txt')) {
        setUploadStatus('failed');
        setFile(null);
        setUploadError('Unsupported file type. Please upload PDF or TXT.');
        return;
      }
      setFile(selectedFile);
      setUploadStatus('idle');
      setUploadError('');
      setUploadProgress(0);
      
      // Auto trigger upload
      setTimeout(() => {
        simulateUploadAndExtract(selectedFile);
      }, 100);
    }
  };

  const validateLinkedInUrl = (url: string) => {
    if (!url || url.trim() === '') return true;
    return /linkedin\.com\/in\/[A-Za-z0-9_-]+/i.test(url.trim());
  };

  const attemptLinkedInAutoFill = () => {
    // Fake LinkedIn data
    const linkedInFakeData = {
        firstName: 'Jane',
        lastName: 'Doe',
        email: 'jane.doe@linkedin-demo.com',
        phone: '+1 555-0198',
        location: 'San Francisco, CA',
        experienceYears: '5',
        currentCompany: 'Tech Corp',
        currentRole: 'Senior Developer',
        highestQualification: 'Master',
        degree: 'Computer Science',
        university: 'Stanford University',
        college: 'School of Engineering',
        skills: ['React', 'TypeScript', 'Node.js']
    };

    setFullName(`${linkedInFakeData.firstName} ${linkedInFakeData.lastName}`);
    setEmail(linkedInFakeData.email);
    setPhone(linkedInFakeData.phone);
    setCurrentCity(linkedInFakeData.location);
    setHighestQualification(linkedInFakeData.highestQualification);
    setDegree(linkedInFakeData.degree);
    setUniversity(linkedInFakeData.university);
    setCollege(linkedInFakeData.college);
    setTotalExperience(linkedInFakeData.experienceYears);
    setCurrentCompany(linkedInFakeData.currentCompany);
    setCurrentRole(linkedInFakeData.currentRole);
    setSkills(linkedInFakeData.skills.join(', '));
    
    triggerToast('LinkedIn profile data fetched successfully!');
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!job) return;

    // Update candidate profile with form details
    const currentProfile = api.getCandidateProfile(userId);
    const updatedProfile: CandidateProfile & { firstName?: string, lastName?: string } = {
      userId,
      fullName: fullName || currentProfile?.fullName || '',
      firstName: (currentProfile as any)?.firstName || fullName?.split(' ')[0] || '',
      lastName: (currentProfile as any)?.lastName || fullName?.split(' ').slice(1).join(' ') || '',
      email: email || currentProfile?.email || '',
      phone: phone || currentProfile?.phone || '',
      city: currentCity || currentProfile?.city || '',
      totalExperience: totalExperience || currentProfile?.totalExperience || '',
      currentOrganisation: currentCompany || currentProfile?.currentOrganisation || '',
      currentDesignation: currentRole || currentProfile?.currentDesignation || '',
      skills: skills ? skills.split(',').map(s => s.trim()) : (currentProfile?.skills || []),
      portfolioUrl: portfolioUrl || currentProfile?.portfolioUrl || '',
      linkedinUrl: linkedInUrl || currentProfile?.linkedinUrl || '',
      education: highestQualification && degree ? `${highestQualification} - ${degree} | ${college} | ${university}` : (currentProfile?.education || ''),
      preferredLocation: currentProfile?.preferredLocation || '',
      relevantExperience: currentProfile?.relevantExperience || '',
      certifications: currentProfile?.certifications || '',
      currentCTC: currentProfile?.currentCTC || '',
      expectedCTC: currentProfile?.expectedCTC || '',
      noticePeriod: currentProfile?.noticePeriod || ''
    };
    api.saveCandidateProfile(updatedProfile);

    try {
        const db = JSON.parse(localStorage.getItem('hiresync_enterprise_db_v2') || '{}');
        if (!db.candidates) db.candidates = {};
        db.candidates[userId] = {
            ...db.candidates[userId],
            ...updatedProfile,
            location: currentCity
        };
        localStorage.setItem('hiresync_enterprise_db_v2', JSON.stringify(db));
    } catch (err) {
        console.error("Error syncing custom candidates schema:", err);
    }

    try {
      const newApp = api.submitApplication({
        jobId: job.id,
        userId: userId,
        resumeId: selectedResumeId,
        // Pass other fields via generic or structured payload in a real app
        coverNote: whyInterested,
        expectedSalary: '',
        availability: '',
        jobSpecificAnswers: whatMakesSuitable,
        informationAccuracyDeclaration: declarations,
        aiProcessingConsent: consent,
        source: applicationMethod === 'linkedin' ? 'LinkedIn' : applicationMethod === 'resume' ? 'Auto-fill' : 'Manual',
        screeningReport: screeningReport
      } as any);
      
      // Add custom questions / profile edits here if we had backend support
      // We'll log standard fields
      
      api.createAuditLog({
        actorId: profile?.uid || 'candidate',
        actorName: fullName || profile?.name || 'Candidate', actorRole: 'Candidate',
        action: 'Application Submitted',
        module: 'Applications',
        applicationId: newApp?.id || 'pending',
        jobId: job.id,
        actionLabel: `Candidate applied using ${applicationMethod} method.`,
        recordType: 'Application',
        recordId: newApp?.id || 'pending'
      });

      setHasApplied(true);
      setCurrentStep(7); // Success step
      triggerToast('Application submitted successfully.');
    } catch (err: any) {
      console.error('Submit Error:', err);
      triggerToast(err.message || 'Failed to submit application. Ensure all required fields are filled.');
    }
  };

  if (!job) return <div className="flex-1 min-h-screen flex items-center justify-center bg-slate-50"><p className="text-slate-500 font-medium">Job not found.</p></div>;

  if (currentStep === 7 || hasApplied) {
    return (
      <AppBackgroundShell>
        {showToast && currentStep === 7 && (
          <div className="fixed top-4 right-4 z-50 bg-emerald-100 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl shadow-lg flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span className="text-sm font-bold">{toastMessage}</span>
          </div>
        )}
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 mt-12 w-full max-w-2xl mx-auto">
          {hasApplied && currentStep !== 7 && (
             <div className="mb-6 p-4 bg-amber-50 text-amber-800 rounded-xl text-sm font-medium border border-amber-200 w-full flex flex-col items-center gap-4">
                <p>You have already applied for this position.</p>
                <div className="flex gap-4">
                  <Link to="/candidate/dashboard" className="px-6 py-2 bg-amber-600 text-white rounded-lg font-bold text-sm hover:bg-amber-700">View Application Status</Link>
                  <Link to="/careers" className="px-6 py-2 bg-white text-amber-800 rounded-lg font-bold text-sm border border-amber-200 hover:bg-amber-50">Back to Open Positions</Link>
                </div>
             </div>
          )}
          {currentStep === 7 && (
            <PremiumGlassCard className="w-full">
              <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 rounded-full flex items-center justify-center mb-6 mx-auto">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h2 className="text-3xl font-bold font-display text-slate-900 dark:text-white mb-3">Application Submitted Successfully</h2>
              <p className="text-slate-600 dark:text-slate-400 font-medium mb-8 leading-relaxed">
                Thank you for applying. Your application has been received and is now under review.
              </p>
              
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-8 text-left space-y-2">
                <p className="text-sm text-slate-500 font-medium">Application ID: <span className="font-bold text-slate-900">APP-{(Math.random() * 10000).toFixed(0)}</span></p>
                <p className="text-sm text-slate-500 font-medium">Job Title: <span className="font-bold text-slate-900">{job.title}</span></p>
                <p className="text-sm text-slate-500 font-medium">Submitted Date: <span className="font-bold text-slate-900">{new Date().toLocaleDateString()}</span></p>
                <p className="text-sm text-slate-500 font-medium">Current Status: <span className="font-bold text-slate-900">Application Submitted</span></p>
                <p className="text-sm text-slate-500 font-medium">Next Step: <span className="font-bold text-slate-900">Resume Review</span></p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link to="/candidate/dashboard" className="w-full sm:w-auto px-8 py-3 bg-indigo-600 dark:bg-cyan-600 text-white font-bold rounded-xl hover:bg-indigo-700 dark:hover:bg-cyan-700 transition-colors shadow-lg">
                  View Application Status
                </Link>
                <Link to="/candidate/dashboard" className="w-full sm:w-auto px-8 py-3 bg-white text-slate-700 font-bold rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors">
                  Go to Candidate Dashboard
                </Link>
              </div>
            </PremiumGlassCard>
          )}
        </div>
      </AppBackgroundShell>
    );
  }

  const steps = ['Method', 'Details', 'Education', 'Resume', 'Questions', 'Review'];

  return (
    <AppBackgroundShell>
      {showToast && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-100 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl shadow-lg flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span className="text-sm font-bold">{toastMessage}</span>
        </div>
      )}
      <div className="flex-1 max-w-4xl mx-auto w-full py-8 px-4" ref={pageTopRef}>
        <div className="mb-8">
          <Link to={`/job/${job.id}`} className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-indigo-600 transition-colors mb-6">
            <ChevronLeft className="w-4 h-4" /> Back to open positions
          </Link>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
            <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white mb-2">Apply for {job.title}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-4">Complete your application details and submit your resume for review.</p>
            <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-slate-500">
                <span className="px-2.5 py-1 bg-slate-100 rounded-md text-slate-700">{job.department}</span>
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5"/>{job.location}</span>
                {job.employmentType && <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5"/>{job.employmentType}</span>}
                {job.workMode && <span className="flex items-center gap-1"><Building2 className="w-3.5 h-3.5"/>{job.workMode}</span>}
            </div>
          </div>
        </div>

        {/* Stepper */}
        <div className="flex items-center justify-between mb-8 relative px-2">
          <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-1 bg-slate-200 dark:bg-slate-800 rounded-full z-0" />
          {steps.map((label, index) => {
            const stepNum = index + 1;
            const isActive = currentStep === stepNum;
            const isCompleted = currentStep > stepNum;
            return (
              <div key={label} className="relative z-10 flex flex-col items-center gap-2 bg-slate-50 dark:bg-slate-950 px-2">
                <div className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center font-bold text-xs md:text-sm transition-colors ${
                  isActive ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' : 
                  isCompleted ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 
                  'bg-white text-slate-400 border-2 border-slate-200 dark:bg-slate-800 dark:border-slate-700'
                }`}>
                  {isCompleted ? <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" /> : stepNum}
                </div>
                <span className={`text-[10px] md:text-xs font-bold ${isActive || isCompleted ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400'} hidden md:block`}>{label}</span>
              </div>
            );
          })}
        </div>

        <PremiumGlassCard className="p-6 md:p-8">
          {currentStep === 1 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-3">Choose Application Method</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 {/* Option 1: Manual */}
                 <button onClick={() => { setApplicationMethod('manual'); handleNext(); }} className="flex flex-col text-left p-6 rounded-2xl border-2 border-slate-200 bg-white hover:border-indigo-500 hover:shadow-xl hover:shadow-indigo-500/10 transition-all group">
                    <div className="w-12 h-12 bg-slate-100 group-hover:bg-indigo-50 rounded-xl flex items-center justify-center mb-4 transition-colors">
                       <PenTool className="w-6 h-6 text-slate-600 group-hover:text-indigo-600" />
                    </div>
                    <h3 className="font-bold text-slate-900 mb-2">Fill Manually</h3>
                    <p className="text-sm font-medium text-slate-500 leading-relaxed">Enter your details step by step.</p>
                 </button>

                 {/* Option 2: Resume Autofill */}
                 <button onClick={() => { setApplicationMethod('resume'); }} className={`flex flex-col text-left p-6 rounded-2xl border-2 transition-all group ${applicationMethod === 'resume' ? 'border-indigo-500 shadow-xl shadow-indigo-500/10 bg-indigo-50/50' : 'border-slate-200 bg-white hover:border-indigo-500 hover:shadow-xl hover:shadow-indigo-500/10'}`}>
                    <div className="w-12 h-12 bg-slate-100 group-hover:bg-indigo-50 rounded-xl flex items-center justify-center mb-4 transition-colors">
                       <Sparkles className="w-6 h-6 text-slate-600 group-hover:text-indigo-600" />
                    </div>
                    <h3 className="font-bold text-slate-900 mb-2">Auto-fill with Resume</h3>
                    <p className="text-sm font-medium text-slate-500 leading-relaxed">Upload your resume and let AI fill your application details.</p>
                 </button>

                 {/* Option 3: LinkedIn */}
                 <button onClick={() => { setApplicationMethod('linkedin'); }} className={`flex flex-col text-left p-6 rounded-2xl border-2 transition-all group ${applicationMethod === 'linkedin' ? 'border-sky-500 shadow-xl shadow-sky-500/10 bg-sky-50/50' : 'border-slate-200 bg-white hover:border-sky-500 hover:shadow-xl hover:shadow-sky-500/10'}`}>
                    <div className="w-12 h-12 bg-slate-100 group-hover:bg-sky-50 rounded-xl flex items-center justify-center mb-4 transition-colors">
                       <Linkedin className="w-6 h-6 text-slate-600 group-hover:text-sky-600" />
                    </div>
                    <h3 className="font-bold text-slate-900 mb-2">Connect LinkedIn</h3>
                    <p className="text-sm font-medium text-slate-500 leading-relaxed">Connect your LinkedIn account securely to auto-fill your application details. You will review all information before submission.</p>
                 </button>
              </div>

              {/* Conditional Rendering for Auto-fill panels */}
              {applicationMethod === 'resume' && (
                 <div className="mt-8 p-6 bg-slate-50 border border-slate-200 rounded-2xl">
                    <h3 className="font-bold text-slate-900 mb-4">Upload your Resume</h3>
                    {uploadError && (
                         <div className="mb-4 p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-start gap-3">
                              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                              <div className="text-sm font-medium">
                                  {uploadError}
                              </div>
                         </div>
                    )}
                    <div className="bg-white p-8 rounded-2xl border-2 border-slate-200 border-dashed text-center hover:bg-slate-50 transition-colors">
                        {!file || uploadStatus === 'idle' || uploadStatus === 'failed' ? (
                            <>
                               <Upload className="w-8 h-8 text-slate-400 mx-auto mb-3" />
                               <p className="text-sm text-slate-600 font-medium mb-4">Accepted file types: PDF, TXT. Max file size: 5MB.</p>
                               <label className="inline-block px-6 py-2 bg-indigo-600 text-white font-bold rounded-xl cursor-pointer hover:bg-indigo-700">
                                   Browse File
                                   <input type="file" accept=".pdf,.txt" onChange={handleFileChange} className="hidden" />
                               </label>
                            </>
                        ) : uploadStatus === 'uploading' ? (
                             <div className="w-full max-w-md mx-auto py-4">
                                <div className="flex mb-2 items-center justify-between">
                                   <div><span className="text-xs font-semibold inline-block text-indigo-600">Extracting details...</span></div>
                                   <div className="text-right"><span className="text-xs font-semibold inline-block text-indigo-600">{uploadProgress}%</span></div>
                                </div>
                                <div className="overflow-hidden h-2 mb-4 text-xs flex rounded-full bg-indigo-100">
                                   <div style={{ width: `${uploadProgress}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-indigo-600 transition-all duration-300"></div>
                                </div>
                             </div>
                        ) : (
                             <div className="flex flex-col items-center py-4">
                                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                                <p className="font-bold text-slate-900">Variables Extracted Successfully</p>
                             </div>
                        )}
                    </div>
                    {file && uploadStatus === 'idle' && (
                        <div className="mt-4 flex justify-end">
                            <button onClick={() => simulateUploadAndExtract(file || undefined)} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700">Extract Details</button>
                        </div>
                    )}
                    {file && uploadStatus === 'success' && (
                        <div className="mt-4 flex flex-col md:flex-row justify-between items-center gap-4">
                            <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-200">
                                <CheckCircle2 className="w-5 h-5" />
                                <span className="font-bold text-sm">Extraction Complete</span>
                            </div>
                            <div className="flex gap-3 w-full md:w-auto">
                                <button onClick={() => { setFile(null); setUploadStatus('idle'); setUploadProgress(0); setSelectedResumeId(null); }} className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 flex-1 md:flex-none">Re-upload</button>
                                <button onClick={handleNext} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 flex items-center justify-center gap-2 flex-1 md:flex-none">Review Details <ChevronRight className="w-4 h-4" /></button>
                            </div>
                        </div>
                    )}
                 </div>
              )}

              {applicationMethod === 'linkedin' && (
                 <div className="mt-8 p-6 bg-sky-50 border border-sky-100 rounded-2xl">
                    <h3 className="font-bold text-sky-900 mb-4">LinkedIn Integration</h3>
                    {linkedinConfigured ? (
                        <div>
                           <p className="text-sm font-medium text-sky-800 mb-6">We will use your LinkedIn profile information only to help fill your job application. You can review and edit everything before submitting.</p>
                           <button onClick={() => { window.location.href = '/api/linkedin/auth'; }} className="px-6 py-3 bg-[#0A66C2] text-white rounded-xl font-bold flex items-center gap-2 hover:bg-[#004182] transition-colors shadow-sm">
                              Agree and Continue
                           </button>
                        </div>
                    ) : (
                        <div className="bg-white p-6 rounded-xl border border-sky-200 shadow-sm">
                           <h4 className="font-bold text-slate-900 mb-2">LinkedIn auto-fill is not connected yet</h4>
                           <p className="text-sm text-slate-600 font-medium mb-6">LinkedIn auto-fill requires official LinkedIn integration. You can still add your LinkedIn profile URL and continue manually or use resume auto-fill.</p>
                           <div className="mb-4">
                               <label className="block text-xs font-bold text-slate-700 mb-1">LinkedIn profile URL</label>
                               <input type="text" value={linkedInUrl} onChange={e => setLinkedInUrl(e.target.value)} placeholder="https://www.linkedin.com/in/username" className={`w-full bg-slate-50/50 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none transition-all font-medium text-slate-800 placeholder:text-slate-400 shadow-sm border ${linkedInUrl && !validateLinkedInUrl(linkedInUrl) ? 'border-rose-400 focus:ring-2 focus:ring-rose-500/30' : 'border-slate-200 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 hover:border-slate-300'}`} />
                               {linkedInUrl && !validateLinkedInUrl(linkedInUrl) && <p className="text-xs text-rose-500 font-bold mt-1">Please enter a valid LinkedIn profile URL.</p>}
                               <p className="text-xs text-slate-500 mt-2 font-medium">LinkedIn URL will be saved with your application. Auto-fill requires secure LinkedIn connection.</p>
                           </div>
                           <div className="flex flex-wrap gap-3 mt-8">
                               <button onClick={() => { 
                                 if(!linkedInUrl || validateLinkedInUrl(linkedInUrl)){ 
                                    triggerToast(linkedInUrl ? 'LinkedIn URL saved. Continuing manually.' : 'Continuing manually.'); 
                                    handleNext(); 
                                 } 
                               }} disabled={!!linkedInUrl && !validateLinkedInUrl(linkedInUrl)} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold disabled:opacity-50">
                                   {linkedInUrl ? 'Save & Continue Manually' : 'Continue Manually'}
                               </button>
                               <button onClick={() => { setApplicationMethod('resume'); }} className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl font-bold transition-colors">Use Resume Auto-fill</button>
                           </div>
                        </div>
                    )}
                 </div>
              )}
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-3">Personal Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Full Name *</label>
                  <input required value={fullName} onChange={e => setFullName(e.target.value)} placeholder="John Doe" className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all font-medium text-slate-800 placeholder:text-slate-400 shadow-sm hover:border-slate-300" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Email *</label>
                  <input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="john@example.com" className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all font-medium text-slate-800 placeholder:text-slate-400 shadow-sm hover:border-slate-300" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Phone Number *</label>
                  <input required value={phone} onChange={e => setPhone(e.target.value)} placeholder="+1 555-0000" className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all font-medium text-slate-800 placeholder:text-slate-400 shadow-sm hover:border-slate-300" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Current City *</label>
                  <input required value={currentCity} onChange={e => setCurrentCity(e.target.value)} placeholder="New York" className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all font-medium text-slate-800 placeholder:text-slate-400 shadow-sm hover:border-slate-300" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Preferred Location</label>
                  <input value={preferredLocation} onChange={e => setPreferredLocation(e.target.value)} placeholder="Optional" className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all font-medium text-slate-800 placeholder:text-slate-400 shadow-sm hover:border-slate-300" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">LinkedIn Profile URL (Optional)</label>
                  <input value={linkedInUrl} onChange={e => setLinkedInUrl(e.target.value)} placeholder="https://www.linkedin.com/in/username" className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all font-medium text-slate-800 placeholder:text-slate-400 shadow-sm hover:border-slate-300" />
                </div>
                <div className="col-span-full">
                  <label className="block text-xs font-bold text-slate-600 mb-1">Portfolio / Website URL (Optional)</label>
                  <input value={portfolioUrl} onChange={e => setPortfolioUrl(e.target.value)} placeholder="https://myportfolio.com" className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all font-medium text-slate-800 placeholder:text-slate-400 shadow-sm hover:border-slate-300" />
                </div>
              </div>
              <div className="flex justify-between pt-4">
                <button type="button" onClick={handlePrev} className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 flex items-center gap-2">
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
                <button type="button" onClick={handleNext} disabled={!fullName || !email || !phone || !currentCity} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-md hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2">
                  Next Step <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-3">Education & Experience</h2>
              
              <div className="space-y-6">
                 <div>
                    <h3 className="text-sm font-bold text-slate-800 mb-4">Education</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div>
                         <label className="block text-xs font-bold text-slate-600 mb-1">Highest Qualification</label>
                         <Combobox options={QUALIFICATION_OPTIONS} value={highestQualification} onChange={setHighestQualification} placeholder="Select or type your qualification..." />
                       </div>
                       <div>
                         <label className="block text-xs font-bold text-slate-600 mb-1">Degree / Course</label>
                         <Combobox options={DEGREE_OPTIONS} value={degree} onChange={setDegree} placeholder="Select or type your degree..." />
                       </div>
                       <div className="col-span-full">
                         <label className="block text-xs font-bold text-slate-600 mb-1">Education City (Optional)</label>
                         <Combobox options={INDIAN_CITIES} value={educationCity} onChange={(val) => {
                           setEducationCity(val);
                           if (!val) {
                             // Reset or keep them. Maybe just let them type what they want.
                           }
                         }} placeholder="Select the city of your education..." />
                       </div>
                       <div className="col-span-full md:col-span-1">
                         <label className="block text-xs font-bold text-slate-600 mb-1">University</label>
                         <Combobox options={activeUniversities} value={university} onChange={setUniversity} placeholder={educationCity ? "Select university in " + educationCity + "..." : "Select or type your university..."} />
                       </div>
                       <div className="col-span-full md:col-span-1">
                         <label className="block text-xs font-bold text-slate-600 mb-1">College / Institute / School</label>
                         <Combobox options={activeColleges} value={college} onChange={setCollege} placeholder={educationCity ? "Select college in " + educationCity + "..." : "Select or type your college/school..."} />
                       </div>
                       <div>
                         <label className="block text-xs font-bold text-slate-600 mb-1">Graduation Year</label>
                         <input value={graduationYear} onChange={e => setGraduationYear(e.target.value)} placeholder="YYYY" className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all font-medium text-slate-800 placeholder:text-slate-400 shadow-sm hover:border-slate-300" />
                       </div>
                       <div>
                         <label className="block text-xs font-bold text-slate-600 mb-1">Specialization</label>
                         <input value={specialization} onChange={e => setSpecialization(e.target.value)} placeholder="e.g. Finance" className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all font-medium text-slate-800 placeholder:text-slate-400 shadow-sm hover:border-slate-300" />
                       </div>
                    </div>
                 </div>

                 <div className="border-t border-slate-100 pt-6">
                    <h3 className="text-sm font-bold text-slate-800 mb-4">Experience</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div>
                         <label className="block text-xs font-bold text-slate-600 mb-1">Total Experience *</label>
                         <select required value={totalExperience} onChange={e => setTotalExperience(e.target.value)} className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all font-medium text-slate-800 shadow-sm hover:border-slate-300">
                            <option value="">Select Experience</option>
    <option value="No Experience">No Experience</option>
    <option value="Less than 1 year">Less than 1 year</option>
                            <option value="1-3 years">1-3 years</option>
                            <option value="3-5 years">3-5 years</option>
                            <option value="5-10 years">5-10 years</option>
                            <option value="10+ years">10+ years</option>
                         </select>
                       </div>
                       <div>
                         <label className="block text-xs font-bold text-slate-600 mb-1">Current Company</label>
                         <input value={currentCompany} onChange={e => setCurrentCompany(e.target.value)} placeholder="Company Name" className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all font-medium text-slate-800 placeholder:text-slate-400 shadow-sm hover:border-slate-300" />
                       </div>
                       <div>
                         <label className="block text-xs font-bold text-slate-600 mb-1">Current Role</label>
                         <input value={currentRole} onChange={e => setCurrentRole(e.target.value)} placeholder="Job Title" className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all font-medium text-slate-800 placeholder:text-slate-400 shadow-sm hover:border-slate-300" />
                       </div>
                       <div className="col-span-full">
                         <label className="block text-xs font-bold text-slate-600 mb-1">Key Skills *</label>
                         <input required value={skills} onChange={e => setSkills(e.target.value)} placeholder="Comma separated skills" className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all font-medium text-slate-800 placeholder:text-slate-400 shadow-sm hover:border-slate-300" />
                       </div>
                    </div>
                 </div>
              </div>

              <div className="flex justify-between pt-4 border-t border-slate-100">
                <button type="button" onClick={handlePrev} className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 flex items-center gap-2">
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
                <button type="button" onClick={handleNext} disabled={!totalExperience || !skills} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-md hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2">
                  Next Step <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-3">Resume Upload</h2>
              
              {applicationMethod === 'resume' && selectedResumeId ? (
                 <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-200 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                       <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                       <div>
                          <p className="font-bold text-slate-900">Resume already uploaded from Step 1</p>
                          <p className="text-sm font-medium text-emerald-700">{file?.name}</p>
                       </div>
                    </div>
                 </div>
              ) : (
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex flex-col items-center justify-center text-center">
                    {!file || uploadStatus === 'idle' ? (
                       <>
                          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4 text-indigo-500">
                             <Upload className="w-8 h-8" />
                          </div>
                          <h3 className="text-lg font-bold text-slate-800 mb-2">Upload your resume *</h3>
                          <p className="text-sm text-slate-500 font-medium mb-6 max-w-sm">Accepted formats: PDF, TXT.</p>
                          <label className="px-8 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-md hover:bg-indigo-700 cursor-pointer transition-colors">
                             Browse File
                             <input type="file" accept=".pdf,.txt" onChange={handleFileChange} className="hidden" />
                          </label>
                          {file && (
                             <div className="mt-6 px-4 py-2 bg-white rounded-lg border border-slate-200 flex items-center gap-3">
                                <FileText className="w-5 h-5 text-indigo-600" />
                                <span className="text-sm font-bold text-slate-700">{file.name}</span>
                                <button onClick={() => setFile(null)} className="text-slate-400 hover:text-red-500"><X className="w-4 h-4" /></button>
                             </div>
                          )}
                          {file && (
                             <button onClick={() => simulateUploadAndExtract(file || undefined)} className="mt-4 px-6 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold shadow-md hover:bg-emerald-700 transition-colors">
                                Upload Resume
                             </button>
                          )}
                       </>
                    ) : uploadStatus === 'uploading' ? (
                       <div className="w-full max-w-md mx-auto py-8">
                          <div className="overflow-hidden h-2 mb-4 text-xs flex rounded-full bg-indigo-200">
                             <div style={{ width: `${uploadProgress}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-indigo-600 transition-all duration-300"></div>
                          </div>
                          <p className="text-sm font-bold text-slate-700">Uploading {file.name}...</p>
                       </div>
                    ) : (
                       <div className="flex flex-col items-center py-4">
                          <CheckCircle2 className="w-16 h-16 text-emerald-500 mb-4" />
                          <p className="text-lg font-bold text-slate-800 mb-1">Uploaded Successfully</p>
                          <div className="px-4 py-2 bg-white rounded-lg border border-slate-200 flex items-center gap-3 mt-4">
                             <FileText className="w-5 h-5 text-indigo-600" />
                             <span className="text-sm font-bold text-slate-700">{file.name}</span>
                          </div>
                       </div>
                    )}
                  </div>
                </div>
              )}
              
              <div className="flex justify-between pt-4">
                <button type="button" onClick={handlePrev} className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 flex items-center gap-2">
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
                <button type="button" onClick={handleNext} disabled={!selectedResumeId} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-md hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2">
                  Next Step <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {currentStep === 5 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-3">Additional Questions</h2>
              <div className="space-y-4">
                 <div>
                   <label className="block text-sm font-bold text-slate-700 mb-2">Why are you interested in this role?</label>
                   <textarea required rows={4} value={whyInterested} onChange={e => setWhyInterested(e.target.value)} className="w-full bg-slate-50/50 border border-slate-200 rounded-xl p-4 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all font-medium text-slate-800 placeholder:text-slate-400 shadow-sm hover:border-slate-300 resize-none" placeholder="Share your motivation..." />
                 </div>
                 <div>
                   <label className="block text-sm font-bold text-slate-700 mb-2">What makes you suitable for this position?</label>
                   <textarea required rows={4} value={whatMakesSuitable} onChange={e => setWhatMakesSuitable(e.target.value)} className="w-full bg-slate-50/50 border border-slate-200 rounded-xl p-4 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all font-medium text-slate-800 placeholder:text-slate-400 shadow-sm hover:border-slate-300 resize-none" placeholder="Highlight your relevant experience..." />
                 </div>
              </div>

              <div className="flex justify-between pt-4 border-t border-slate-100">
                <button type="button" onClick={handlePrev} className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 flex items-center gap-2">
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
                <button type="button" onClick={handleNext} disabled={!whatMakesSuitable || !whyInterested} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-md hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2">
                  Review Application <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {currentStep === 6 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-3">Review & Submit</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-6 rounded-2xl border border-slate-200 text-sm">
                 <div className="space-y-4 col-span-full md:col-span-1">
                    <h3 className="font-bold text-slate-900 text-base border-b border-slate-200 pb-2">Job Applied For</h3>
                    <div><p className="text-slate-500 font-medium">Title</p><p className="font-bold text-slate-900">{job.title}</p></div>
                    <div><p className="text-slate-500 font-medium">Department</p><p className="font-bold text-slate-900">{job.department}</p></div>
                    <div><p className="text-slate-500 font-medium">Location</p><p className="font-bold text-slate-900">{job.location}</p></div>
                 </div>

                 <div className="space-y-4 col-span-full md:col-span-1">
                    <h3 className="font-bold text-slate-900 text-base border-b border-slate-200 pb-2">Personal Details</h3>
                    <div><p className="text-slate-500 font-medium">Full Name</p><p className="font-bold text-slate-900">{fullName}</p></div>
                    <div><p className="text-slate-500 font-medium">Email</p><p className="font-bold text-slate-900">{email}</p></div>
                    <div><p className="text-slate-500 font-medium">LinkedIn URL</p><p className="font-bold text-slate-900">{linkedInUrl || '-'}</p></div>
                 </div>

                 <div className="space-y-4 col-span-full md:col-span-1">
                    <h3 className="font-bold text-slate-900 text-base border-b border-slate-200 pb-2">Education & Experience</h3>
                    <div><p className="text-slate-500 font-medium">Degree/College</p><p className="font-bold text-slate-900">{degree} - {college}</p></div>
                    <div><p className="text-slate-500 font-medium">Experience / Current Role</p><p className="font-bold text-slate-900">{totalExperience} / {currentRole}</p></div>
                    <div><p className="text-slate-500 font-medium">Skills</p><div className="flex flex-wrap gap-2 mt-1">{skills.split(',').map(s => <span key={s} className="px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded font-bold text-xs">{s.trim()}</span>)}</div></div>
                 </div>

                 <div className="space-y-4 col-span-full md:col-span-1">
                    <h3 className="font-bold text-slate-900 text-base border-b border-slate-200 pb-2">Resume & Answers</h3>
                    <div><p className="text-slate-500 font-medium">Resume</p><p className="font-bold text-indigo-600 flex items-center gap-1 mt-1"><FileText className="w-4 h-4"/>{file?.name}</p></div>
                 </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                 <div className="space-y-4 bg-amber-50 border border-amber-100 p-6 rounded-2xl">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input required type="checkbox" checked={declarations} onChange={e => setDeclarations(e.target.checked)} className="mt-1 w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-600" />
                      <span className="text-sm font-medium text-slate-700 leading-relaxed">I confirm that the information provided is accurate.</span>
                    </label>
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input required type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="mt-1 w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-600" />
                      <span className="text-sm font-medium text-slate-700 leading-relaxed">I agree to be contacted regarding this application.</span>
                    </label>
                 </div>
                 
                 <div className="flex justify-between pt-4">
                   <button type="button" onClick={() => setCurrentStep(2)} className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 flex items-center gap-2">
                     <PenTool className="w-4 h-4" /> Edit Details
                   </button>
                   <button type="submit" disabled={!declarations || !consent} className="px-8 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-bold shadow-md hover:bg-emerald-700 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed hidden md:flex">
                     Submit Application
                   </button>
                   {/* Mobile version submit */}
                   <button type="submit" disabled={!declarations || !consent} className="px-8 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-bold shadow-md hover:bg-emerald-700 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed md:hidden">
                     Submit
                   </button>
                 </div>
              </form>
            </div>
          )}

        </PremiumGlassCard>
      </div>
    </AppBackgroundShell>
  );
}
