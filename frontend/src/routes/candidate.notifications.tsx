import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard } from "@/components/candidate/ui";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Video, ClipboardCheck, FileText, Bell, CheckCheck, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNotifications } from "@/hooks/useNotifications";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/candidate/notifications")({ component: Notifs });

const getNotifIconAndTone = (type?: string) => {
  switch (type) {
    case "interview":
      return { icon: Video, tone: "bg-success/10 text-success" };
    case "assessment":
      return { icon: ClipboardCheck, tone: "bg-warning/15 text-warning" };
    case "application":
      return { icon: FileText, tone: "bg-info/10 text-info" };
    case "offer":
      return { icon: Bell, tone: "bg-success/15 text-success" }; // Custom/updated tone for offers
    default:
      return { icon: Bell, tone: "bg-primary/10 text-primary" };
  }
};

const groupNotifications = (list: any[]) => {
  const groups: Record<string, any[]> = { Today: [], Yesterday: [], Older: [] };
  const now = new Date();

  list.forEach((n) => {
    if (!n.created_at) {
      groups.Today.push(n);
      return;
    }
    const date = new Date(n.created_at);

    // Check if same day
    const isToday = date.toDateString() === now.toDateString();

    // Check if yesterday
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday = date.toDateString() === yesterday.toDateString();

    if (isToday) {
      groups.Today.push(n);
    } else if (isYesterday) {
      groups.Yesterday.push(n);
    } else {
      groups.Older.push(n);
    }
  });

  return Object.entries(groups)
    .filter(([_, items]) => items.length > 0)
    .map(([label, items]) => ({ label, items }));
};

function Notifs() {
  const { notifications, isLoading, markAsRead } = useNotifications();
  const [activeFilter, setActiveFilter] = useState("All");

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAllRead = async () => {
    const unreadList = notifications.filter((n) => !n.read);
    if (unreadList.length === 0) return;

    try {
      await Promise.all(unreadList.map((n) => (n.id ? markAsRead(n.id) : Promise.resolve())));
      toast.success("All notifications marked as read.");
    } catch (e: any) {
      toast.error(e.message || "Failed to mark all as read.");
    }
  };

  const handleMarkOneRead = async (id?: string, isRead?: boolean) => {
    if (!id || isRead) return;
    try {
      await markAsRead(id);
    } catch (e: any) {
      toast.error(e.message || "Failed to update notification.");
    }
  };

  // Filter notifications
  const filteredNotifs = notifications.filter((n) => {
    if (activeFilter === "All") return true;
    if (activeFilter === "Unread") return !n.read;
    if (activeFilter === "Applications") return n.type === "application";
    if (activeFilter === "Interviews") return n.type === "interview";
    if (activeFilter === "Assessments") return n.type === "assessment";
    if (activeFilter === "Offers") return n.type === "offer";
    return true;
  });

  const grouped = groupNotifications(filteredNotifs);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        subtitle="Stay up to date with your applications and interviews."
        action={
          <Button
            variant="outline"
            className="rounded-xl gap-2 hover:bg-primary/5 hover:text-primary transition"
            onClick={handleMarkAllRead}
            disabled={unreadCount === 0}
          >
            <CheckCheck className="h-4 w-4" />
            Mark all as read
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {["All", "Unread", "Applications", "Interviews", "Assessments", "Offers"].map((f) => {
          const isActive = activeFilter === f;
          let badgeVal: number | null = null;
          if (f === "Unread") badgeVal = unreadCount;
          else if (f === "Applications")
            badgeVal = notifications.filter((n) => n.type === "application").length;
          else if (f === "Interviews")
            badgeVal = notifications.filter((n) => n.type === "interview").length;
          else if (f === "Assessments")
            badgeVal = notifications.filter((n) => n.type === "assessment").length;
          else if (f === "Offers")
            badgeVal = notifications.filter((n) => n.type === "offer").length;

          return (
            <Badge
              key={f}
              variant={isActive ? "default" : "outline"}
              className={cn(
                "rounded-full px-3 py-1 cursor-pointer transition",
                !isActive && "hover:bg-muted",
              )}
              onClick={() => setActiveFilter(f)}
            >
              {f}
              {badgeVal !== null && badgeVal > 0 && (
                <span className="ml-1 text-[10px] opacity-80">({badgeVal})</span>
              )}
            </Badge>
          );
        })}
      </div>

      {isLoading ? (
        <div className="py-12 text-center space-y-4">
          <Loader2 className="animate-spin h-8 w-8 mx-auto text-primary" />
          <p className="text-xs text-muted-foreground">Loading notifications...</p>
        </div>
      ) : grouped.length === 0 ? (
        <div className="py-16 text-center space-y-3">
          <div className="h-10 w-10 bg-muted rounded-xl mx-auto grid place-items-center text-muted-foreground">
            <Bell className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h4 className="font-semibold text-xs">No notifications found</h4>
            <p className="text-[11px] text-muted-foreground">
              There are no updates matching your active filter.
            </p>
          </div>
        </div>
      ) : (
        grouped.map((g) => (
          <SectionCard key={g.label} title={g.label}>
            <ul className="space-y-2">
              {g.items.map((n, i) => {
                const config = getNotifIconAndTone(n.type);
                return (
                  <li
                    key={i}
                    className={cn(
                      "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl p-3 transition cursor-pointer border border-transparent",
                      !n.read
                        ? "bg-primary/5 hover:bg-primary/10 border-primary/10"
                        : "hover:bg-muted/40",
                    )}
                    onClick={() => handleMarkOneRead(n.id, n.read)}
                  >
                    <div
                      className={`h-10 w-10 rounded-xl grid place-items-center shrink-0 ${config.tone}`}
                    >
                      <config.icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">{n.title}</div>
                      <div className="text-xs text-muted-foreground truncate">{n.message}</div>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground shrink-0">
                      {!n.read && <span className="h-2 w-2 rounded-full bg-primary" />}
                      {n.created_at
                        ? new Date(n.created_at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Just now"}
                    </div>
                  </li>
                );
              })}
            </ul>
          </SectionCard>
        ))
      )}
    </div>
  );
}
