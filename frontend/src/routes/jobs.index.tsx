import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import * as React from "react";
import { useJobs } from "@/hooks/useJobs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Search, MapPin, Briefcase, Bookmark, Code, ArrowRight, Menu, X } from "lucide-react";

export const Route = createFileRoute("/jobs/")({
  component: PublicJobs,
  head: () => ({
    meta: [
      { title: "Open Positions — THINKER PLACE" },
      { name: "description", content: "Discover open opportunities and build the future with us." },
    ],
  }),
});

function JobCard({ j, onApply }: { j: any; onApply: (id: string) => void }) {
  const skillTags = j.requirements
    ? j.requirements
        .split(",")
        .slice(0, 4)
        .map((s: string) => s.trim())
    : [];

  return (
    <Link to="/jobs/$jobId" params={{ jobId: j.id }} className="block group">
      <Card className="rounded-[1.5rem] border-border shadow-soft hover:shadow-elevate hover:-translate-y-1 transition-all duration-300 group-hover:border-primary/40 cursor-pointer h-full bg-card">
        <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
          <div>
            <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 mb-3">
              <div className="h-12 w-12 rounded-2xl grid place-items-center shrink-0 bg-primary/10 text-primary shadow-sm">
                <Code className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-extrabold text-base text-foreground group-hover:text-primary transition-colors leading-snug truncate">
                    {j.title}
                  </h3>
                  {j.status === "Published" && (
                    <Badge
                      className="rounded-full bg-success/15 text-success border-transparent h-5 text-[10px] font-bold"
                      variant="outline"
                    >
                      Active
                    </Badge>
                  )}
                </div>
                <div className="text-xs font-semibold text-muted-foreground mt-0.5">
                  {j.department}
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                className="grid h-8 w-8 place-items-center rounded-xl hover:bg-muted transition text-muted-foreground hover:text-foreground"
              >
                <Bookmark className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-primary shrink-0" /> {j.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Briefcase className="h-3.5 w-3.5 text-primary shrink-0" /> {j.experience_level}
              </span>
              <Badge
                variant="outline"
                className="rounded-full text-[10px] font-bold text-info bg-info/5 border-info/20"
              >
                {j.type}
              </Badge>
            </div>

            {skillTags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {skillTags.map((st: string) => (
                  <Badge
                    key={st}
                    variant="secondary"
                    className="rounded-lg text-[10px] font-medium bg-muted/60 text-muted-foreground"
                  >
                    {st}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="mt-2 pt-3 border-t border-border flex items-center justify-between">
              <Badge
                variant="outline"
                className="rounded-full text-[10px] font-bold text-success bg-success/5 border-success/20"
              >
                Active Opening
              </Badge>
              <div className="flex gap-2 shrink-0">
                <Button
                  size="sm"
                  className="rounded-xl font-semibold group-hover:bg-primary/90 h-9"
                >
                  Apply Now{" "}
                  <ArrowRight className="h-3.5 w-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function PublicJobs() {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const navigate = useNavigate();

  const { jobs, isLoading } = useJobs({
    search: searchQuery || undefined,
  });

  const activeJobs = jobs.filter((j) => j.status === "Published");

  const handleApply = (jobId: string) => {
    navigate({ to: "/jobs/$jobId", params: { jobId } });
  };

  const nav = ["Home", "About Us", "Contact"];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="fixed top-4 left-0 right-0 z-50 px-4 md:px-8 w-full mx-auto max-w-[1440px] transition-all duration-300">
        <header className="rounded-[2rem] border border-border/60 bg-background/80 backdrop-blur-md shadow-lg shadow-black/5">
          <div className="px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
            <Link to="/">
              <img
                src="/logo.png"
                alt="THINKER PLACE Logo"
                className="h-12 w-auto object-contain"
              />
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center justify-center gap-1">
              {nav.map((n) => (
                <a
                  key={n}
                  href="#"
                  className="px-4 py-2 text-sm font-medium rounded-lg hover:bg-muted transition text-foreground"
                >
                  {n}
                </a>
              ))}
            </nav>

            {/* Desktop Auth Buttons */}
            <div className="hidden lg:flex items-center gap-2 shrink-0">
              <Link to="/candidate">
                <Button variant="outline" className="rounded-xl">
                  Login
                </Button>
              </Link>
              <Link to="/candidate">
                <Button className="rounded-xl">Signup</Button>
              </Link>
            </div>

            {/* Mobile Menu Trigger */}
            <div className="lg:hidden">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="rounded-xl h-10 w-10 hover:bg-muted"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </Button>
            </div>
          </div>

          {/* Mobile Navigation Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden border-t border-border bg-background/95 backdrop-blur-lg absolute top-20 left-0 w-full shadow-lg z-20">
              <div className="flex flex-col p-6 space-y-4">
                <nav className="flex flex-col space-y-1">
                  {nav.map((n) => (
                    <a
                      key={n}
                      href="#"
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-4 py-3 text-base font-semibold rounded-xl hover:bg-muted transition text-foreground"
                    >
                      {n}
                    </a>
                  ))}
                </nav>
                <div className="border-t border-border pt-4 grid grid-cols-2 gap-3">
                  <Link to="/candidate" onClick={() => setMobileMenuOpen(false)} className="w-full">
                    <Button variant="outline" className="w-full rounded-xl py-5 font-bold">
                      Login
                    </Button>
                  </Link>
                  <Link to="/candidate" onClick={() => setMobileMenuOpen(false)} className="w-full">
                    <Button className="w-full rounded-xl py-5 font-bold">Signup</Button>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </header>
      </div>

      {/* Main Content */}
      <main className="flex-1 w-full mx-auto max-w-[1440px] px-6 lg:px-12 pb-12 pt-32">
        <div className="mb-10 text-center max-w-2xl mx-auto space-y-4">
          <Badge className="rounded-full bg-primary/10 text-primary border-transparent px-3 py-1">
            Join Our Team
          </Badge>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight">Open Positions</h1>
          <p className="text-muted-foreground text-lg">
            Discover your next career opportunity and build the future with us.
          </p>
        </div>

        {/* Search Bar */}
        <Card className="rounded-2xl border-border shadow-soft mb-8 max-w-4xl mx-auto">
          <CardContent className="p-4">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search jobs, skills or departments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-11 rounded-xl bg-muted/50 border-transparent focus-visible:bg-background"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Job Listings */}
        <div className="max-w-6xl mx-auto">
          {isLoading ? (
            <div className="py-12 text-center space-y-4">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto" />
              <p className="text-muted-foreground">Loading open positions...</p>
            </div>
          ) : activeJobs.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="h-12 w-12 bg-muted rounded-xl mx-auto grid place-items-center text-muted-foreground">
                <Briefcase className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-lg">No active positions found</h4>
                <p className="text-sm text-muted-foreground">
                  Try adjusting your search criteria or check back later.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeJobs.map((j) => (
                <JobCard key={j.id} j={j} onApply={handleApply} />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 py-12 mt-auto">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12 text-center text-sm text-slate-400 font-medium">
          © 2026 THINKER PLACE. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
