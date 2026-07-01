const fs = require('fs');
let text = fs.readFileSync('src/modules/admin/pages/AdminCandidatesPage.tsx', 'utf8');
const start_marker = '            {/* Right Side: Application Detail */}';
const end_marker = '          </div>\n        )}\n\n        {activeTab === \'assessment\' && (';
const start_idx = text.indexOf(start_marker);
const end_idx = text.indexOf(end_marker);
if (start_idx === -1 || end_idx === -1) {
    console.error('Markers not found!');
    process.exit(1);
}
let new_content = `            {/* Right Side: Application Detail */}
            <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
              {selectedApp ? (
                <div className="flex-1 overflow-y-auto w-full custom-scrollbar">
                  <div className="p-8 border-b border-slate-100 sticky top-0 bg-white/90 backdrop-blur-md z-10 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div>
                        <h2 className="text-2xl font-bold font-display text-slate-900">{selectedApp.candidateDetails?.fullName || 'Anonymous Candidate'}</h2>
                        <p className="text-sm font-medium text-slate-500 mt-1">Applied for <span className="font-bold text-slate-700">{selectedApp.jobDetails.title}</span> • {new Date(selectedApp.createdAt).toLocaleDateString()}</p>
                        <div className="flex flex-wrap gap-2 mt-4 text-xs font-bold text-slate-600">
                           <span className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-md border border-slate-200"><Mail className="w-3 h-3"/> {selectedApp.candidateDetails?.email || 'N/A'}</span>
                           <span className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-md border border-slate-200"><Phone className="w-3 h-3"/> {selectedApp.candidateDetails?.phone || 'N/A'}</span>
                           <span className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-md border border-slate-200"><MapPin className="w-3 h-3"/> {selectedApp.candidateDetails?.location || 'Remote'}</span>
                           <span className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-md border border-slate-200"><Briefcase className="w-3 h-3"/> {selectedApp.candidateDetails?.totalExperience || '0'} Years Exp</span>
                           <span className="flex items-center gap-1 bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md border border-indigo-200 uppercase tracking-widest">{selectedApp.stage}</span>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <select 
                          value={selectedApp.stage} 
                          onChange={(e) => updateStatus(selectedApp.id, e.target.value as ApplicationStage)}
                          className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold bg-white text-slate-700 shadow-sm cursor-pointer outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="Application Submitted">Application Submitted</option>
                          <option value="Resume Validation Pending">Resume Validation Pending</option>
                          <option value="Under HR review">Under HR review</option>
                          <option value="Assessment Assigned">Assessment Assigned</option>
                          <option value="Shortlisted">Shortlisted</option>
                          <option value="Talent Pool">Talent Pool</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="p-8 space-y-8 bg-slate-50/50">
                    
                    {/* Activity Timeline Mini */}
                    <div className="bg-white border text-sm border-slate-200 rounded-2xl p-6 shadow-sm">
                       <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                         <Clock className="w-4 h-4 text-indigo-500" /> Activity Timeline
                       </h4>
                       <div className="flex overflow-x-auto gap-4 pb-2">
                          {selectedApp.timeline.map((evt, idx) => (
                             <div key={idx} className="flex-shrink-0 flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-xs shrink-0">{idx+1}</div>
                                <div>
                                   <p className="text-xs font-bold text-slate-800">{evt.stage}</p>
                                   <p className="text-[10px] uppercase font-bold text-slate-400 mt-0.5">{new Date(evt.timestamp).toLocaleString()}</p>
                                </div>
                                {idx < selectedApp.timeline.length - 1 && <ChevronRight className="w-4 h-4 text-slate-300 ml-4 shrink-0" />}
                             </div>
                          ))}
                       </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                       {/* Resume Viewer */}
                       <div className="bg-white border text-sm border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col">
                          <div className="flex items-center justify-between mb-4">
                             <h4 className="font-bold text-slate-900 flex items-center gap-2">
                               <FileText className="w-4 h-4 text-indigo-500" /> Resume Document
                             </h4>
                             <span className="px-2 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg uppercase tracking-wider">File Verified</span>
                          </div>
                          <div className="flex-1 bg-slate-100 border border-slate-200 rounded-xl overflow-hidden flex flex-col items-center justify-center min-h-[400px]">
                             <FileText className="w-16 h-16 text-slate-300 mb-4" />
                             <p className="text-sm font-bold text-slate-500 mb-1">{selectedApp.candidateDetails?.fullName}_Resume.pdf</p>
                             <p className="text-xs font-semibold text-slate-400 mb-6">PDF Document</p>
                             <button className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-bold shadow-sm hover:bg-slate-50 transition-colors flex items-center gap-2">
                               <PlayCircle className="w-4 h-4" /> Open Resume Viewer
                             </button>
                          </div>
                       </div>

                       {/* AI Resume Analysis */}
                       <div className="bg-slate-900 border text-sm border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col relative overflow-hidden group">
                          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 pointer-events-none" />
                          <div className="flex items-center justify-between mb-6 relative z-10">
                             <h4 className="font-bold text-white flex items-center gap-2">
                               <Sparkles className="w-4 h-4 text-indigo-400" /> AI Resume Analysis
                             </h4>
                             {!selectedApp.screeningReport && (
                               <button onClick={runScreening} disabled={isScreening} className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold shadow-sm disabled:opacity-50 transition-colors flex items-center gap-2">
                                 {isScreening ? 'Processing...' : 'Run Analysis'}
                               </button>
                             )}
                          </div>
                          
                          {selectedApp.screeningReport ? (
                             <div className="relative z-10 flex flex-col gap-6">
                                <div className="flex items-center gap-4">
                                   <div className={\`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black \${selectedApp.screeningReport.totalScore >= 75 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}\`}>
                                      {selectedApp.screeningReport.totalScore}
                                   </div>
                                   <div>
                                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Match Score</p>
                                      <p className="text-sm font-medium text-slate-300 leading-relaxed max-w-[250px]">{selectedApp.screeningReport.experienceSummary || 'Candidate aligns moderately well with requirements.'}</p>
                                   </div>
                                </div>
                                
                                <div className="space-y-4">
                                   <div>
                                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Strengths</p>
                                      <div className="flex flex-wrap gap-2">
                                         {(selectedApp.screeningReport.jdMatched || []).map((sk: string, i: number) => (
                                            <span key={i} className="px-2 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold rounded-lg flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> {sk}</span>
                                         ))}
                                      </div>
                                   </div>
                                   <div>
                                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Gaps Detected</p>
                                      <div className="flex flex-wrap gap-2">
                                         {(selectedApp.screeningReport.jdMissing || []).map((sk: string, i: number) => (
                                            <span key={i} className="px-2 py-1 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold rounded-lg flex items-center gap-1"><AlertCircle className="w-3 h-3"/> {sk}</span>
                                         ))}
                                      </div>
                                   </div>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-3 mt-auto">
                                   {Object.entries(selectedApp.screeningReport.parameters || {}).slice(0, 4).map(([k, v]: any) => (
                                      <div key={k} className="bg-white/5 p-3 rounded-xl">
                                         <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{k.replace(/([A-Z])/g, ' $1').trim()}</p>
                                         <p className="text-sm font-black text-indigo-300">{v.score}</p>
                                      </div>
                                   ))}
                                </div>
                             </div>
                          ) : (
                             <div className="flex-1 flex flex-col items-center justify-center text-center p-6 border border-slate-700 border-dashed rounded-xl bg-slate-800/30">
                                <Target className="w-8 h-8 text-slate-500 mb-3" />
                                <p className="text-slate-400 font-medium text-sm">AI Analysis pending execution.</p>
                             </div>
                          )}
                       </div>
                    </div>

                    {/* HR Review Panel */}
                    <div className="bg-white border text-sm border-slate-200 rounded-2xl p-6 shadow-sm">
                       <h4 className="font-bold text-slate-900 mb-6 flex items-center gap-2">
                         <ShieldCheck className="w-5 h-5 text-indigo-500" /> HR Review Panel
                       </h4>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-4">
                             <div>
                                <label className="block text-xs font-bold text-slate-600 mb-2">Resume Validation</label>
                                <select 
                                  value={selectedApp.resumeValidationStatus || 'Pending'}
                                  onChange={(e) => setResumeVal(selectedApp.id, e.target.value as ResumeValidationStatus)}
                                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:ring-2 focus:ring-indigo-500 font-bold outline-none"
                                >
                                   <option value="Pending">Pending Validation</option>
                                   <option value="Validated">Validated</option>
                                   <option value="Manual Review Required">Manual Review</option>
                                </select>
                             </div>
                             <div>
                                <label className="block text-xs font-bold text-slate-600 mb-2">HR Conclusion</label>
                                <select 
                                  value={selectedApp.hrValidationStatus || 'Pending'}
                                  onChange={(e) => setHRVal(selectedApp.id, e.target.value as HRValidationStatus)}
                                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:ring-2 focus:ring-indigo-500 font-bold outline-none"
                                >
                                   <option value="Pending">Pending Conclusion</option>
                                   <option value="Approved">Approved & Finalized</option>
                                   <option value="Manual Review">Manual Review Required</option>
                                   <option value="Hold">Put on Hold</option>
                                   <option value="Rejected">Rejected</option>
                                </select>
                             </div>
                          </div>
                          <div>
                             <label className="block text-xs font-bold text-slate-600 mb-2">HR Private Notes</label>
                             <textarea 
                               rows={4}
                               className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 resize-none font-medium"
                               placeholder="Add internal notes about this candidate..."
                               defaultValue={selectedApp.hrNotes || ''}
                               onBlur={(e) => setHRVal(selectedApp.id, selectedApp.hrValidationStatus || 'Pending', e.target.value)}
                             />
                          </div>
                       </div>
                    </div>
                    
                    {/* Add spacer at bottom so scroll doesn't get cut off */}
                    <div className="h-10"></div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-slate-50/50">
                  <div className="w-20 h-20 rounded-full bg-white shadow-sm border border-slate-200 flex items-center justify-center mb-6">
                    <Target className="w-8 h-8 text-indigo-400" />
                  </div>
                  <h3 className="text-xl font-bold font-display text-slate-900">Select an Application</h3>
                  <p className="text-sm text-slate-500 mt-2 max-w-sm font-medium">Choose an applicant from the list to view their full profile and execute operations.</p>
                </div>
              )}
            </div>
`;
let new_text = text.substring(0, start_idx) + new_content + text.substring(end_idx);
fs.writeFileSync('src/modules/admin/pages/AdminCandidatesPage.tsx', new_text);
console.log('Updated AdminCandidatesPage.tsx');
