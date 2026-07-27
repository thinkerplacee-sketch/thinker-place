import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { useOffers } from "@/hooks/useOffers";
import { useApplications } from "@/hooks/useApplications";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/lib/supabaseClient";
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
import { FileCheck, ShieldAlert, Plus, Award, Calendar, Eye, UserCheck } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/offers")({
  component: AdminOffers,
});

function AdminOffers() {
  const { offers, isLoading, error, createOffer } = useOffers();
  const { applications, updateStatus } = useApplications();

  const [createOpen, setCreateOpen] = React.useState(false);
  const [selectedOffer, setSelectedOffer] = React.useState<any>(null);
  const [viewOpen, setViewOpen] = React.useState(false);

  // Recovery: Automatically transition candidate applications from Interview to Offer stage
  // if all scheduled interviews for that application are "Completed".
  React.useEffect(() => {
    if (applications.length === 0) return;

    const checkAndPromote = async () => {
      try {
        // Supabase Mode: fetch interviews to check status
        const { data: ivs, error: ivsErr } = await supabase
          .from("interviews")
          .select("application_id, status");

        if (ivsErr || !ivs) return;

        // Find applications that are currently in "Interview" status
        const interviewApps = applications.filter((app) => app.status === "Interview");

        for (const app of interviewApps) {
          const appIvs = ivs.filter((i: any) => i.application_id === app.id);
          if (appIvs.length > 0 && appIvs.every((i: any) => i.status === "Completed")) {
            const { error: updateErr } = await supabase
              .from("applications")
              .update({ status: "Offer" })
              .eq("id", app.id);

            if (!updateErr) {
              toast.success(`Candidate ${app.profiles?.name || "talent"} advanced to Offer stage!`);
              // Wait briefly for supabase and reload
              setTimeout(() => {
                window.location.reload();
              }, 800);
            }
          }
        }
      } catch (e) {
        console.warn("Auto-stage promotion check failed:", e);
      }
    };

    checkAndPromote();
  }, [applications]);

  // Form States - Create
  const [applicationId, setApplicationId] = React.useState("");
  const [salary, setSalary] = React.useState("");
  const [startDate, setStartDate] = React.useState("");
  const [signatoryName, setSignatoryName] = React.useState("Jane Doe");
  const [signatoryTitle, setSignatoryTitle] = React.useState("Head of HR");
  const [companyName, setCompanyName] = React.useState("Thinker Place");

  // Helper: map application ID to Candidate details
  const getCandidateDetails = (appId: string) => {
    const app = applications.find((a) => a.id === appId);
    return {
      name: app?.profiles?.name || `Candidate (${appId.substring(0, 5)})`,
      position: app?.jobs?.title || "Role",
      department: app?.jobs?.department || "Department",
    };
  };

  const handleOpenCreate = () => {
    // Filter applications that are not already closed or rejected
    const validApps = applications.filter(
      (a) => a.status === "Offer" && !offers.some((o) => o.application_id === a.id),
    );

    if (validApps.length === 0) {
      toast.error("No interviewed or qualified candidates available for offers.");
      return;
    }

    setApplicationId(validApps[0].id);
    setSalary("");
    setStartDate("");
    setSignatoryName("Jane Doe");
    setSignatoryTitle("Head of HR");
    setCompanyName("Thinker Place");
    setCreateOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!salary || !startDate) {
      toast.error("Please fill in all package fields.");
      return;
    }

    const candDetails = getCandidateDetails(applicationId);
    const offerLetterText = `OFFER OF EMPLOYMENT

Date: ${new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}

To,
Name: ${candDetails.name}

Dear ${candDetails.name},

We are pleased to offer you employment at ${companyName} in the position of ${candDetails.position}. We were extremely impressed by your credentials, technical expertise, and overall fit for our growing team.

Below are the key terms and conditions of your employment offer:

1. Position & Duties: You will serve in the capacity of ${candDetails.position}.
2. Base Compensation: You will receive an annual base salary of ${salary}, subject to applicable tax deductions and withholdings.
3. Commencement Date: Your employment will commence on ${new Date(startDate).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}.
4. Work Location: You will report to the office or designated work location of ${companyName}.

Please review this offer letter package. To accept, please sign this document digitally through your Candidate Portal.

Sincerely,

${signatoryName}
${signatoryTitle}
${companyName}`;

    try {
      await createOffer({
        application_id: applicationId,
        salary,
        start_date: new Date(startDate).toISOString().split("T")[0],
        file_path: offerLetterText,
        status: "Sent",
      });
      toast.success("Offer package generated and sent successfully!");
      setCreateOpen(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to generate offer package.");
    }
  };

  const handleRejectCandidate = async (appId: string) => {
    if (!window.confirm("Are you sure you want to reject this candidate at the offer stage?"))
      return;
    try {
      await updateStatus({ id: appId, status: "Rejected" });
      toast.success("Candidate has been rejected.");
    } catch (err: any) {
      toast.error(err.message || "Failed to reject candidate.");
    }
  };

  const handleOpenView = (offer: any) => {
    setSelectedOffer(offer);
    setViewOpen(true);
  };

  const candidatesNeedingOffer = applications.filter(
    (app) => app.status === "Offer" && !offers.some((o) => o.application_id === app.id),
  );

  return (
    <main className="flex-1 p-4 md:p-8 space-y-6 w-full max-w-full overflow-y-auto overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
            <FileCheck className="h-7 w-7 text-primary" /> Offer Letters
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Generate base packages, customize start dates, and monitor digital signatures.
          </p>
        </div>
        <Button onClick={handleOpenCreate} className="rounded-xl gap-2 shadow-soft shrink-0">
          <Plus className="h-4 w-4" /> Issue Offer Package
        </Button>
      </div>

      {/* Candidates Ready For Offers */}
      {candidatesNeedingOffer.length > 0 && (
        <div className="space-y-4 mb-8">
          <h2 className="text-lg font-bold flex items-center gap-2 text-foreground">
            <UserCheck className="h-5 w-5 text-primary" /> Pending Offer Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {candidatesNeedingOffer.map((app) => (
              <div
                key={app.id}
                className="bg-card border border-border rounded-2xl p-5 shadow-sm flex flex-col gap-4 transition hover:border-primary/50"
              >
                <div className="flex items-center gap-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold truncate text-sm">
                      {app.profiles?.name || "Candidate"}
                    </h3>
                    <p className="text-xs text-muted-foreground truncate">
                      {app.jobs?.title || "Role"}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <Button
                    variant="outline"
                    onClick={() => handleRejectCandidate(app.id)}
                    className="rounded-xl border-destructive/20 text-destructive hover:bg-destructive/10 h-10 text-xs font-semibold"
                  >
                    Reject
                  </Button>
                  <Button
                    onClick={() => {
                      setApplicationId(app.id);
                      setSalary("");
                      setStartDate("");
                      setSignatoryName("Jane Doe");
                      setSignatoryTitle("Head of HR");
                      setCompanyName("Thinker Place");
                      setCreateOpen(true);
                    }}
                    className="rounded-xl bg-success hover:bg-success/90 text-white h-10 text-xs font-semibold"
                  >
                    Hired
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Table Content */}
      <div className="rounded-[2rem] border border-border shadow-soft bg-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center space-y-4">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto" />
            <p className="text-xs text-muted-foreground">Loading offer log...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center space-y-2 text-destructive">
            <ShieldAlert className="h-8 w-8 mx-auto" />
            <p className="text-sm font-semibold">Failed to load offer letters list.</p>
          </div>
        ) : offers.length === 0 ? (
          <div className="p-16 text-center space-y-4">
            <div className="mx-auto h-12 w-12 rounded-xl bg-muted grid place-items-center text-muted-foreground">
              <FileCheck className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-sm">No offer packages issued</h3>
              <p className="text-xs text-muted-foreground">
                Issue an offer to a qualified candidate to get started.
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-border hover:bg-transparent">
                  <TableHead className="w-[240px] font-bold">Candidate</TableHead>
                  <TableHead className="font-bold">Position</TableHead>
                  <TableHead className="font-bold">Compensation Package</TableHead>
                  <TableHead className="font-bold">Start Date</TableHead>
                  <TableHead className="font-bold">Status</TableHead>
                  <TableHead className="text-right font-bold w-[140px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {offers.map((offer) => {
                  const { name, position } = getCandidateDetails(offer.application_id);

                  return (
                    <TableRow
                      key={offer.id || Math.random()}
                      className="border-b border-border hover:bg-muted/40 transition"
                    >
                      <TableCell className="align-middle">
                        <div className="flex items-center gap-3">
                          <div className="min-w-0">
                            <div className="font-semibold text-foreground truncate">{name}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="align-middle text-muted-foreground text-xs">
                        {position}
                      </TableCell>
                      <TableCell className="align-middle text-muted-foreground text-xs font-medium">
                        <div className="flex items-center gap-1">
                          <Award className="h-3.5 w-3.5" /> {offer.salary}
                        </div>
                      </TableCell>
                      <TableCell className="align-middle text-muted-foreground text-xs">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" /> {offer.start_date}
                        </div>
                      </TableCell>
                      <TableCell className="align-middle">
                        <Badge
                          className={`rounded-full px-2 py-0.5 border-transparent font-bold text-[10px] ${
                            offer.status === "Accepted"
                              ? "bg-success/15 text-success"
                              : offer.status === "Sent"
                                ? "bg-primary/15 text-primary"
                                : "bg-destructive/15 text-destructive"
                          }`}
                        >
                          {offer.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right align-middle">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenView(offer)}
                          className="rounded-xl text-xs gap-1 h-9"
                        >
                          View Details <Eye className="h-3.5 w-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Issue Offer Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2rem] border-border shadow-elevate p-6">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <FileCheck className="h-5.5 w-5.5 text-primary" /> Generate Offer Letter Package
            </DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1.3fr] gap-6 mt-4">
            {/* Form Column */}
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="appSelect"
                  className="font-semibold text-xs text-muted-foreground uppercase"
                >
                  Select Candidate
                </Label>
                <Select value={applicationId} onValueChange={setApplicationId}>
                  <SelectTrigger id="appSelect" className="rounded-xl border-border bg-muted/20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {applications
                      .filter((app) => app.status === "Offer")
                      .map((app) => (
                        <SelectItem key={app.id} value={app.id}>
                          {app.profiles?.name} — {app.jobs?.title}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="companyName"
                  className="font-semibold text-xs text-muted-foreground uppercase"
                >
                  Company Entity Name
                </Label>
                <Input
                  id="companyName"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="rounded-xl border-border bg-muted/20"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="salary"
                  className="font-semibold text-xs text-muted-foreground uppercase"
                >
                  Base Annual Salary Package
                </Label>
                <Input
                  id="salary"
                  required
                  placeholder="e.g. ₹18,00,000 / year"
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  className="rounded-xl border-border bg-muted/20"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="startDate"
                  className="font-semibold text-xs text-muted-foreground uppercase"
                >
                  Proposed Commencement Date
                </Label>
                <Input
                  id="startDate"
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="rounded-xl border-border bg-muted/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="sigName"
                    className="font-semibold text-xs text-muted-foreground uppercase"
                  >
                    Signatory Name
                  </Label>
                  <Input
                    id="sigName"
                    required
                    value={signatoryName}
                    onChange={(e) => setSignatoryName(e.target.value)}
                    className="rounded-xl border-border bg-muted/20"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="sigTitle"
                    className="font-semibold text-xs text-muted-foreground uppercase"
                  >
                    Signatory Designation
                  </Label>
                  <Input
                    id="sigTitle"
                    required
                    value={signatoryTitle}
                    onChange={(e) => setSignatoryTitle(e.target.value)}
                    className="rounded-xl border-border bg-muted/20"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-xl flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="rounded-xl flex-1 bg-primary text-white shadow-soft"
                >
                  Send Offer Package
                </Button>
              </div>
            </form>

            {/* Letterhead Preview Column */}
            <div className="border border-border rounded-2xl p-6 bg-white text-slate-800 shadow-inner flex flex-col justify-between min-h-[420px] font-sans relative overflow-hidden">
              {/* Formal Watermark Grid Background */}
              <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px]" />

              {/* Header Letterhead */}
              <div className="border-b-2 border-slate-200 pb-4 flex justify-between items-start z-10">
                <div>
                  <h3 className="font-bold text-xl tracking-tight text-slate-900 uppercase">
                    {companyName}
                  </h3>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-0.5">
                    Corporate HR Department
                  </p>
                </div>
                <div className="text-right text-[10px] text-slate-400 font-mono">
                  REF: OFF-{applicationId ? applicationId.substring(0, 8).toUpperCase() : "TEMP"}
                </div>
              </div>

              {/* Body Content */}
              <div className="my-6 text-xs text-slate-700 space-y-4 leading-relaxed z-10 flex-1 overflow-y-auto max-h-[300px] pr-2">
                <div className="text-right text-slate-500 font-medium">
                  Date:{" "}
                  {new Date().toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </div>

                <div>
                  <p className="font-bold text-slate-800">To,</p>
                  <p className="font-semibold text-slate-900">
                    {applicationId ? getCandidateDetails(applicationId).name : "[Candidate Name]"}
                  </p>
                  <p className="text-slate-500">
                    Candidate ID: {applicationId ? applicationId.substring(0, 8) : "N/A"}
                  </p>
                </div>

                <p className="font-bold text-slate-800 text-sm mt-2">
                  Subject: Offer of Employment for the Position of{" "}
                  {applicationId ? getCandidateDetails(applicationId).position : "[Job Position]"}
                </p>

                <p>
                  Dear{" "}
                  <span className="font-semibold text-slate-900">
                    {applicationId ? getCandidateDetails(applicationId).name : "Candidate"}
                  </span>
                  ,
                </p>

                <p>
                  We are pleased to offer you employment at{" "}
                  <span className="font-semibold text-slate-900">{companyName}</span> in the
                  position of{" "}
                  <span className="font-semibold text-slate-900">
                    {applicationId ? getCandidateDetails(applicationId).position : "[Job Position]"}
                  </span>
                  . We were extremely impressed by your credentials, technical expertise, and
                  overall fit for our growing team.
                </p>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 my-3 grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[10px] uppercase text-slate-400 block tracking-wider font-semibold">
                      Annual Package
                    </span>
                    <span className="font-bold text-slate-800 text-sm">
                      {salary || "[Salary Package]"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-slate-400 block tracking-wider font-semibold">
                      Commencement Date
                    </span>
                    <span className="font-bold text-slate-800 text-sm">
                      {startDate
                        ? new Date(startDate).toLocaleDateString(undefined, {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })
                        : "[Joining Date]"}
                    </span>
                  </div>
                </div>

                <p>
                  Please review this formal employment offer package. To accept, please sign this
                  document digitally through your Candidate Portal.
                </p>
              </div>

              {/* Signature Footer */}
              <div className="border-t border-slate-100 pt-4 flex justify-between items-end z-10 text-[10px]">
                <div>
                  <p className="text-slate-400">Issued By:</p>
                  <p className="font-bold text-slate-800 mt-1">{signatoryName}</p>
                  <p className="text-slate-500">
                    {signatoryTitle}, {companyName}
                  </p>
                </div>
                <div className="text-right">
                  <div className="h-6 w-24 border-b border-dashed border-slate-300 mx-auto" />
                  <p className="text-[9px] text-slate-400 mt-1">Digital Stamp</p>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Offer Details Dialog */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-[2rem] border-border shadow-elevate p-6">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <FileCheck className="h-5.5 w-5.5 text-primary" /> Offer Document Viewer
            </DialogTitle>
          </DialogHeader>

          {selectedOffer && (
            <div className="space-y-6 mt-4">
              {/* Document Render */}
              <div className="border border-border rounded-2xl p-8 bg-white text-slate-800 shadow-inner flex flex-col justify-between font-sans relative overflow-hidden">
                <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px]" />

                <div className="border-b-2 border-slate-200 pb-4 flex justify-between items-start z-10">
                  <div>
                    <h3 className="font-bold text-xl tracking-tight text-slate-900 uppercase">
                      OFFER DOCUMENT
                    </h3>
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-0.5">
                      Corporate HR Department
                    </p>
                  </div>
                  <div className="text-right text-[10px] text-slate-400 font-mono">
                    REF: OFF-
                    {selectedOffer.id ? selectedOffer.id.substring(0, 8).toUpperCase() : "TEMP"}
                  </div>
                </div>

                <div className="my-6 text-xs text-slate-700 space-y-4 leading-relaxed z-10 whitespace-pre-line">
                  {selectedOffer.file_path ||
                    `Dear Candidate,

We are pleased to offer you employment.
Base Annual Package: ${selectedOffer.salary}
Joining Date: ${selectedOffer.start_date}`}
                </div>

                {selectedOffer.digital_signature && (
                  <div className="bg-success/5 border border-success/20 rounded-xl p-4 my-2 text-[11px] text-success-foreground z-10">
                    <p className="font-bold flex items-center gap-1.5">
                      ✓ Digitally Signed & Accepted
                    </p>
                    <p className="mt-1 text-xs">
                      Signatory:{" "}
                      <span className="font-mono font-bold text-slate-900">
                        {selectedOffer.digital_signature}
                      </span>{" "}
                      on {new Date(selectedOffer.updated_at || "").toLocaleString()}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => setViewOpen(false)}
                  className="w-full rounded-xl h-11 font-semibold bg-primary text-white shadow-soft"
                >
                  Close Document Viewer
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
