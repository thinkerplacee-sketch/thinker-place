import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronRight, TrendingUp, TrendingDown } from "lucide-react";

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 mb-6">
      <div className="min-w-0">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight truncate">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0 flex gap-2">{action}</div>}
    </div>
  );
}

export function StatCard({
  icon: Icon,
  label,
  value,
  trend,
  tone = "primary",
  extra,
}: {
  icon: any;
  label: string;
  value: string;
  trend?: { value: string; up?: boolean };
  tone?: "primary" | "purple" | "success" | "warning" | "danger" | "info";
  extra?: ReactNode;
}) {
  const tones: Record<string, string> = {
    primary: "bg-primary/10 text-primary",
    purple: "bg-purple-accent/10 text-purple-accent",
    success: "bg-success/10 text-success",
    warning: "bg-warning/15 text-warning",
    danger: "bg-destructive/10 text-destructive",
    info: "bg-info/10 text-info",
  };
  return (
    <Card className="border-border rounded-2xl shadow-soft hover:shadow-elevate transition-shadow group cursor-pointer">
      <CardContent className="p-5">
        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
          <div className={cn("h-11 w-11 grid place-items-center rounded-xl shrink-0", tones[tone])}>
            <Icon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-muted-foreground truncate">{label}</div>
            <div className="text-2xl font-bold mt-0.5">{value}</div>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition" />
        </div>
        {(trend || extra) && (
          <div className="mt-3 flex items-center gap-2 text-xs">
            {trend && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 font-semibold",
                  trend.up ? "text-success" : "text-destructive",
                )}
              >
                {trend.up ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {trend.value}
              </span>
            )}
            {extra}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    "In Progress": "bg-info/10 text-info border-info/20",
    Applied: "bg-info/10 text-info border-info/20",
    Screening: "bg-purple-accent/10 text-purple-accent border-purple-accent/20",
    Assessment: "bg-warning/15 text-warning border-warning/30",
    Interview: "bg-primary/10 text-primary border-primary/20",
    Offered: "bg-success/10 text-success border-success/20",
    Hired: "bg-success/10 text-success border-success/20",
    Rejected: "bg-destructive/10 text-destructive border-destructive/20",
    Closed: "bg-muted text-muted-foreground border-border",
    Pending: "bg-warning/15 text-warning border-warning/30",
    Completed: "bg-success/10 text-success border-success/20",
    Scheduled: "bg-primary/10 text-primary border-primary/20",
    New: "bg-primary text-primary-foreground border-transparent",
  };
  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-full font-semibold px-2.5 py-0.5",
        map[status] || "bg-muted text-muted-foreground",
      )}
    >
      {status}
    </Badge>
  );
}

export function ProgressTimeline({ stages, current }: { stages: string[]; current: number }) {
  return (
    <div className="relative">
      <div className="absolute top-4 left-0 right-0 h-1 bg-muted rounded-full" />
      <div
        className="absolute top-4 left-0 h-1 bg-gradient-to-r from-primary to-purple-accent rounded-full transition-all"
        style={{ width: `${(current / (stages.length - 1)) * 100}%` }}
      />
      <div
        className="relative grid"
        style={{ gridTemplateColumns: `repeat(${stages.length}, 1fr)` }}
      >
        {stages.map((s, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <div key={s} className="flex flex-col items-center gap-2">
              <div
                className={cn(
                  "h-8 w-8 rounded-full grid place-items-center border-2 text-xs font-bold transition-all z-10",
                  done && "bg-success border-success text-success-foreground",
                  active &&
                    "bg-primary border-primary text-primary-foreground ring-4 ring-primary/20 scale-110",
                  !done && !active && "bg-card border-border text-muted-foreground",
                )}
              >
                {done ? "✓" : i + 1}
              </div>
              <div
                className={cn(
                  "text-xs font-medium text-center",
                  active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {s}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SectionCard({
  title,
  action,
  children,
  className,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("border-border rounded-2xl shadow-soft", className)}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-5 pt-5 pb-3">
        <h3 className="font-semibold truncate">{title}</h3>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <CardContent className="pt-0 px-5 pb-5">{children}</CardContent>
    </Card>
  );
}
