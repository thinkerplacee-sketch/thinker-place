import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboardService";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarUI } from "@/components/ui/calendar";
import { toast } from "sonner";
import { format, subDays } from "date-fns";
import {
  Download,
  FileText,
  Calendar,
  BarChart3,
  Users,
  Briefcase,
  ChevronDown,
  Clock,
  CheckCircle2,
  FileJson,
  Copy,
} from "lucide-react";

export const Route = createFileRoute("/admin/reports")({
  component: AdminReports,
});

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  icon: any;
  color: string;
  sections: string[];
}

const reportTemplates: ReportTemplate[] = [
  {
    id: "daily",
    name: "Daily Summary",
    description: "Today's key metrics and activities",
    icon: Clock,
    color: "bg-blue-500/10 text-blue-600",
    sections: ["stats", "funnel", "activities"],
  },
  {
    id: "weekly",
    name: "Weekly Report",
    description: "Last 7 days performance",
    icon: BarChart3,
    color: "bg-purple-500/10 text-purple-600",
    sections: ["stats", "funnel", "topJobs", "ats", "activities"],
  },
  {
    id: "monthly",
    name: "Monthly Analysis",
    description: "Complete month overview",
    icon: FileText,
    color: "bg-green-500/10 text-green-600",
    sections: ["stats", "funnel", "topJobs", "ats", "activities", "interviews"],
  },
  {
    id: "custom",
    name: "Custom Report",
    description: "Build your own report",
    icon: Users,
    color: "bg-orange-500/10 text-orange-600",
    sections: [],
  },
];

function AdminReports() {
  const [selectedTemplate, setSelectedTemplate] = React.useState<string | null>(null);
  const [startDate, setStartDate] = React.useState<Date>(subDays(new Date(), 7));
  const [endDate, setEndDate] = React.useState<Date>(new Date());
  const [selectedSections, setSelectedSections] = React.useState<string[]>([
    "stats",
    "funnel",
    "topJobs",
    "ats",
    "activities",
  ]);

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ["adminDashboardData"],
    queryFn: () => dashboardService.getAdminDashboardData(),
    refetchInterval: 10000,
  });

  const handleTemplateSelect = (templateId: string) => {
    const template = reportTemplates.find((t) => t.id === templateId);
    if (template && template.sections.length > 0) {
      setSelectedSections(template.sections);
      setSelectedTemplate(templateId);
      // Set date ranges based on template
      if (templateId === "daily") {
        setStartDate(new Date());
        setEndDate(new Date());
      } else if (templateId === "weekly") {
        setStartDate(subDays(new Date(), 7));
        setEndDate(new Date());
      } else if (templateId === "monthly") {
        setStartDate(subDays(new Date(), 30));
        setEndDate(new Date());
      }
    } else {
      setSelectedTemplate("custom");
    }
  };

  const toggleSection = (section: string) => {
    setSelectedSections((prev) =>
      prev.includes(section) ? prev.filter((s) => s !== section) : [...prev, section],
    );
  };

  const generateReport = () => {
    if (!dashboardData) {
      toast.error("No data available");
      return;
    }

    if (selectedSections.length === 0) {
      toast.error("Please select at least one report section");
      return;
    }

    // Filter data by date range
    const filteredData = dashboardService.filterDataByDateRange(dashboardData, startDate, endDate);

    let reportContent = "";
    reportContent += `THINKER PLACE - RECRUITMENT REPORT\n`;
    reportContent += `Generated: ${new Date().toLocaleString()}\n`;
    reportContent += `Period: ${format(startDate, "MMM dd, yyyy")} - ${format(endDate, "MMM dd, yyyy")}\n`;
    reportContent += `${"=".repeat(60)}\n\n`;

    if (selectedSections.includes("stats")) {
      reportContent += `HIRING METRICS\n`;
      reportContent += `${"-".repeat(60)}\n`;
      reportContent += `Total Jobs: ${filteredData.stats.totalJobs}\n`;
      reportContent += `Active Jobs: ${filteredData.stats.activeJobs}\n`;
      reportContent += `Total Candidates: ${filteredData.stats.totalCandidates}\n`;
      reportContent += `Applications Received: ${filteredData.stats.applicationsReceived}\n`;
      reportContent += `Screening Pending: ${filteredData.stats.screeningPending}\n`;
      reportContent += `Assessment Pending: ${filteredData.stats.assessmentPending}\n`;
      reportContent += `Interviews Scheduled: ${filteredData.stats.interviewsScheduled}\n`;
      reportContent += `Offers Sent: ${filteredData.stats.offersSent}\n`;
      reportContent += `Hired Candidates: ${filteredData.stats.hiredCandidates}\n`;
      reportContent += `Rejected Candidates: ${filteredData.stats.rejectedCandidates}\n\n`;
    }

    if (selectedSections.includes("funnel")) {
      reportContent += `RECRUITMENT FUNNEL\n`;
      reportContent += `${"-".repeat(60)}\n`;
      filteredData.funnel.forEach((stage) => {
        reportContent += `${stage.stage}: ${stage.value} candidates (${stage.pct}%)\n`;
      });
      reportContent += `\n`;
    }

    if (selectedSections.includes("topJobs")) {
      reportContent += `TOP JOB OPENINGS\n`;
      reportContent += `${"-".repeat(60)}\n`;
      filteredData.topJobs.forEach((job) => {
        reportContent += `${job.title} (${job.dept}): ${job.apps} applications\n`;
      });
      reportContent += `\n`;
    }

    if (selectedSections.includes("ats")) {
      reportContent += `ATS SCORE DISTRIBUTION\n`;
      reportContent += `${"-".repeat(60)}\n`;
      filteredData.ats.forEach((dist) => {
        reportContent += `${dist.label}: ${dist.value}\n`;
      });
      reportContent += `\n`;
    }

    if (selectedSections.includes("activities")) {
      reportContent += `RECENT ACTIVITIES (${filteredData.activities.length})\n`;
      reportContent += `${"-".repeat(60)}\n`;
      filteredData.activities.forEach((activity) => {
        reportContent += `[${activity.time}] ${activity.title} ${activity.strong} - ${activity.meta}\n`;
      });
      reportContent += `\n`;
    }

    if (selectedSections.includes("interviews")) {
      reportContent += `UPCOMING INTERVIEWS (${filteredData.interviews.length})\n`;
      reportContent += `${"-".repeat(60)}\n`;
      filteredData.interviews.forEach((interview) => {
        reportContent += `${interview.date} at ${interview.time} - ${interview.name} (${interview.role}) [${interview.type}]\n`;
      });
      reportContent += `\n`;
    }

    // Download as text file
    const element = document.createElement("a");
    element.setAttribute(
      "href",
      `data:text/plain;charset=utf-8,${encodeURIComponent(reportContent)}`,
    );
    element.setAttribute(
      "download",
      `Thinkerplace_Report_${format(new Date(), "yyyy-MM-dd_HHmmss")}.txt`,
    );
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);

    toast.success("Report generated and downloaded successfully!");
  };

  const copyToClipboard = () => {
    if (!dashboardData) return;

    const filteredData = dashboardService.filterDataByDateRange(dashboardData, startDate, endDate);
    const csvReport = dashboardService.generateCsvReport(filteredData, { startDate, endDate });

    navigator.clipboard.writeText(csvReport).then(() => {
      toast.success("Report copied to clipboard!");
    });
  };

  return (
    <main className="flex-1 p-4 md:p-8 space-y-6 w-full max-w-full overflow-y-auto overflow-x-hidden">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Reports</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Export custom recruitment data and monthly statistics.
        </p>
      </div>

      {/* Date Range Selector */}
      <Card className="rounded-2xl border-border shadow-soft">
        <CardHeader>
          <CardTitle>Report Period</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Start Date</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="rounded-xl gap-2 w-full justify-start font-normal"
                  >
                    <Calendar className="h-4 w-4" />
                    {format(startDate, "MMM dd, yyyy")}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarUI
                    mode="single"
                    selected={startDate}
                    onSelect={(date) => date && setStartDate(date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">End Date</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="rounded-xl gap-2 w-full justify-start font-normal"
                  >
                    <Calendar className="h-4 w-4" />
                    {format(endDate, "MMM dd, yyyy")}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarUI
                    mode="single"
                    selected={endDate}
                    onSelect={(date) => date && setEndDate(date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Templates */}
      <Card className="rounded-2xl border-border shadow-soft">
        <CardHeader>
          <CardTitle>Quick Templates</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {reportTemplates.map((template) => {
              const Icon = template.icon;
              return (
                <button
                  key={template.id}
                  onClick={() => handleTemplateSelect(template.id)}
                  className={`p-4 rounded-xl border-2 transition text-left ${
                    selectedTemplate === template.id
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div
                    className={`h-10 w-10 rounded-lg grid place-items-center mb-2 ${template.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="font-semibold text-sm">{template.name}</div>
                  <div className="text-xs text-muted-foreground">{template.description}</div>
                  {selectedTemplate === template.id && (
                    <div className="mt-2 flex items-center gap-1 text-primary">
                      <CheckCircle2 className="h-4 w-4" />
                      <span className="text-xs font-semibold">Selected</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Custom Report Sections */}
      {selectedTemplate && (
        <Card className="rounded-2xl border-border shadow-soft">
          <CardHeader>
            <CardTitle>Report Sections</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { id: "stats", label: "Hiring Metrics", description: "Key recruitment statistics" },
                {
                  id: "funnel",
                  label: "Recruitment Funnel",
                  description: "Stage-by-stage breakdown",
                },
                { id: "topJobs", label: "Top Job Openings", description: "Most applied positions" },
                {
                  id: "ats",
                  label: "ATS Score Distribution",
                  description: "Candidate scoring analysis",
                },
                {
                  id: "activities",
                  label: "Recent Activities",
                  description: "Recent events and updates",
                },
                {
                  id: "interviews",
                  label: "Upcoming Interviews",
                  description: "Scheduled interviews",
                },
              ].map((section) => (
                <label
                  key={section.id}
                  className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-muted/50 cursor-pointer"
                >
                  <Checkbox
                    checked={selectedSections.includes(section.id)}
                    onCheckedChange={() => toggleSection(section.id)}
                    className="mt-1"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm">{section.label}</div>
                    <div className="text-xs text-muted-foreground">{section.description}</div>
                  </div>
                </label>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Export Options */}
      <Card className="rounded-2xl border-border shadow-soft">
        <CardHeader>
          <CardTitle>Export Options</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <Button
              onClick={generateReport}
              disabled={isLoading || !selectedTemplate}
              className="w-full rounded-xl gap-2 bg-primary hover:bg-primary/90"
            >
              <Download className="h-4 w-4" />
              Download as Text Report
            </Button>
            <Button
              onClick={copyToClipboard}
              disabled={isLoading || !selectedTemplate}
              variant="outline"
              className="w-full rounded-xl gap-2"
            >
              <Copy className="h-4 w-4" />
              Copy CSV to Clipboard
            </Button>
          </div>
          <div className="mt-4 p-3 bg-muted/50 rounded-lg text-xs text-muted-foreground space-y-1">
            <div className="flex items-center gap-2">
              <FileText className="h-3.5 w-3.5" />
              <span>Text Report: Formatted for reading and printing</span>
            </div>
            <div className="flex items-center gap-2">
              <FileJson className="h-3.5 w-3.5" />
              <span>CSV Export: Paste into Excel or Google Sheets</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Report Summary */}
      {selectedTemplate && (
        <Card className="rounded-2xl border-border shadow-soft bg-muted/30">
          <CardHeader>
            <CardTitle className="text-base">Report Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Template:</span>
                <Badge variant="outline">
                  {reportTemplates.find((t) => t.id === selectedTemplate)?.name}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Period:</span>
                <span className="font-medium">
                  {format(startDate, "MMM dd")} - {format(endDate, "MMM dd, yyyy")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Sections:</span>
                <span className="font-medium">{selectedSections.length} selected</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status:</span>
                <span className="font-medium text-success flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" /> Ready to export
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </main>
  );
}
