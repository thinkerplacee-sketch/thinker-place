import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard,
  User,
  Briefcase,
  FileText,
  ClipboardCheck,
  Video,
  Sparkles,
  Folder,
  Bell,
  FileCheck,
  Settings,
  HelpCircle,
  Search,
  MessageSquare,
  HelpCircle as Help,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import React, { ReactNode } from "react";
import { authService } from "@/services/authService";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type NavItem = { to: string; label: string; icon: any; exact?: boolean; badge?: string };
const nav: { section: string | null; items: NavItem[] }[] = [
  {
    section: null,
    items: [{ to: "/candidate", label: "Dashboard", icon: LayoutDashboard, exact: true }],
  },
  {
    section: "My Profile",
    items: [{ to: "/candidate/profile", label: "My Profile", icon: User }],
  },
  {
    section: "Jobs",
    items: [
      { to: "/candidate/jobs", label: "Job Portal", icon: Briefcase },
      { to: "/candidate/applications", label: "My Applications", icon: FileText },
    ],
  },
  {
    section: "Assessments",
    items: [{ to: "/candidate/assessments", label: "Assessment Center", icon: ClipboardCheck }],
  },
  {
    section: "Interviews",
    items: [{ to: "/candidate/interviews", label: "Interview Center", icon: Video }],
  },
  {
    section: "AI Insights",
    items: [
      { to: "/candidate/ai-insights", label: "AI Resume Insights", icon: Sparkles, badge: "New" },
    ],
  },
  {
    section: "Documents",
    items: [{ to: "/candidate/documents", label: "My Documents", icon: Folder }],
  },
  {
    section: "Communication",
    items: [
      { to: "/candidate/notifications", label: "Notifications", icon: Bell, badge: "3" },
      { to: "/candidate/offers", label: "Offer Letters", icon: FileCheck },
    ],
  },
  {
    section: "Other",
    items: [
      { to: "/candidate/settings", label: "Settings", icon: Settings },
      { to: "/candidate/help", label: "Help & Support", icon: HelpCircle },
    ],
  },
];

export function CandidateLayout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const pathname = location.pathname;
  const [currentUser, setCurrentUser] = React.useState<any>(null);
  const [searchQuery, setSearchQuery] = React.useState("");

  React.useEffect(() => {
    authService.getCurrentSessionProfile().then((profile) => {
      if (profile) setCurrentUser(profile);
    });
  }, []);

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      navigate({ to: "/candidate/jobs", search: { q: searchQuery.trim() } });
    }
  };

  const initials = currentUser?.name
    ? currentUser.name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .substring(0, 2)
        .toUpperCase()
    : "U";

  return (
    <div className="h-screen w-full bg-background flex overflow-hidden">
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar sticky top-0 h-screen">
        <div className="flex items-center gap-3 px-6 h-16 shrink-0 border-b border-sidebar-border">
          <img src="/logo.png" alt="THINKER PLACE Logo" className="h-11 w-auto object-contain" />
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5 custom-scrollbar">
          {nav.map((g, i) => (
            <div key={i}>
              {g.section && (
                <div className="px-3 pb-2 text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
                  {g.section}
                </div>
              )}
              <ul className="space-y-1">
                {g.items.map((it) => {
                  const active = it.exact ? pathname === it.to : pathname.startsWith(it.to);
                  const Icon = it.icon;
                  return (
                    <li key={it.to}>
                      <Link
                        to={it.to}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                          active
                            ? "bg-primary text-primary-foreground shadow-soft"
                            : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                        )}
                      >
                        <Icon className="h-[18px] w-[18px] shrink-0" />
                        <span className="truncate flex-1">{it.label}</span>
                        {"badge" in it && it.badge && (
                          <Badge
                            className={cn(
                              "h-5 px-1.5 text-[10px]",
                              active
                                ? "bg-white/20 text-white hover:bg-white/20"
                                : "bg-destructive text-destructive-foreground",
                            )}
                          >
                            {it.badge}
                          </Badge>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col h-screen overflow-hidden">
        <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 md:px-8 h-16">
            <div className="relative min-w-0 max-w-xl">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search for jobs, roles, or companies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearch}
                className="pl-10 pr-16 h-10 rounded-xl bg-muted/50 border-transparent focus-visible:bg-card"
              />
              <kbd className="hidden md:inline-flex absolute right-3 top-1/2 -translate-y-1/2 items-center gap-1 rounded-md border border-border bg-card px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                ⌘K
              </kbd>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link
                to="/candidate/notifications"
                className="relative grid h-10 w-10 place-items-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground transition"
              >
                <Bell className="h-[18px] w-[18px]" />
                <span className="absolute top-1.5 right-1.5 h-4 w-4 grid place-items-center rounded-full bg-destructive text-[9px] font-bold text-destructive-foreground">
                  3
                </span>
              </Link>
              <button
                onClick={() => toast.info("Messages coming soon!")}
                className="hidden sm:grid h-10 w-10 place-items-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground transition"
              >
                <MessageSquare className="h-[18px] w-[18px]" />
              </button>
              <Link
                to="/candidate/help"
                className="hidden sm:grid h-10 w-10 place-items-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground transition"
              >
                <Help className="h-[18px] w-[18px]" />
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <div className="ml-1 flex items-center gap-2 rounded-xl border border-border px-3 py-2 hover:bg-muted transition cursor-pointer">
                    <span className="text-xs font-semibold">
                      {currentUser?.name || "Candidate"}
                    </span>
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="rounded-xl mt-2 w-48">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/candidate/profile" className="cursor-pointer">
                      My Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/candidate/settings" className="cursor-pointer">
                      Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={async () => {
                      await authService.signOut();
                      window.location.href = "/";
                    }}
                    className="text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer"
                  >
                    <LogOut className="h-4 w-4 mr-2" /> Log Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8 overflow-y-auto overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
