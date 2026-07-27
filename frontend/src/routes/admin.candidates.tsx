import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { useCandidates } from "@/hooks/useCandidates";
import { useApplications } from "@/hooks/useApplications";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Search, Users, Mail, Calendar, Eye, ShieldAlert } from "lucide-react";

export const Route = createFileRoute("/admin/candidates")({
  component: AdminCandidates,
});

function AdminCandidates() {
  const [searchQuery, setSearchQuery] = React.useState("");
  const { candidates, isLoading, error } = useCandidates({
    search: searchQuery || undefined,
  });

  const { applications } = useApplications();

  // Helper: count candidate applications
  const getApplicationsCount = (candidateId: string) => {
    return applications.filter((app) => app.candidate_id === candidateId).length;
  };

  const [selectedCandidate, setSelectedCandidate] = React.useState<any>(null);
  const [modalOpen, setModalOpen] = React.useState(false);

  return (
    <main className="flex-1 p-4 md:p-8 space-y-6 w-full max-w-full overflow-y-auto overflow-x-hidden">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Candidate Directory</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Browse profiles, check application counts, and track registered talents.
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search candidates by name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 rounded-xl bg-card border-border"
        />
      </div>

      {/* Table Content */}
      <div className="rounded-[2rem] border border-border shadow-soft bg-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center space-y-4">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto" />
            <p className="text-xs text-muted-foreground">Loading candidate directory...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center space-y-2 text-destructive">
            <ShieldAlert className="h-8 w-8 mx-auto" />
            <p className="text-sm font-semibold">Failed to load candidate list.</p>
          </div>
        ) : candidates.length === 0 ? (
          <div className="p-16 text-center space-y-4">
            <div className="mx-auto h-12 w-12 rounded-xl bg-muted grid place-items-center text-muted-foreground">
              <Users className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-sm">No candidates registered</h3>
              <p className="text-xs text-muted-foreground">
                Talents will appear here when they register on the portal.
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-border hover:bg-transparent">
                  <TableHead className="w-[280px] font-bold">Candidate</TableHead>
                  <TableHead className="font-bold">Email Address</TableHead>
                  <TableHead className="font-bold">Joined Date</TableHead>
                  <TableHead className="font-bold">Active Applications</TableHead>
                  <TableHead className="text-right font-bold w-[120px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {candidates.map((cand) => (
                  <TableRow
                    key={cand.id}
                    className="border-b border-border hover:bg-muted/40 transition cursor-pointer"
                    onClick={() => {
                      setSelectedCandidate(cand);
                      setModalOpen(true);
                    }}
                  >
                    <TableCell className="align-middle">
                      <div className="flex items-center gap-3">
                        <div className="min-w-0">
                          <div className="font-semibold text-foreground truncate">
                            {cand.name || "Unnamed Candidate"}
                          </div>
                          <div className="text-[10px] text-muted-foreground truncate">
                            ID: {cand.id.substring(0, 8)}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="align-middle">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Mail className="h-3.5 w-3.5" /> {cand.email}
                      </div>
                    </TableCell>
                    <TableCell className="align-middle">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(cand.created_at).toLocaleDateString(undefined, {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </div>
                    </TableCell>
                    <TableCell className="align-middle font-bold text-sm">
                      {getApplicationsCount(cand.id)}
                    </TableCell>
                    <TableCell className="text-right align-middle">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg hover:bg-muted"
                        title="View Profile Details"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCandidate(cand);
                          setModalOpen(true);
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Candidate Profile Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md rounded-2xl p-0 overflow-hidden">
          {selectedCandidate && (
            <>
              <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-6 border-b border-border text-center">
                <Avatar className="h-20 w-20 mx-auto border-4 border-background shadow-soft">
                  <AvatarImage
                    src={
                      selectedCandidate.avatar_url ||
                      `https://i.pravatar.cc/150?u=${selectedCandidate.name}`
                    }
                  />
                  <AvatarFallback className="text-2xl">
                    {selectedCandidate.name ? selectedCandidate.name[0] : "C"}
                  </AvatarFallback>
                </Avatar>
                <DialogTitle className="text-xl font-bold mt-4">
                  {selectedCandidate.name || "Unnamed Candidate"}
                </DialogTitle>
                <div className="text-sm text-muted-foreground flex items-center justify-center gap-1.5 mt-1">
                  <Mail className="h-3.5 w-3.5" /> {selectedCandidate.email}
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-muted/30 p-3 rounded-xl border border-border">
                    <div className="text-xs text-muted-foreground mb-1">Joined Date</div>
                    <div className="font-semibold text-sm">
                      {new Date(selectedCandidate.created_at).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </div>
                  </div>
                  <div className="bg-muted/30 p-3 rounded-xl border border-border">
                    <div className="text-xs text-muted-foreground mb-1">Applications</div>
                    <div className="font-semibold text-sm">
                      {getApplicationsCount(selectedCandidate.id)} Active
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-border flex justify-end">
                  <Button
                    variant="outline"
                    className="rounded-xl"
                    onClick={() => setModalOpen(false)}
                  >
                    Close
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
