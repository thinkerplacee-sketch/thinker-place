import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, Check, Trash2, ShieldAlert, Sparkles, Inbox } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/notifications")({
  component: AdminNotifications,
});

function AdminNotifications() {
  const {
    data: notifications = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["adminNotifications"],
    queryFn: async () => {
      const active = localStorage.getItem("thinker_place_active_session");
      if (!active) return [];
      const userObj = JSON.parse(active);
      const { data, error: dbErr } = await supabase
        .from("notifications")
        .select("*")
        .eq("profile_id", userObj.id)
        .order("created_at", { ascending: false });
      if (dbErr) throw dbErr;
      return data || [];
    },
    refetchInterval: 5000,
  });

  const handleMarkAsRead = async (id: string) => {
    try {
      const { error: dbErr } = await supabase
        .from("notifications")
        .update({ read: true })
        .eq("id", id);
      if (dbErr) throw dbErr;
      refetch();
    } catch (err: any) {
      toast.error(err.message || "Failed to update notification.");
    }
  };

  const handleMarkAllRead = async () => {
    const active = localStorage.getItem("thinker_place_active_session");
    if (!active) return;
    const userObj = JSON.parse(active);

    try {
      const { error: dbErr } = await supabase
        .from("notifications")
        .update({ read: true })
        .eq("profile_id", userObj.id);
      if (dbErr) throw dbErr;
      refetch();
      toast.success("All notifications marked as read.");
    } catch (err: any) {
      toast.error(err.message || "Failed to update notifications.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error: dbErr } = await supabase.from("notifications").delete().eq("id", id);
      if (dbErr) throw dbErr;
      refetch();
      toast.success("Notification deleted.");
    } catch (err: any) {
      toast.error(err.message || "Failed to delete notification.");
    }
  };

  const unreadCount = notifications.filter((n: any) => !n.read).length;

  return (
    <main className="flex-1 p-4 md:p-8 space-y-6 w-full max-w-full overflow-y-auto overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
            <Bell className="h-7 w-7 text-primary" /> Notifications
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Check candidate submissions, screening notifications, and system updates.
          </p>
        </div>
        {unreadCount > 0 && (
          <Button onClick={handleMarkAllRead} className="rounded-xl gap-2 shadow-soft shrink-0">
            <Check className="h-4 w-4" /> Mark All as Read
          </Button>
        )}
      </div>

      {/* List Area */}
      <div className="space-y-3 max-w-4xl">
        {isLoading ? (
          <div className="p-8 text-center space-y-4 bg-card rounded-[2rem] border border-border">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto" />
            <p className="text-xs text-muted-foreground">Loading alerts...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center space-y-2 text-destructive bg-card rounded-[2rem] border border-border">
            <ShieldAlert className="h-8 w-8 mx-auto" />
            <p className="text-sm font-semibold">Failed to fetch alerts.</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-16 text-center bg-card border border-border rounded-[2rem] space-y-4">
            <div className="mx-auto h-12 w-12 rounded-xl bg-muted grid place-items-center text-muted-foreground">
              <Inbox className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-sm">Notifications clean</h3>
              <p className="text-xs text-muted-foreground">
                You are all caught up! No active warnings or updates.
              </p>
            </div>
          </div>
        ) : (
          notifications.map((notif: any) => (
            <div
              key={notif.id}
              className={`p-4 rounded-[1.5rem] border transition shadow-soft flex items-start gap-4 ${
                notif.read ? "bg-card border-border/80" : "bg-primary/5 border-primary/20"
              }`}
            >
              <div
                className={`h-9 w-9 rounded-xl grid place-items-center shrink-0 ${
                  notif.read ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary"
                }`}
              >
                <Bell className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-foreground truncate">{notif.title}</span>
                  {!notif.read && (
                    <Badge className="bg-primary hover:bg-primary text-white rounded-full font-bold text-[8px] uppercase px-1.5 py-0.5">
                      New
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{notif.content}</p>
                <div className="text-[10px] text-muted-foreground font-semibold pt-1">
                  {new Date(notif.created_at).toLocaleString()}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 self-center">
                {!notif.read && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleMarkAsRead(notif.id)}
                    className="h-8 w-8 rounded-lg hover:bg-muted text-primary"
                    title="Mark Read"
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(notif.id)}
                  className="h-8 w-8 rounded-lg hover:bg-destructive/10 text-destructive"
                  title="Delete Alert"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
