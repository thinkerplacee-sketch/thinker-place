import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useApplications } from "@/hooks/useApplications";
import { PageHeader, SectionCard, StatusBadge } from "@/components/candidate/ui";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, X, FileCheck2, Building2, Calendar, Wallet, ShieldAlert, Eye } from "lucide-react";
import { toast } from "sonner";

import { offerService } from "@/services/offerService";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/candidate/offers")({ component: Offers });

function Offers() {
  const { applications, isLoading: appsLoading } = useApplications();
  const [selectedOfferForView, setSelectedOfferForView] = React.useState<any>(null);

  // Query offers matching candidate application IDs
  const {
    data: offers = [],
    isLoading: offersLoading,
    refetch,
  } = useQuery({
    queryKey: ["candidateOffers", applications],
    queryFn: async () => {
      if (applications.length === 0) return [];
      const appIds = applications.map((app) => app.id);

      const { data, error } = await supabase
        .from("offer_letters")
        .select(
          `
          *,
          applications:application_id(
            jobs:job_id(title, department, location)
          )
        `,
        )
        .in("application_id", appIds);
      if (error) throw error;
      return data || [];
    },
    enabled: applications.length > 0,
  });

  const handleAccept = async (offerId: string) => {
    const signature = window.prompt(
      "Please type your full name to digitally sign the offer letter:",
    );
    if (!signature) {
      toast.warning("Digital signature is required to accept the offer package.");
      return;
    }

    try {
      await offerService.signOffer(offerId, signature);
      toast.success("Offer accepted and signed successfully!");
      refetch();
    } catch (err: any) {
      toast.error(err.message || "Failed to accept offer package.");
    }
  };

  const handleReject = async (offerId: string) => {
    if (!window.confirm("Are you sure you want to reject this employment offer?")) return;
    try {
      await offerService.rejectOffer(offerId);
      toast.error("Offer rejected.");
      refetch();
    } catch (err: any) {
      toast.error(err.message || "Failed to reject offer.");
    }
  };

  const activeOffers = offers.filter((o: any) => o.status === "Sent");
  const pastOffers = offers.filter((o: any) => o.status !== "Sent");

  const isLoadingTotal = appsLoading || offersLoading;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Offer Letters"
        subtitle="Review, accept or reject your corporate offers."
      />

      {isLoadingTotal ? (
        <div className="py-12 text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto" />
          <p className="text-xs text-muted-foreground">Loading offer letters...</p>
        </div>
      ) : (
        <>
          <div className="grid md:grid-cols-2 gap-4">
            {activeOffers.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground col-span-2">
                <p className="text-xs">No pending offer packages issued to your account.</p>
              </div>
            ) : (
              activeOffers.map((o: any) => (
                <Card key={o.id} className="rounded-2xl border-border shadow-soft overflow-hidden">
                  <div className="h-2 bg-gradient-to-r from-success to-info" />
                  <CardContent className="p-6">
                    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
                      <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary grid place-items-center shrink-0">
                        <FileCheck2 className="h-6 w-6" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-lg truncate">
                          {o.applications?.jobs?.title}
                        </div>
                        <div className="text-sm text-muted-foreground truncate">
                          {o.applications?.jobs?.department}
                        </div>
                      </div>
                      <StatusBadge status="Pending" />
                    </div>
                    <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
                      <div className="rounded-xl bg-muted/40 p-3">
                        <dt className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <Wallet className="h-3.5 w-3.5" />
                          Annual Base
                        </dt>
                        <dd className="font-bold mt-0.5 truncate">{o.salary}</dd>
                      </div>
                      <div className="rounded-xl bg-muted/40 p-3">
                        <dt className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          Start Date
                        </dt>
                        <dd className="font-bold mt-0.5 truncate">{o.start_date}</dd>
                      </div>
                    </dl>
                    <div className="mt-4">
                      <Button
                        onClick={() => setSelectedOfferForView(o)}
                        variant="outline"
                        className="w-full rounded-xl gap-2 h-10 border-primary/20 hover:bg-primary/5 text-primary text-xs font-bold"
                      >
                        <Eye className="h-4 w-4" /> View Offer Letter Document
                      </Button>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <Button
                        variant="outline"
                        onClick={() => handleReject(o.id)}
                        className="rounded-xl gap-2 text-destructive hover:bg-destructive/10 border-destructive/20 h-10"
                      >
                        <X className="h-4 w-4" /> Reject
                      </Button>
                      <Button
                        onClick={() => handleAccept(o.id)}
                        className="rounded-xl gap-2 bg-success hover:bg-success/90 text-white h-10"
                      >
                        <Check className="h-4 w-4" /> Accept & Sign
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          <SectionCard title="Offer History">
            {pastOffers.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-8">
                <FileCheck2 className="h-10 w-10 mx-auto mb-2 opacity-50" />
                No historical offer transactions found.
              </div>
            ) : (
              <div className="space-y-3">
                {pastOffers.map((o: any) => (
                  <div
                    key={o.id}
                    className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-4 rounded-xl border border-border p-4 hover:bg-muted/40 transition"
                  >
                    <div className="h-11 w-11 rounded-xl bg-muted grid place-items-center shrink-0">
                      <Building2 className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold truncate">{o.applications?.jobs?.title}</div>
                      <div className="text-xs text-muted-foreground">
                        Compensation: {o.salary} · Joined: {o.start_date}
                      </div>
                      {o.digital_signature && (
                        <div className="text-[10px] text-muted-foreground mt-1">
                          Signed as:{" "}
                          <span className="font-mono font-bold text-foreground">
                            {o.digital_signature}
                          </span>
                        </div>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setSelectedOfferForView(o)}
                      className="text-muted-foreground hover:text-primary rounded-full"
                      title="View Document"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <StatusBadge status={o.status} />
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </>
      )}

      {/* View Offer Letter Dialog */}
      <Dialog
        open={!!selectedOfferForView}
        onOpenChange={(open) => !open && setSelectedOfferForView(null)}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-[2rem] border-border shadow-elevate p-6">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <FileCheck2 className="h-5.5 w-5.5 text-primary" /> Corporate Offer Letter
            </DialogTitle>
          </DialogHeader>

          {selectedOfferForView && (
            <div className="space-y-6 mt-4">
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
                    {selectedOfferForView.id
                      ? selectedOfferForView.id.substring(0, 8).toUpperCase()
                      : "TEMP"}
                  </div>
                </div>

                <div className="my-6 text-xs text-slate-700 space-y-4 leading-relaxed z-10 whitespace-pre-line">
                  {selectedOfferForView.file_path ||
                    `Dear Candidate,

We are pleased to offer you employment.
Base Annual Package: ${selectedOfferForView.salary}
Joining Date: ${selectedOfferForView.start_date}`}
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => setSelectedOfferForView(null)}
                  className="w-full rounded-xl h-11 font-semibold bg-primary text-white shadow-soft"
                >
                  Close Document
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
