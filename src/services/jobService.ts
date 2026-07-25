// src/services/jobService.ts
import { supabase } from "@/lib/supabaseClient";
import { JobStatusType } from "@/constants";
import { ValidationError, ApiError } from "@/utils/errors";
import { auditService } from "./auditService";
import { isPlaceholderMode, localDB } from "./localDatabase";

export interface JobData {
  id?: string;
  title: string;
  department: string;
  location: string;
  type: "Full-time" | "Part-time" | "Contract" | "Internship";
  experience_level: string;
  salary_range?: string;
  description: string;
  requirements: string;
  status: JobStatusType;
  deadline?: string | null;
  created_at?: string;
  updated_at?: string;
}

export const jobService = {
  async getJobs(filters?: { status?: JobStatusType; search?: string }): Promise<JobData[]> {
    if (isPlaceholderMode()) {
      let list = localDB.getTable("thinker_place_jobs");
      if (filters?.status) {
        list = list.filter((j) => j.status === filters.status);
      }
      if (filters?.search) {
        const queryStr = filters.search.toLowerCase();
        list = list.filter(
          (j) =>
            j.title.toLowerCase().includes(queryStr) ||
            j.department.toLowerCase().includes(queryStr)
        );
      }
      return list;
    }

    let query = supabase.from("jobs").select("*");

    if (filters?.status) {
      query = query.eq("status", filters.status);
    }
    if (filters?.search) {
      query = query.or(`title.ilike.%${filters.search}%,department.ilike.%${filters.search}%`);
    }

    const { data, error } = await query.order("created_at", { ascending: false });
    if (error) {
      throw new ApiError(error.message);
    }
    return data as JobData[];
  },

  async getJobById(id: string): Promise<JobData> {
    if (isPlaceholderMode()) {
      const list = localDB.getTable("thinker_place_jobs");
      const job = list.find((j) => j.id === id);
      if (!job) throw new ApiError("Job posting not found.");
      return job;
    }

    const { data, error } = await supabase
      .from("jobs")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !data) {
      throw new ApiError(error?.message || "Job posting not found.");
    }
    return data as JobData;
  },

  validateJob(job: Partial<JobData>) {
    const errors: Record<string, string> = {};
    if (!job.title?.trim()) errors.title = "Job Title is required.";
    if (!job.department?.trim()) errors.department = "Department is required.";
    if (!job.location?.trim()) errors.location = "Location is required.";
    if (!job.type) errors.type = "Job Type is required.";
    if (!job.experience_level?.trim()) errors.experience_level = "Experience level is required.";
    if (!job.description?.trim()) errors.description = "Job Description is required.";
    if (!job.requirements?.trim()) errors.requirements = "Requirements are required.";
    
    if (job.deadline) {
      const deadlineDate = new Date(job.deadline);
      if (deadlineDate.getTime() < Date.now()) {
        errors.deadline = "Deadline date must be in the future.";
      }
    }

    if (Object.keys(errors).length > 0) {
      throw new ValidationError("Invalid job posting data", errors);
    }
  },

  async createJob(job: Omit<JobData, "id" | "created_at" | "updated_at">): Promise<JobData> {
    this.validateJob(job);

    if (isPlaceholderMode()) {
      const list = localDB.getTable("thinker_place_jobs");
      const newJob: JobData = {
        ...job,
        id: "job-" + Math.random().toString(36).substring(7),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      list.push(newJob);
      localDB.saveTable("thinker_place_jobs", list);

      const action = job.status === "Published" ? "Publish Job" : "Create Job";
      await auditService.logAction(action, { jobId: newJob.id, title: newJob.title });
      return newJob;
    }

    const { data, error } = await supabase
      .from("jobs")
      .insert([job])
      .select()
      .single();

    if (error || !data) {
      throw new ApiError(error?.message || "Could not create job posting.");
    }

    // Trigger Audit Log
    const action = job.status === "Published" ? "Publish Job" : "Create Job";
    await auditService.logAction(action, { jobId: data.id, title: data.title });

    return data as JobData;
  },

  async updateJob(id: string, job: Partial<JobData>): Promise<JobData> {
    if (isPlaceholderMode()) {
      const list = localDB.getTable("thinker_place_jobs");
      const index = list.findIndex((j) => j.id === id);
      if (index === -1) throw new ApiError("Job posting not found.");

      const currentJob = list[index];
      const updatedJob = {
        ...currentJob,
        ...job,
        updated_at: new Date().toISOString(),
      };
      
      const { id: _, created_at: __, updated_at: ___, ...validData } = updatedJob;
      this.validateJob(validData);

      list[index] = updatedJob;
      localDB.saveTable("thinker_place_jobs", list);

      const action = job.status === "Closed" ? "Close Job" : "Update Job";
      await auditService.logAction(action, {
        jobId: id,
        oldStatus: currentJob.status,
        newStatus: updatedJob.status,
        title: updatedJob.title
      });

      return updatedJob;
    }

    const currentJob = await this.getJobById(id);
    const updated = { ...currentJob, ...job };
    
    // Omit readonly DB columns from validation and update
    const { id: _, created_at: __, updated_at: ___, ...validData } = updated;
    this.validateJob(validData);

    const { data, error } = await supabase
      .from("jobs")
      .update(validData)
      .eq("id", id)
      .select()
      .single();

    if (error || !data) {
      throw new ApiError(error?.message || "Could not update job posting.");
    }

    // Trigger Audit Log
    const action = job.status === "Closed" ? "Close Job" : "Update Job";
    await auditService.logAction(action, {
      jobId: id,
      oldStatus: currentJob.status,
      newStatus: data.status,
      title: data.title
    });

    return data as JobData;
  },

  async deleteJob(id: string): Promise<void> {
    if (isPlaceholderMode()) {
      const list = localDB.getTable("thinker_place_jobs");
      const job = list.find((j) => j.id === id);
      if (!job) throw new ApiError("Job posting not found.");

      const filtered = list.filter((j) => j.id !== id);
      localDB.saveTable("thinker_place_jobs", filtered);

      await auditService.logAction("Delete Job", { jobId: id, title: job.title });
      return;
    }

    const currentJob = await this.getJobById(id);
    
    const { error } = await supabase
      .from("jobs")
      .delete()
      .eq("id", id);

    if (error) {
      throw new ApiError(error.message);
    }

    // Trigger Audit Log
    await auditService.logAction("Delete Job", { jobId: id, title: currentJob.title });
  },

  async duplicateJob(id: string): Promise<JobData> {
    const orig = await this.getJobById(id);
    const copy: Omit<JobData, "id" | "created_at" | "updated_at"> = {
      title: `${orig.title} (Copy)`,
      department: orig.department,
      location: orig.location,
      type: orig.type,
      experience_level: orig.experience_level,
      salary_range: orig.salary_range,
      description: orig.description,
      requirements: orig.requirements,
      status: "Draft",
      deadline: null,
    };

    const newJob = await this.createJob(copy);

    // Trigger Audit Log
    await auditService.logAction("Duplicate Job", { originalJobId: id, newJobId: newJob.id, title: newJob.title });

    return newJob;
  }
};
