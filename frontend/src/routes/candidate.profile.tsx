import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard } from "@/components/candidate/ui";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Save,
  Upload,
  FileText,
  Linkedin,
  Globe,
  Plus,
  Edit2,
  GraduationCap,
  Briefcase,
  Trash2,
  Loader2,
  Sparkles,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { candidateProfileService } from "@/services/candidateProfileService";
import { authService, UserSessionProfile } from "@/services/authService";
import { supabase } from "@/lib/supabaseClient";
import { extractResumeDetails } from "@/utils/resumeExtractor";
import { toast } from "sonner";

export const Route = createFileRoute("/candidate/profile")({ component: Profile });

function Field({
  label,
  value,
  type = "text",
  onChange,
}: {
  label: string;
  value?: string;
  type?: string;
  onChange?: (val: string) => void;
}) {
  return (
    <div>
      <Label className="text-xs font-semibold text-muted-foreground mb-1.5 block">{label}</Label>
      <Input
        value={value || ""}
        onChange={(e) => onChange?.(e.target.value)}
        type={type}
        className="rounded-xl h-10"
      />
    </div>
  );
}

function Profile() {
  const [profile, setProfile] = useState<UserSessionProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  // Modals state
  const [expRole, setExpRole] = useState("");
  const [expOrg, setExpOrg] = useState("");
  const [expPeriod, setExpPeriod] = useState("");
  const [expDialogOpen, setExpDialogOpen] = useState(false);

  const [eduDegree, setEduDegree] = useState("");
  const [eduInst, setEduInst] = useState("");
  const [eduYear, setEduYear] = useState("");
  const [eduDialogOpen, setEduDialogOpen] = useState(false);

  const [newSkill, setNewSkill] = useState("");
  const [newLang, setNewLang] = useState("");

  const handleAddExperience = async () => {
    if (!profile || !expRole || !expOrg) return;
    const history = [...(profile.experience_history || [])];
    history.push({ role: expRole, org: expOrg, period: expPeriod });
    updateField("experience_history", history);
    setExpRole("");
    setExpOrg("");
    setExpPeriod("");
    setExpDialogOpen(false);
    try {
      await candidateProfileService.updateProfile(profile.id, { experience_history: history });
    } catch (e) {}
  };

  const handleAddEducation = async () => {
    if (!profile || !eduDegree || !eduInst) return;
    const history = [...(profile.education_history || [])];
    history.push({ degree: eduDegree, institution: eduInst, year: eduYear });
    updateField("education_history", history);
    setEduDegree("");
    setEduInst("");
    setEduYear("");
    setEduDialogOpen(false);
    try {
      await candidateProfileService.updateProfile(profile.id, { education_history: history });
    } catch (e) {}
  };

  const handleAddSkill = async () => {
    if (!profile || !newSkill) return;
    const skills = [...(profile.skills_list || [])];
    if (!skills.includes(newSkill)) skills.push(newSkill);
    updateField("skills_list", skills);
    setNewSkill("");
    try {
      await candidateProfileService.updateProfile(profile.id, { skills_list: skills });
    } catch (e) {}
  };

  const handleAddLanguage = async () => {
    if (!profile || !newLang) return;
    const langs = [...(profile.languages_list || [])];
    if (!langs.includes(newLang)) langs.push(newLang);
    updateField("languages_list", langs);
    setNewLang("");
    try {
      await candidateProfileService.updateProfile(profile.id, { languages_list: langs });
    } catch (e) {}
  };
  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const user = await authService.getCurrentSessionProfile();
      if (user) {
        const fullProfile = await candidateProfileService.getProfile(user.id);
        setProfile(fullProfile);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    try {
      await candidateProfileService.updateProfile(profile.id, profile);
      // reload
      await loadProfile();
      toast.success("Profile updated successfully!");
    } catch (e) {
      console.error(e);
      toast.error("Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const updateField = (field: keyof UserSessionProfile, value: any) => {
    if (profile) setProfile({ ...profile, [field]: value });
  };

  const handleResumeUploadOnProfile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && profile) {
      const file = e.target.files[0];
      setUploadingResume(true);
      try {
        const updatedProfile = await candidateProfileService.parseResumeAndPopulate(
          profile.id,
          file,
        );
        setProfile(updatedProfile);
        toast.success("Profile auto-filled from uploaded resume!");
      } catch (err: any) {
        console.error(err);
        toast.error(err.message || "Failed to parse resume.");
      } finally {
        setUploadingResume(false);
        e.target.value = "";
      }
    }
  };

  const handleSyncPastApplication = async () => {
    if (!profile) return;
    setUploadingResume(true);
    try {
      const { data: apps } = await supabase
        .from("applications")
        .select("id")
        .eq("candidate_id", profile.id)
        .order("created_at", { ascending: false });

      if (apps && apps.length > 0) {
        const { data: resumeRec } = await supabase
          .from("resumes")
          .select("*")
          .eq("application_id", apps[0].id)
          .maybeSingle();

        if (resumeRec?.parsed_text) {
          const details = await extractResumeDetails(resumeRec.parsed_text);
          const skillsList = details.skills
            ? details.skills
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
            : [];
          const updates: Partial<UserSessionProfile> = {};
          if (skillsList.length > 0) updates.skills_list = skillsList;
          if (details.currentRole) updates.current_title = details.currentRole;
          if (details.currentCompany) updates.current_company = details.currentCompany;
          if (details.experienceLevel) updates.total_experience = details.experienceLevel;
          if (details.city) updates.location = details.city;
          if (details.phone) updates.phone = details.phone;

          const expHistory: any[] = [];
          if (details.currentRole || details.currentCompany) {
            expHistory.push({
              role: details.currentRole || "Professional Role",
              org: details.currentCompany || "Company",
              period: details.experienceLevel || "Present",
            });
          }
          if (expHistory.length > 0) updates.experience_history = expHistory;

          const eduHistory: any[] = [];
          if (details.degree || details.university || details.education) {
            eduHistory.push({
              degree: details.degree || details.education || "Degree",
              institution: details.university || "Institution",
              year: "Completed",
            });
          }
          if (eduHistory.length > 0) updates.education_history = eduHistory;
          if (details.currentRole || details.name) {
            updates.summary = `Synced summary from resume. Role: ${details.currentRole || "N/A"}, Experience: ${details.experienceLevel || "N/A"}.`;
          }

          const updated = await candidateProfileService.updateProfile(profile.id, updates);
          setProfile(updated);
          toast.success("Profile synced from your latest application resume!");
          return;
        }
      }
      toast.info("No past application resume text found.");
    } catch (err) {
      console.error(err);
      toast.error("Failed to sync past application data.");
    } finally {
      setUploadingResume(false);
    }
  };

  if (loading || !profile) {
    return (
      <div className="p-8 text-center">
        <Loader2 className="animate-spin h-8 w-8 mx-auto text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24">
      <PageHeader
        title="My Profile"
        subtitle="Keep your profile up to date to get better opportunities."
        action={
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="rounded-xl gap-2 hover:bg-primary/10 hover:text-primary transition-colors relative"
              disabled={uploadingResume}
            >
              {uploadingResume ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              {uploadingResume ? "Parsing..." : "Upload Resume"}
              <input
                type="file"
                accept=".pdf,.txt,.doc,.docx"
                onChange={handleResumeUploadOnProfile}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            </Button>
            <Button
              variant="outline"
              className="rounded-xl gap-2 hover:bg-primary/10 hover:text-primary transition-colors"
              onClick={handleSyncPastApplication}
              disabled={uploadingResume}
            >
              {uploadingResume ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {uploadingResume ? "Syncing..." : "Sync from Past Application"}
            </Button>
          </div>
        }
      />

      {/* Header card */}
      <Card className="rounded-2xl border-border shadow-soft overflow-hidden">
        <div className="h-28 bg-gradient-to-r from-primary via-purple-accent to-info" />
        <CardContent className="pt-0 pb-6 px-6">
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-end gap-4 -mt-10">
            <Avatar className="h-24 w-24 border-4 border-card shadow-elevate bg-muted">
              {profile.avatar_url ? (
                <AvatarImage src={profile.avatar_url} />
              ) : (
                <AvatarFallback>{profile.name?.charAt(0) || "U"}</AvatarFallback>
              )}
            </Avatar>
            <div className="pb-2 min-w-0">
              <h2 className="text-xl font-bold truncate">{profile.name}</h2>
              <p className="text-sm text-muted-foreground truncate">
                {profile.current_title || "Update your title"} ·{" "}
                {profile.location || "Add Location"}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <Badge
                  className="rounded-full bg-success/10 text-success border-success/20"
                  variant="outline"
                >
                  Open to work
                </Badge>
                {profile.linkedin && (
                  <Badge variant="outline" className="rounded-full">
                    <Linkedin className="h-3 w-3 mr-1" />
                    LinkedIn
                  </Badge>
                )}
                {profile.portfolio_url && (
                  <Badge variant="outline" className="rounded-full">
                    <Globe className="h-3 w-3 mr-1" />
                    Portfolio
                  </Badge>
                )}
              </div>
            </div>
            <Button variant="outline" className="rounded-xl gap-2 shrink-0">
              <Edit2 className="h-4 w-4" />
              Edit Cover
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <SectionCard
            title="Personal Information"
            action={
              <Button size="sm" variant="ghost">
                <Edit2 className="h-4 w-4" />
              </Button>
            }
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <Field
                label="Full Name"
                value={profile.name}
                onChange={(v) => updateField("name", v)}
              />
              <Field label="Email" value={profile.email} />
              <Field
                label="Phone"
                value={profile.phone || ""}
                onChange={(v) => updateField("phone", v)}
                type="tel"
              />
              <Field
                label="Date of Birth"
                value={profile.date_of_birth || ""}
                onChange={(v) => updateField("date_of_birth", v)}
                type="date"
              />
              <Field
                label="Location"
                value={profile.location || ""}
                onChange={(v) => updateField("location", v)}
              />
              <Field
                label="Nationality"
                value={profile.nationality || ""}
                onChange={(v) => updateField("nationality", v)}
              />
            </div>
          </SectionCard>

          <SectionCard title="Professional Information">
            <div className="grid sm:grid-cols-2 gap-4">
              <Field
                label="Current Title"
                value={profile.current_title || ""}
                onChange={(v) => updateField("current_title", v)}
              />
              <Field
                label="Current Company"
                value={profile.current_company || ""}
                onChange={(v) => updateField("current_company", v)}
              />
              <Field
                label="Total Experience"
                value={profile.total_experience || ""}
                onChange={(v) => updateField("total_experience", v)}
              />
              <Field
                label="Notice Period"
                value={profile.notice_period || ""}
                onChange={(v) => updateField("notice_period", v)}
              />
            </div>
            <div className="mt-4">
              <Label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                Summary
              </Label>
              <Textarea
                rows={4}
                className="rounded-xl"
                value={profile.summary || ""}
                onChange={(e) => updateField("summary", e.target.value)}
                placeholder="Brief summary about your professional background..."
              />
            </div>
          </SectionCard>

          <SectionCard
            title="Experience"
            action={
              <Dialog open={expDialogOpen} onOpenChange={setExpDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline" className="rounded-xl gap-1">
                    <Plus className="h-4 w-4" />
                    Add
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px] bg-background border-border">
                  <DialogHeader>
                    <DialogTitle>Add Experience</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <Field label="Role / Title" value={expRole} onChange={setExpRole} />
                    <Field label="Company / Organization" value={expOrg} onChange={setExpOrg} />
                    <Field
                      label="Period (e.g. 2020 - 2022)"
                      value={expPeriod}
                      onChange={setExpPeriod}
                    />
                    <Button onClick={handleAddExperience} className="w-full mt-2">
                      Save Experience
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            }
          >
            <div className="space-y-3">
              {(profile.experience_history || []).length > 0 ? (
                profile.experience_history!.map((e: any, i) => (
                  <div
                    key={i}
                    className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 rounded-xl border border-border p-4 hover:bg-muted/40 transition"
                  >
                    <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary grid place-items-center shrink-0">
                      <Briefcase className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold">{e.role}</div>
                      <div className="text-xs text-muted-foreground">
                        {e.org} · {e.period}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={async () => {
                          const history = [...profile.experience_history!];
                          history.splice(i, 1);
                          updateField("experience_history", history);
                          try {
                            await candidateProfileService.updateProfile(profile.id, {
                              experience_history: history,
                            });
                          } catch (e) {}
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-sm text-muted-foreground italic">
                  No experience added yet. Upload resume to parse automatically.
                </div>
              )}
            </div>
          </SectionCard>

          <SectionCard
            title="Education"
            action={
              <Dialog open={eduDialogOpen} onOpenChange={setEduDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline" className="rounded-xl gap-1">
                    <Plus className="h-4 w-4" />
                    Add
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px] bg-background border-border">
                  <DialogHeader>
                    <DialogTitle>Add Education</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <Field label="Degree / Certificate" value={eduDegree} onChange={setEduDegree} />
                    <Field label="Institution" value={eduInst} onChange={setEduInst} />
                    <Field label="Year" value={eduYear} onChange={setEduYear} />
                    <Button onClick={handleAddEducation} className="w-full mt-2">
                      Save Education
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            }
          >
            {(profile.education_history || []).length > 0 ? (
              profile.education_history!.map((e: any, i) => (
                <div
                  key={i}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 rounded-xl border border-border p-4 mb-3"
                >
                  <div className="h-10 w-10 rounded-xl bg-purple-accent/10 text-purple-accent grid place-items-center shrink-0">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold">{e.degree}</div>
                    <div className="text-xs text-muted-foreground">
                      {e.institution} · {e.year}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      const history = [...profile.education_history!];
                      history.splice(i, 1);
                      updateField("education_history", history);
                      try {
                        await candidateProfileService.updateProfile(profile.id, {
                          education_history: history,
                        });
                      } catch (e) {}
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))
            ) : (
              <div className="text-sm text-muted-foreground italic">No education added yet.</div>
            )}
          </SectionCard>

          <SectionCard title="Skills & Languages">
            <Label className="text-xs font-semibold text-muted-foreground mb-2 block">Skills</Label>
            <div className="flex flex-wrap gap-2 mb-4">
              {(profile.skills_list || []).map((s: string, idx) => (
                <Badge key={`${s}-${idx}`} variant="secondary" className="rounded-full px-3 py-1">
                  {s}{" "}
                  <button
                    className="ml-1.5 text-muted-foreground hover:text-destructive"
                    onClick={async () => {
                      const skills = [...profile.skills_list!];
                      skills.splice(idx, 1);
                      updateField("skills_list", skills);
                      try {
                        await candidateProfileService.updateProfile(profile.id, {
                          skills_list: skills,
                        });
                      } catch (e) {}
                    }}
                  >
                    ×
                  </button>
                </Badge>
              ))}
              <div className="flex gap-2">
                <Input
                  placeholder="New skill..."
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  className="h-7 text-xs rounded-full w-24"
                />
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full h-7 gap-1"
                  onClick={handleAddSkill}
                >
                  <Plus className="h-3 w-3" />
                  Add
                </Button>
              </div>
            </div>
            <Label className="text-xs font-semibold text-muted-foreground mb-2 block">
              Languages
            </Label>
            <div className="flex flex-wrap gap-2">
              {(profile.languages_list || []).map((s: string, idx) => (
                <Badge key={`${s}-${idx}`} variant="outline" className="rounded-full px-3 py-1">
                  {s}{" "}
                  <button
                    className="ml-1.5 text-muted-foreground hover:text-destructive"
                    onClick={async () => {
                      const langs = [...profile.languages_list!];
                      langs.splice(idx, 1);
                      updateField("languages_list", langs);
                      try {
                        await candidateProfileService.updateProfile(profile.id, {
                          languages_list: langs,
                        });
                      } catch (e) {}
                    }}
                  >
                    ×
                  </button>
                </Badge>
              ))}
              <div className="flex gap-2">
                <Input
                  placeholder="Language..."
                  value={newLang}
                  onChange={(e) => setNewLang(e.target.value)}
                  className="h-7 text-xs rounded-full w-24"
                />
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full h-7 gap-1"
                  onClick={handleAddLanguage}
                >
                  <Plus className="h-3 w-3" />
                  Add
                </Button>
              </div>
            </div>
          </SectionCard>
        </div>

        <div className="space-y-4">
          <SectionCard title="Links">
            <Field
              label="LinkedIn URL"
              value={profile.linkedin || ""}
              onChange={(v) => updateField("linkedin", v)}
            />
            <div className="h-3" />
            <Field
              label="Portfolio URL"
              value={profile.portfolio_url || ""}
              onChange={(v) => updateField("portfolio_url", v)}
            />
          </SectionCard>
        </div>
      </div>

      {/* Sticky save */}
      <div className="fixed bottom-6 right-6 md:right-8 z-40 flex gap-2">
        <Button
          variant="outline"
          onClick={() => loadProfile()}
          className="rounded-xl shadow-elevate"
        >
          Discard
        </Button>
        <Button onClick={handleSave} disabled={saving} className="rounded-xl shadow-elevate gap-2">
          {saving ? <Loader2 className="animate-spin h-4 w-4" /> : <Save className="h-4 w-4" />}
          Save Changes
        </Button>
      </div>
    </div>
  );
}
