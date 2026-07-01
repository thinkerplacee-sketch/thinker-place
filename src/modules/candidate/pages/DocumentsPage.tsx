import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { FileText, Trash2, Download, Upload, FolderOpen } from 'lucide-react';
import { api, CandidateDocument } from '../../../lib/db';
import { useAuth } from '../../../hooks/useAuth';
import { AppBackgroundShell, PremiumGlassCard, PremiumEmptyState } from '../../../components/AccountModuleShared';

export function DocumentsPage() {
  const { profile } = useAuth();
  const userId = profile?.uid || 'guest';
  
  const [documents, setDocuments] = useState<any[]>([]);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    loadDocs();
  }, [userId]);

  const loadDocs = () => {
    // For now we persist documents locally using candidateStorage from Phase 1 or we can just adapt db
    const docs = JSON.parse(localStorage.getItem(`docs_${userId}`) || '[]');
    setDocuments(docs);
  };

  const saveDocs = (docs: any[]) => {
    localStorage.setItem(`docs_${userId}`, JSON.stringify(docs));
    setDocuments(docs);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const [isUploading, setIsUploading] = useState(false);

  const uploadAndParseResume = async (file: File) => {
    setIsUploading(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = error => reject(error);
      });

      const response = await fetch('/api/resume/parse', {
          method: 'POST',
          headers: {
              'Content-Type': 'application/json',
          },
          body: JSON.stringify({
              fileBase64: base64,
              fileName: file.name,
              mimeType: file.type || 'application/pdf'
          })
      });

      if (!response.ok) {
          throw new Error(`Failed to parse: ${response.statusText}`);
      }

      const data = await response.json();
      const parsed = data.data;

      // Update candidate profile
      let currentProfile = api.getCandidateProfile(userId) || { userId, fullName: profile?.name || '', email: profile?.email || '', phone: '', city: '', preferredLocation: '', education: '', currentOrganisation: '', currentDesignation: '', totalExperience: '', relevantExperience: '', skills: [], certifications: '', currentCTC: '', expectedCTC: '', noticePeriod: '', portfolioUrl: '', linkedinUrl: '' };
      
      const newProfile: any = {
          ...currentProfile,
      };

      if (parsed.firstName || parsed.lastName) {
          newProfile.firstName = parsed.firstName || '';
          newProfile.lastName = parsed.lastName || '';
          newProfile.fullName = (parsed.firstName && parsed.lastName ? `${parsed.firstName} ${parsed.lastName}` : parsed.firstName) || currentProfile.fullName;
      }
      if (parsed.phone) newProfile.phone = parsed.phone;
      if (parsed.email) newProfile.email = parsed.email;
      if (parsed.location) newProfile.city = parsed.location;
      if (parsed.linkedinUrl) newProfile.linkedinUrl = parsed.linkedinUrl;
      
      if (parsed.highestQualification || parsed.degree || parsed.college || parsed.university) {
          const eduParts = (currentProfile.education || '').split(' | ');
          const qd = (eduParts[0] || '').split(' - ');
          const hq = parsed.highestQualification || qd[0] || '';
          const deg = parsed.degree || qd[1] || '';
          const col = parsed.college || eduParts[1] || '';
          const uni = parsed.university || eduParts[2] || '';
          newProfile.education = `${hq} - ${deg} | ${col} | ${uni}`;
      }

      if (parsed.experienceYears) newProfile.totalExperience = parsed.experienceYears;
      if (parsed.currentCompany) newProfile.currentOrganisation = parsed.currentCompany;
      if (parsed.currentRole) newProfile.currentDesignation = parsed.currentRole;
      if (parsed.skills && Array.isArray(parsed.skills)) {
          newProfile.skills = Array.from(new Set([...(currentProfile.skills || []), ...parsed.skills]));
      }

      api.saveCandidateProfile(newProfile);

      // Save document
      const newDoc = {
        id: `doc-${Date.now()}`,
        name: file.name,
        type: 'Resume',
        size: (file.size / (1024 * 1024)).toFixed(1) + ' MB',
        uploadedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        status: 'Parsed'
      };
      saveDocs([newDoc, ...documents]);

    } catch (error) {
      console.error('Error parsing resume', error);
      // Fallback
      const newDoc = {
        id: `doc-${Date.now()}`,
        name: file.name,
        type: 'Resume',
        size: (file.size / (1024 * 1024)).toFixed(1) + ' MB',
        uploadedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        status: 'Uploaded'
      };
      saveDocs([newDoc, ...documents]);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      uploadAndParseResume(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      uploadAndParseResume(e.target.files[0]);
    }
  };

  const handleDelete = (id: string) => {
    saveDocs(documents.filter(d => d.id !== id));
  };

  return (
    <AppBackgroundShell>
      <div className="max-w-4xl mx-auto space-y-8 pb-16 mt-4">
        
        <PremiumGlassCard hoverLift={false}>
            <h1 className="text-3xl md:text-4xl font-heading font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-indigo-600 dark:from-white dark:to-cyan-400 tracking-tight">Your Documents</h1>
            <p className="text-sm text-slate-500 dark:text-cyan-100/60 mt-2 font-medium">Manage your resumes and background verification documents across all active applications.</p>
        </PremiumGlassCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-12">
          
          <PremiumGlassCard>
            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center text-center transition-all min-h-[280px] bg-white/50 dark:bg-slate-800/50 ${
                dragActive ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-500/10' : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-slate-700 border border-indigo-100/50 dark:border-slate-600 flex items-center justify-center text-indigo-600 dark:text-cyan-400 mb-4 shadow-sm">
                <Upload className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">Drag and drop your file here</h3>
              <p className="text-xs text-slate-400 font-medium max-w-xs mb-4">Supports PDF, DOC, DOCX up to 5MB</p>
              
              <label className="px-5 py-2.5 bg-indigo-600 dark:bg-cyan-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 dark:hover:bg-cyan-700 transition-colors cursor-pointer shadow-sm">
                Choose File
                <input type="file" className="hidden" onChange={handleFileChange} accept=".pdf,.doc,.docx" />
              </label>
            </div>
          </PremiumGlassCard>

          <PremiumGlassCard>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-indigo-500 dark:text-cyan-400" /> Uploaded Resumes
              </h3>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {documents.length === 0 ? (
                <div className="py-8">
                  <PremiumEmptyState message="No resumes uploaded yet." icon={FileText} />
                </div>
              ) : (
                documents.map(doc => (
                  <div key={doc.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-slate-800 flex items-center justify-center text-indigo-600 dark:text-cyan-400 shrink-0 border border-indigo-100 dark:border-slate-700">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{doc.name}</p>
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">
                          <span>{doc.size}</span>
                          <span>&bull;</span>
                          <span>{doc.uploadedAt}</span>
                          <span>&bull;</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">{doc.status}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button onClick={() => handleDelete(doc.id)} className="p-2 bg-slate-50 hover:bg-red-50 dark:bg-slate-800 dark:hover:bg-red-500/10 rounded-lg text-slate-400 hover:text-red-600 transition-all border border-slate-200 dark:border-slate-700">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </PremiumGlassCard>
          
        </div>
      </div>
    </AppBackgroundShell>
  );
}
