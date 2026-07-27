import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { useJobs } from "@/hooks/useJobs";
import { JobData } from "@/services/jobService";
import { JobStatusType, JobStatus } from "@/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Search,
  Copy,
  Trash2,
  Edit,
  Briefcase,
  Building2,
  MapPin,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/jobs")({
  component: AdminJobs,
});

function AdminJobs() {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedStatus, setSelectedStatus] = React.useState<string>("ALL");
  const { jobs, isLoading, createJob, updateJob, deleteJob, duplicateJob } = useJobs({
    search: searchQuery || undefined,
  });

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingJob, setEditingJob] = React.useState<JobData | null>(null);

  // Form States
  const [title, setTitle] = React.useState("");
  const [department, setDepartment] = React.useState("");
  const [location, setLocation] = React.useState("");
  const [type, setType] = React.useState<any>("Full-time");
  const [experienceLevel, setExperienceLevel] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [requirements, setRequirements] = React.useState("");
  const [status, setStatus] = React.useState<JobStatusType>("Draft");

  React.useEffect(() => {
    if (editingJob) {
      setTitle(editingJob.title);
      setDepartment(editingJob.department);
      setLocation(editingJob.location);
      setType(editingJob.type);
      setExperienceLevel(editingJob.experience_level);
      setDescription(editingJob.description);
      setRequirements(editingJob.requirements);
      setStatus(editingJob.status);
    } else {
      setTitle("");
      setDepartment("");
      setLocation("");
      setType("Full-time");
      setExperienceLevel("");
      setDescription("");
      setRequirements("");
      setStatus("Draft");
    }
  }, [editingJob, dialogOpen]);

  const handleOpenCreate = () => {
    setEditingJob(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (job: JobData) => {
    setEditingJob(job);
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload: Omit<JobData, "id" | "created_at" | "updated_at"> = {
      title,
      department,
      location,
      type,
      experience_level: experienceLevel,
      description,
      requirements,
      status,
    };

    try {
      if (editingJob && editingJob.id) {
        await updateJob({ id: editingJob.id, job: payload });
        toast.success("Job posting updated successfully!");
      } else {
        await createJob(payload);
        toast.success("Job posting created successfully!");
      }
      setDialogOpen(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to save job posting.");
    }
  };

  const handleDuplicate = async (id: string) => {
    try {
      await duplicateJob(id);
      toast.success("Job duplicated successfully!");
    } catch (err: any) {
      toast.error(err.message || "Failed to duplicate job.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this job posting?")) return;
    try {
      await deleteJob(id);
      toast.success("Job deleted successfully!");
    } catch (err: any) {
      toast.error(err.message || "Failed to delete job.");
    }
  };

  const filteredJobs = jobs.filter((job) => {
    if (selectedStatus === "ALL") return true;
    return job.status === selectedStatus;
  });

  return (
    <main className="flex-1 p-4 md:p-8 space-y-6 w-full max-w-full overflow-y-auto overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Job Management</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create, publish, and manage all corporate career postings.
          </p>
        </div>
        <Button onClick={handleOpenCreate} className="rounded-xl gap-2 shadow-soft shrink-0">
          <Plus className="h-4 w-4" /> Add New Job
        </Button>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search job title or department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 rounded-xl bg-card border-border"
          />
        </div>
        <div className="w-full sm:w-48 shrink-0">
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger className="rounded-xl bg-card border-border">
              <SelectValue placeholder="Status Filter" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="ALL">All Statuses</SelectItem>
              <SelectItem value="Published">Published</SelectItem>
              <SelectItem value="Draft">Draft</SelectItem>
              <SelectItem value="Closed">Closed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="rounded-[2rem] border border-border shadow-soft bg-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center space-y-4">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto" />
            <p className="text-xs text-muted-foreground">Loading job postings...</p>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="p-16 text-center space-y-4">
            <div className="mx-auto h-12 w-12 rounded-xl bg-muted grid place-items-center text-muted-foreground">
              <Briefcase className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-sm">No jobs found</h3>
              <p className="text-xs text-muted-foreground">
                Create a new posting to populate the directory.
              </p>
            </div>
            <Button variant="outline" onClick={handleOpenCreate} className="rounded-xl">
              Create Job Posting
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-border hover:bg-transparent">
                  <TableHead className="w-[260px] font-bold">Job Title</TableHead>
                  <TableHead className="font-bold">Department</TableHead>
                  <TableHead className="font-bold">Location</TableHead>
                  <TableHead className="font-bold">Type</TableHead>
                  <TableHead className="font-bold">Status</TableHead>
                  <TableHead className="text-right font-bold w-[160px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredJobs.map((job) => (
                  <TableRow
                    key={job.id}
                    className="border-b border-border hover:bg-muted/40 transition"
                  >
                    <TableCell className="font-semibold text-foreground align-middle">
                      <div className="flex items-center gap-2">
                        <span className="truncate">{job.title}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground align-middle">
                      {job.department}
                    </TableCell>
                    <TableCell className="text-muted-foreground align-middle">
                      <div className="flex items-center gap-1.5 text-xs">
                        <MapPin className="h-3.5 w-3.5" /> {job.location}
                      </div>
                    </TableCell>
                    <TableCell className="align-middle">
                      <Badge
                        variant="outline"
                        className="rounded-full border-border bg-muted/40 font-medium"
                      >
                        {job.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="align-middle">
                      <Badge
                        className={`rounded-full px-2 py-0.5 border-transparent font-bold text-[10px] ${
                          job.status === "Published"
                            ? "bg-success/15 text-success"
                            : job.status === "Draft"
                              ? "bg-warning/15 text-warning"
                              : "bg-destructive/15 text-destructive"
                        }`}
                      >
                        {job.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right align-middle">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenEdit(job)}
                          className="h-8 w-8 rounded-lg hover:bg-muted"
                          title="Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => job.id && handleDuplicate(job.id)}
                          className="h-8 w-8 rounded-lg hover:bg-muted"
                          title="Duplicate"
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => job.id && handleDelete(job.id)}
                          className="h-8 w-8 rounded-lg hover:bg-destructive/10 text-destructive hover:text-destructive"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Create / Edit Dialog Modal */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[620px] rounded-[2rem] border-border shadow-elevate max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-primary" />
              {editingJob ? "Edit Job Posting" : "Create New Job Posting"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="title"
                  className="font-semibold text-xs text-muted-foreground uppercase"
                >
                  Job Title
                </Label>
                <Input
                  id="title"
                  required
                  placeholder="e.g. Senior Frontend Engineer"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="rounded-xl border-border bg-muted/20"
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="department"
                  className="font-semibold text-xs text-muted-foreground uppercase"
                >
                  Department
                </Label>
                <Input
                  id="department"
                  required
                  placeholder="e.g. Engineering"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="rounded-xl border-border bg-muted/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="location"
                  className="font-semibold text-xs text-muted-foreground uppercase"
                >
                  Location
                </Label>
                <Input
                  id="location"
                  required
                  placeholder="e.g. Bengaluru, India"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="rounded-xl border-border bg-muted/20"
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="type"
                  className="font-semibold text-xs text-muted-foreground uppercase"
                >
                  Employment Type
                </Label>
                <Select value={type} onValueChange={(val: any) => setType(val)}>
                  <SelectTrigger className="rounded-xl border-border bg-muted/20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="Full-time">Full-time</SelectItem>
                    <SelectItem value="Part-time">Part-time</SelectItem>
                    <SelectItem value="Contract">Contract</SelectItem>
                    <SelectItem value="Internship">Internship</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="exp"
                  className="font-semibold text-xs text-muted-foreground uppercase"
                >
                  Experience Level
                </Label>
                <Input
                  id="exp"
                  required
                  placeholder="e.g. 3-5 years"
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="rounded-xl border-border bg-muted/20"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="desc"
                className="font-semibold text-xs text-muted-foreground uppercase"
              >
                Job Description
              </Label>
              <Textarea
                id="desc"
                required
                placeholder="Detail core team, mission, and day-to-day responsibilities..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="rounded-xl border-border bg-muted/20 h-24"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="reqs"
                className="font-semibold text-xs text-muted-foreground uppercase"
              >
                Requirements (comma-separated skills)
              </Label>
              <Textarea
                id="reqs"
                required
                placeholder="React, TypeScript, TailwindCSS, Node.js"
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                className="rounded-xl border-border bg-muted/20 h-20"
              />
              <span className="text-[10px] text-muted-foreground">
                List key technologies candidates must match during resume screening.
              </span>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="status"
                className="font-semibold text-xs text-muted-foreground uppercase"
              >
                Publishing Status
              </Label>
              <Select value={status} onValueChange={(val: JobStatusType) => setStatus(val)}>
                <SelectTrigger className="rounded-xl border-border bg-muted/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="Published">Published (Live on Careers Portal)</SelectItem>
                  <SelectItem value="Draft">Draft (Internal recruitment only)</SelectItem>
                  <SelectItem value="Closed">Closed (Archived)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <DialogFooter className="pt-2 flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="rounded-xl flex-1"
              >
                Cancel
              </Button>
              <Button type="submit" className="rounded-xl flex-1 shadow-soft">
                {editingJob ? "Save Changes" : "Publish Job"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
