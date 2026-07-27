import { createFileRoute, Link } from "@tanstack/react-router";
import * as React from "react";
import { useApplications } from "@/hooks/useApplications";
import { PageHeader, SectionCard, StatusBadge } from "@/components/candidate/ui";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, ChevronRight, Download, Briefcase, ShieldAlert } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import { toast } from "sonner";

export const Route = createFileRoute("/candidate/applications")({ component: Applications });

function Applications() {
  const [searchQuery, setSearchQuery] = React.useState("");
  const { applications, isLoading, error, refetch } = useApplications();

  const handleWithdraw = async (appId: string) => {
    if (!window.confirm("Are you sure you want to withdraw this application?")) return;
    try {
      const { error: dbErr } = await supabase.from("applications").delete().eq("id", appId);
      if (dbErr) throw dbErr;
      toast.success("Application withdrawn successfully!");
      refetch();
    } catch (err: any) {
      toast.error(err.message || "Failed to withdraw application.");
    }
  };

  const handleExport = () => {
    if (!applications || applications.length === 0) {
      toast.error("No applications to export.");
      return;
    }

    const headers = ["Job Title", "Department", "Status", "Applied On", "ATS Score"];
    const rows = applications.map((app) => [
      `"${app.jobs?.title || "Unknown"}"`,
      `"${app.jobs?.department || "Unknown"}"`,
      `"${app.status || "Unknown"}"`,
      `"${new Date(app.created_at).toLocaleDateString()}"`,
      `"${app.ats_score || "N/A"}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "my_applications.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Applications exported successfully!");
  };

  const filteredApps = applications.filter((app) => {
    const title = app.jobs?.title || "";
    return title.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Applications"
        subtitle="Track and manage all of your job applications."
        action={
          <>
            <Button variant="outline" className="rounded-xl gap-2" onClick={handleExport}>
              <Download className="h-4 w-4" /> Export
            </Button>
            <Link to="/candidate/tracker">
              <Button className="rounded-xl">Application Tracker</Button>
            </Link>
          </>
        }
      />

      <Card className="rounded-2xl border-border shadow-soft">
        <CardContent className="p-4">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search position titles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-11 rounded-xl"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <SectionCard title={`${filteredApps.length} Submissions`}>
        {isLoading ? (
          <div className="py-12 text-center space-y-4">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto" />
            <p className="text-xs text-muted-foreground">Loading submissions...</p>
          </div>
        ) : error ? (
          <div className="py-12 text-center text-destructive space-y-2">
            <ShieldAlert className="h-8 w-8 mx-auto" />
            <p className="text-sm font-semibold">Failed to fetch application submissions.</p>
          </div>
        ) : filteredApps.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="h-10 w-10 bg-muted rounded-xl mx-auto grid place-items-center text-muted-foreground">
              <Briefcase className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <h4 className="font-semibold text-xs">No active applications</h4>
              <p className="text-[11px] text-muted-foreground">
                Browse the job portal and apply to get started.
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-5 px-5">
            <table className="w-full text-sm min-w-[840px]">
              <thead>
                <tr className="text-xs text-muted-foreground text-left">
                  <th className="pb-3 font-semibold">Job Title</th>
                  <th className="pb-3 font-semibold">Applied Date</th>
                  <th className="pb-3 font-semibold">Current Stage</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">ATS Match</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApps.map((a) => (
                  <tr key={a.id} className="border-t border-border hover:bg-muted/40 transition">
                    <td className="py-3.5">
                      <div className="font-semibold">{a.jobs?.title}</div>
                      <div className="text-xs text-muted-foreground">{a.jobs?.department}</div>
                    </td>
                    <td className="py-3.5 text-muted-foreground">
                      {new Date(a.created_at).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-3.5 font-medium">{a.status}</td>
                    <td className="py-3.5">
                      <StatusBadge
                        status={
                          a.status === "Hired"
                            ? "Offered"
                            : a.status === "Rejected"
                              ? "Closed"
                              : "In Progress"
                        }
                      />
                    </td>
                    <td className="py-3.5 font-bold text-xs">
                      {a.ats_score ? `${a.ats_score}%` : "Pending Scan"}
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="flex gap-1 justify-end">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleWithdraw(a.id)}
                          className="rounded-lg text-xs h-8 text-destructive hover:bg-destructive/10"
                        >
                          Withdraw
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
