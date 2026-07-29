import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ShieldCheck, ShieldAlert, Clock, Terminal, Globe, ChevronLeft, ChevronRight
} from "lucide-react";

export const Route = createFileRoute("/admin/audit-logs")({
  component: AdminAuditLogs,
});

const ITEMS_PER_PAGE = 10;

function AdminAuditLogs() {
  const [currentPage, setCurrentPage] = React.useState(1);
  
  const { data: allLogs = [], isLoading, error } = useQuery({
    queryKey: ["auditLogs"],
    queryFn: async () => {
      const isConfigured = !supabase.supabaseUrl?.includes("placeholder");
      if (!isConfigured) {
        const localDBModule = await import("@/services/localDatabase");
        const logs = localDBModule.localDB.getTable("thinker_place_audit_logs") || [];
        const profiles = localDBModule.localDB.getTable("thinker_place_profiles") || [];
        return logs.map(log => ({
          ...log,
          profiles: profiles.find(p => p.id === log.actor_id) || { name: "System Admin", email: "thinkerplacee@gmail.com" }
        })).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      }
      
      const { data, error: dbErr } = await supabase
        .from("audit_logs")
        .select(`
          *,
          profiles:admin_id(name, email)
        `)
        .order("created_at", { ascending: false });
      if (dbErr) throw dbErr;
      return data || [];
    },
    refetchInterval: 5000,
  });

  // Calculate pagination
  const totalPages = Math.ceil(allLogs.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const logs = allLogs.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handlePrevPage = () => {
    setCurrentPage(prev => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(totalPages, prev + 1));
  };

  return (
    <main className="flex-1 p-4 md:p-8 space-y-6 w-full max-w-full overflow-y-auto overflow-x-hidden">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
          <ShieldCheck className="h-7 w-7 text-primary" /> System Audit Logs
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Review HR Administrator logins, candidate status changes, and template updates.
        </p>
      </div>

      {/* Table Content */}
      <div className="rounded-[2rem] border border-border shadow-soft bg-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center space-y-4">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto" />
            <p className="text-xs text-muted-foreground">Loading system audit logs...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center space-y-2 text-destructive">
            <ShieldAlert className="h-8 w-8 mx-auto" />
            <p className="text-sm font-semibold">Failed to fetch audit log trail.</p>
          </div>
        ) : allLogs.length === 0 ? (
          <div className="p-16 text-center space-y-4">
            <div className="mx-auto h-12 w-12 rounded-xl bg-muted grid place-items-center text-muted-foreground">
              <Terminal className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-sm">Audit trail is currently empty</h3>
              <p className="text-xs text-muted-foreground">Actions completed by recruiters will generate logs here.</p>
            </div>
          </div>
        ) : (
          <div className="overflow-hidden">
            <div className="overflow-x-auto w-full">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-border hover:bg-transparent">
                    <TableHead className="w-[200px] font-bold">Timestamp</TableHead>
                    <TableHead className="font-bold">Administrator</TableHead>
                    <TableHead className="font-bold">Action Completed</TableHead>
                    <TableHead className="font-bold">IP Address</TableHead>
                    <TableHead className="font-bold">Target Module</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.map((log: any) => (
                    <TableRow key={log.id} className="border-b border-border hover:bg-muted/40 transition">
                      <TableCell className="align-middle text-muted-foreground text-xs font-medium">
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                          {new Date(log.created_at).toLocaleString()}
                        </div>
                      </TableCell>
                      <TableCell className="align-middle">
                        <div className="min-w-0">
                          <div className="font-semibold text-foreground text-xs">
                            {log.profiles?.name || "System Admin"}
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            {log.profiles?.email || "automated-trigger"}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="align-middle">
                        <div className="text-xs text-foreground font-medium">{log.action}</div>
                        {log.details && (
                          <div className="text-[10px] text-muted-foreground max-w-md truncate" title={JSON.stringify(log.details)}>
                            {typeof log.details === "object" ? JSON.stringify(log.details) : log.details}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="align-middle">
                        <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Globe className="h-3 w-3" /> {log.ip_address || "127.0.0.1"}
                        </div>
                      </TableCell>
                      <TableCell className="align-middle">
                        <Badge variant="outline" className="rounded-full text-[9px] uppercase font-bold bg-muted/40">
                          {log.entity_type || "SYSTEM"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-border bg-muted/30">
                <div className="text-sm text-muted-foreground">
                  Showing <span className="font-semibold">{startIndex + 1}</span> to <span className="font-semibold">{Math.min(startIndex + ITEMS_PER_PAGE, allLogs.length)}</span> of <span className="font-semibold">{allLogs.length}</span> logs
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePrevPage}
                    disabled={currentPage === 1}
                    className="rounded-lg"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <Button
                        key={page}
                        variant={currentPage === page ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(page)}
                        className="rounded-lg w-9 h-9 p-0"
                      >
                        {page}
                      </Button>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages}
                    className="rounded-lg"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
