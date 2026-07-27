import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard } from "@/components/candidate/ui";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  FileText,
  Award,
  IdCard,
  Briefcase,
  FileCheck2,
  Upload,
  Download,
  Trash2,
  Repeat2,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useApplications } from "@/hooks/useApplications";

export const Route = createFileRoute("/candidate/documents")({ component: Documents });

function Documents() {
  const { applications, isLoading: appsLoading } = useApplications();

  // Query offers matching candidate application IDs to find offer letter files
  const { data: offers = [], isLoading: offersLoading } = useQuery({
    queryKey: ["candidateOffersForDocs", applications],
    queryFn: async () => {
      if (applications.length === 0) return [];
      const appIds = applications.map((app) => app.id);

      const { data, error } = await supabase
        .from("offer_letters")
        .select(
          `
          *,
          applications:application_id(
            jobs:job_id(title)
          )
        `,
        )
        .in("application_id", appIds);
      if (error) throw error;
      return data || [];
    },
    enabled: applications.length > 0,
  });

  const isLoading = appsLoading || offersLoading;

  // Build the dynamic documents list based on actual user data
  const docs = React.useMemo(() => {
    const list: any[] = [];

    // 1. Gather Resumes from Applications
    applications.forEach((app) => {
      if (app.resume_url) {
        // Extract filename from URL or path
        const filename =
          app.resume_url.split("/").pop() || `${app.jobs?.title || "Job"}_Resume.pdf`;
        list.push({
          id: `resume-${app.id}`,
          name: filename,
          type: "Resume",
          size: "Document File",
          date: new Date(app.created_at).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          }),
          tone: "bg-destructive/10 text-destructive",
          url: app.resume_url,
        });
      }
    });

    // 2. Gather Offer Letters
    offers.forEach((o: any) => {
      if (o.file_path && (o.status === "Sent" || o.status === "Accepted")) {
        const filename =
          o.file_path.split("/").pop() ||
          `Offer_Letter_${o.applications?.jobs?.title || "Position"}.pdf`;
        list.push({
          id: `offer-${o.id}`,
          name: filename,
          type: "Offer Letters",
          size: "Official Package",
          date: new Date(o.created_at).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          }),
          tone: "bg-success/10 text-success",
          url: o.file_path,
        });
      }
    });

    return list;
  }, [applications, offers]);

  // Group counts for summary cards
  const resumeCount = docs.filter((d) => d.type === "Resume").length;
  const offerCount = docs.filter((d) => d.type === "Offer Letters").length;

  const cats = [
    { icon: FileText, label: "Resume", count: resumeCount, tone: "bg-primary/10 text-primary" },
    {
      icon: Award,
      label: "Certificates",
      count: 0,
      tone: "bg-purple-accent/10 text-purple-accent",
    },
    { icon: IdCard, label: "Identity", count: 0, tone: "bg-info/10 text-info" },
    { icon: Briefcase, label: "Experience", count: 0, tone: "bg-warning/15 text-warning" },
    {
      icon: FileCheck2,
      label: "Offer Letters",
      count: offerCount,
      tone: "bg-success/10 text-success",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Documents"
        subtitle="Manage all your documents in one place."
        action={
          <Button className="rounded-xl gap-2">
            <Upload className="h-4 w-4" />
            Upload
          </Button>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {cats.map((c) => (
          <Card
            key={c.label}
            className="rounded-2xl border-border shadow-soft hover:shadow-elevate transition cursor-pointer"
          >
            <CardContent className="p-4 text-center">
              <div
                className={`h-12 w-12 rounded-xl mx-auto mb-3 grid place-items-center ${c.tone}`}
              >
                <c.icon className="h-6 w-6" />
              </div>
              <div className="font-semibold text-sm">{c.label}</div>
              <div className="text-xs text-muted-foreground">{c.count} files</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <SectionCard title="All Documents">
        {isLoading ? (
          <div className="py-12 text-center space-y-4">
            <Loader2 className="animate-spin h-8 w-8 mx-auto text-primary" />
            <p className="text-xs text-muted-foreground">Loading documents...</p>
          </div>
        ) : docs.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="h-10 w-10 bg-muted rounded-xl mx-auto grid place-items-center text-muted-foreground">
              <FileText className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <h4 className="font-semibold text-xs">No documents uploaded</h4>
              <p className="text-[11px] text-muted-foreground">
                Apply for jobs and upload files to see them here.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {docs.map((d) => (
              <Card
                key={d.id}
                className="rounded-xl border-border shadow-soft hover:shadow-elevate transition group"
              >
                <CardContent className="p-4 flex items-center gap-3">
                  <div
                    className={`h-11 w-11 rounded-xl grid place-items-center shrink-0 ${d.tone}`}
                  >
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold truncate" title={d.name}>
                      {d.name}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {d.type} · {d.size} · {d.date}
                    </div>
                  </div>
                  <div className="flex opacity-0 group-hover:opacity-100 transition">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={() => d.url && window.open(d.url, "_blank")}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8">
                      <Repeat2 className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8">
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
