import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard } from "@/components/candidate/ui";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, TrendingUp, Sparkles, CheckCircle2, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/candidate/ai-insights")({ component: Insights });

function Insights() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Resume Insights"
        subtitle="Personalized recommendations powered by AI."
        action={
          <Button className="rounded-xl gap-2">
            <Download className="h-4 w-4" /> Download Report
          </Button>
        }
      />

      <div className="grid lg:grid-cols-3 gap-4">
        <SectionCard title="ATS Score">
          <div className="flex flex-col items-center py-2">
            <div className="relative h-40 w-40">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="oklch(0.92 0.008 260)"
                  strokeWidth="3.5"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="oklch(0.65 0.16 155)"
                  strokeWidth="3.5"
                  strokeDasharray="82 100"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 grid place-items-center text-center">
                <div>
                  <div className="text-4xl font-black text-success">82</div>
                  <div className="text-xs text-muted-foreground">Excellent</div>
                </div>
              </div>
            </div>
            <div className="mt-4 text-xs font-semibold text-success flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              +8 pts since last month
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Resume Summary" className="lg:col-span-2">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Priya is a Product Manager with 6+ years shipping B2B SaaS. Strong in product strategy,
            analytics, and stakeholder communication. Her resume clearly communicates outcomes with
            metrics, and it aligns well with senior IC PM roles.
          </p>
          <div className="mt-4 grid sm:grid-cols-3 gap-3">
            {[
              { label: "Skills Detected", value: "18", tone: "bg-primary/10 text-primary" },
              {
                label: "Experience",
                value: "6.2 yrs",
                tone: "bg-purple-accent/10 text-purple-accent",
              },
              { label: "Education Level", value: "B.Tech", tone: "bg-info/10 text-info" },
            ].map((k) => (
              <div key={k.label} className={`rounded-xl p-3 ${k.tone}`}>
                <div className="text-[11px] font-medium">{k.label}</div>
                <div className="text-xl font-bold">{k.value}</div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <SectionCard title="Strengths">
          <ul className="space-y-2 text-sm">
            {[
              "Strong quantified outcomes across roles",
              "Product strategy & roadmapping experience",
              "Excellent tools coverage (JIRA, SQL, Figma)",
              "Consistent tenure and progression",
            ].map((s) => (
              <li key={s} className="flex gap-2">
                <CheckCircle2 className="h-4 w-4 text-success mt-0.5" />
                {s}
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="Missing Skills">
          <div className="flex flex-wrap gap-2">
            {[
              "A/B Testing",
              "Product Analytics (Amplitude)",
              "LLMs / AI PM",
              "Growth Loops",
              "SQL Advanced",
            ].map((s) => (
              <Badge
                key={s}
                variant="outline"
                className="rounded-full bg-destructive/5 border-destructive/20 text-destructive px-3 py-1"
              >
                <AlertTriangle className="h-3 w-3 mr-1" />
                {s}
              </Badge>
            ))}
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Skill Gap">
        <div className="space-y-3">
          {[
            { s: "Product Strategy", have: 92, need: 90 },
            { s: "Data Analysis", have: 75, need: 85 },
            { s: "A/B Testing", have: 45, need: 80 },
            { s: "SQL", have: 60, need: 75 },
            { s: "LLM/AI PM", have: 30, need: 70 },
          ].map((r) => (
            <div
              key={r.s}
              className="grid grid-cols-[120px_minmax(0,1fr)_60px] items-center gap-3 text-xs"
            >
              <div className="font-medium truncate">{r.s}</div>
              <div className="relative h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 bg-primary rounded-full"
                  style={{ width: `${r.have}%` }}
                />
                <div
                  className="absolute top-0 h-full w-0.5 bg-destructive"
                  style={{ left: `${r.need}%` }}
                />
              </div>
              <div className="text-right font-semibold">
                {r.have}/<span className="text-muted-foreground">{r.need}</span>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="AI Recommendations">
        <div className="grid md:grid-cols-2 gap-3">
          {[
            "Add concrete metrics for your last two roles (revenue, users, growth).",
            "Highlight one AI/LLM-oriented project to align with 2025 hiring trends.",
            "Trim resume to 1 page and reorder skills section by relevance.",
            "Add a portfolio link showcasing PRDs and shipped work.",
          ].map((r) => (
            <Card key={r} className="rounded-xl border-border shadow-soft">
              <CardContent className="p-4 flex items-start gap-3">
                <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary grid place-items-center shrink-0">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="text-sm">{r}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
