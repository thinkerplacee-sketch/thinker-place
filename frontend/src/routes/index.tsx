import { createFileRoute, Link } from "@tanstack/react-router";
import * as React from "react";
import { useJobs } from "@/hooks/useJobs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Search,
  MapPin,
  Briefcase,
  Bookmark,
  Rocket,
  Play,
  ArrowRight,
  Users,
  TrendingUp,
  Heart,
  Code,
  Palette,
  BarChart3,
  Cloud,
  Star,
  Home,
  Menu,
  X,
  Phone,
  Mail,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  component: Landing,
  head: () => ({
    meta: [
      { title: "THINKER PLACE Careers — Innovate STEM Education" },
      {
        name: "description",
        content:
          "Join THINKER PLACE: Help us build the ultimate learning platform and STEM educational DIY toys for curious minds.",
      },
    ],
  }),
});

const nav = [
  { label: "Home", href: "#" },
  { label: "About Us", href: "https://thinkerplace.co/pages/about-us" },
  { label: "Contact", href: "#contact" },
];

function Landing() {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedDept, setSelectedDept] = React.useState("All Departments");
  const [selectedLoc, setSelectedLoc] = React.useState("All Locations");
  const [selectedExp, setSelectedExp] = React.useState("All Experience Levels");
  const [selectedType, setSelectedType] = React.useState("All Job Types");

  const { jobs } = useJobs({ status: "Published" });

  // Dynamically extract unique departments whose jobs are available
  const departments = React.useMemo(() => {
    const depts = new Set<string>();
    jobs.forEach((j) => {
      if (j.department) depts.add(j.department);
    });
    return ["All Departments", ...Array.from(depts)];
  }, [jobs]);

  // Client-side filtering logic
  const filteredJobs = React.useMemo(() => {
    return jobs.filter((j) => {
      // 1. Search Query (Title, Department, Requirements)
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = j.title?.toLowerCase().includes(query);
        const matchesDept = j.department?.toLowerCase().includes(query);
        const matchesReq = j.requirements?.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDept && !matchesReq) return false;
      }

      // 2. Department Filter
      if (selectedDept !== "All Departments") {
        if (j.department !== selectedDept) return false;
      }

      // 3. Location Filter (Mumbai and Pune)
      if (selectedLoc !== "All Locations") {
        const loc = j.location?.toLowerCase() || "";
        if (selectedLoc === "Mumbai" && !loc.includes("mumbai")) return false;
        if (selectedLoc === "Pune" && !loc.includes("pune")) return false;
      }

      // 4. Experience Level Filter (Associate, Intermediate, Senior)
      if (selectedExp !== "All Experience Levels") {
        const exp = j.experience_level?.toLowerCase() || "";
        const isSenior =
          exp.includes("senior") ||
          exp.includes("8+") ||
          exp.includes("8-10") ||
          exp.includes("8-12") ||
          exp.includes("5-10") ||
          exp.includes("5-8") ||
          exp.includes("6-8") ||
          exp.includes("6-10");
        const isAssociate =
          exp.includes("associate") ||
          exp.includes("entry") ||
          exp.includes("1-3") ||
          exp.includes("2-4") ||
          exp.includes("proven");
        const isIntermediate = !isSenior && !isAssociate;

        if (selectedExp === "Associate" && !isAssociate) return false;
        if (selectedExp === "Intermediate" && !isIntermediate) return false;
        if (selectedExp === "Senior" && !isSenior) return false;
      }

      // 5. Job Type Filter (Remote, On-site, Hybrid)
      if (selectedType !== "All Job Types") {
        const loc = j.location?.toLowerCase() || "";
        const isRemote = loc.includes("remote");
        const isHybrid = loc.includes("hybrid");
        const isOnSite = !isRemote && !isHybrid;

        if (selectedType === "Remote" && !isRemote) return false;
        if (selectedType === "Hybrid" && !isHybrid) return false;
        if (selectedType === "On-site" && !isOnSite) return false;
      }

      return true;
    });
  }, [jobs, searchQuery, selectedDept, selectedLoc, selectedExp, selectedType]);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Header */}
      <div className="fixed top-4 left-0 right-0 z-50 px-4 md:px-8 w-full mx-auto max-w-[1440px] transition-all duration-300">
        <header className="rounded-[2rem] border border-border/60 bg-background/80 backdrop-blur-md shadow-lg shadow-black/5">
          <div className="px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
            <Link to="/" className="flex items-center gap-3 min-w-0">
              <img
                src="/logo.png"
                alt="THINKER PLACE Logo"
                className="h-12 w-auto object-contain"
              />
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center justify-center gap-1">
              {nav.map((n, i) => (
                <a
                  key={n.label}
                  href={n.href}
                  className={`px-4 py-2 text-sm font-medium rounded-lg hover:bg-muted transition ${i === 0 ? "text-primary" : "text-foreground"}`}
                >
                  {n.label}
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
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </Button>
            </div>
          </div>

          {/* Mobile Navigation Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden border-t border-border bg-background/95 backdrop-blur-lg absolute top-20 left-0 w-full shadow-lg z-20 transition-all duration-200">
              <div className="flex flex-col p-6 space-y-4">
                <nav className="flex flex-col space-y-1">
                  {nav.map((n, i) => (
                    <a
                      key={n.label}
                      href={n.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`px-4 py-3 text-base font-semibold rounded-xl hover:bg-muted transition ${i === 0 ? "text-primary bg-primary/5" : "text-foreground"}`}
                    >
                      {n.label}
                    </a>
                  ))}
                </nav>
                <div className="border-t border-border pt-4 grid grid-cols-2 gap-3">
                  <Link
                    to="/candidate"
                    search={{}}
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full"
                  >
                    <Button variant="outline" className="w-full rounded-xl py-5 font-bold">
                      Login
                    </Button>
                  </Link>
                  <Link
                    to="/candidate"
                    search={{}}
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full"
                  >
                    <Button className="w-full rounded-xl py-5 font-bold">Signup</Button>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </header>
      </div>

      {/* Hero */}
      <section className="relative overflow-hidden pt-28">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12 pb-8 grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-left">
            <Badge className="rounded-full bg-info/10 text-info border-info/20 hover:bg-info/10 mb-6 gap-1.5 px-3 py-1">
              <Rocket className="h-3.5 w-3.5" /> We're Hiring!
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[1.05] mx-auto lg:mx-0 max-w-xl">
              Shape young minds <br /> with <span className="text-primary">THINKER PLACE</span>
            </h1>
            <p className="mt-6 text-base md:text-lg text-muted-foreground max-w-lg mx-auto lg:mx-0">
              Join us in our mission to revolutionize education with STEM DIY Toys, Robotics, and innovative Learning Management Systems.
            </p>
            <div className="mt-8 flex flex-wrap justify-center lg:justify-start gap-3">
              <Link to="/candidate" search={{}}>
                <Button size="lg" className="rounded-xl gap-2 h-12 px-6">
                  Explore Jobs <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
          <div className="relative max-w-lg lg:max-w-none mx-auto w-full">
            <div className="absolute -top-8 right-0 h-[300px] w-[300px] sm:h-[420px] sm:w-[420px] rounded-full bg-gradient-to-br from-primary/30 via-purple-accent/20 to-info/20 blur-3xl" />
            <div className="relative aspect-[4/3] rounded-[2rem] overflow-hidden shadow-elevate bg-gradient-to-br from-primary/80 via-info/60 to-purple-accent/70">
              <div className="absolute inset-0 grid place-items-center">
                <div className="px-8 flex justify-center w-full">
                  <img
                    src="/logo.png"
                    alt="THINKER PLACE Logo"
                    className="w-auto max-w-[80%] h-auto max-h-32 object-contain drop-shadow-xl"
                  />
                </div>
              </div>
            </div>
            {/* Floating features card */}
            <div className="absolute -bottom-6 left-0 right-0 mx-auto sm:mx-0 sm:right-auto sm:left-6 bg-card rounded-2xl shadow-elevate border border-border p-4 grid grid-cols-3 gap-4 sm:gap-6 max-w-[280px] sm:max-w-sm">
              {[
                { icon: Rocket, label: "Innovation", tone: "text-primary" },
                { icon: Heart, label: "Impact", tone: "text-primary" },
                { icon: Code, label: "STEM Focus", tone: "text-primary" },
              ].map((f) => (
                <div key={f.label} className="text-center">
                  <f.icon className={`h-6 w-6 mx-auto ${f.tone}`} />
                  <div className="text-[11px] font-semibold mt-1.5">{f.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Search bar */}
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12 pt-6">
          <Card className="rounded-2xl shadow-elevate border-border p-4 sm:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] gap-3">
              <div className="relative sm:col-span-2 lg:col-span-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search job title, role or keyword"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-11 rounded-xl bg-muted/50 border-transparent focus-visible:bg-background"
                />
              </div>

              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="h-11 rounded-xl px-3 text-sm bg-muted/50 border border-transparent text-muted-foreground w-full focus:outline-none focus:ring-1 focus:ring-primary focus:bg-background"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <select
                value={selectedLoc}
                onChange={(e) => setSelectedLoc(e.target.value)}
                className="h-11 rounded-xl px-3 text-sm bg-muted/50 border border-transparent text-muted-foreground w-full focus:outline-none focus:ring-1 focus:ring-primary focus:bg-background"
              >
                <option value="All Locations">All Locations</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Pune">Pune</option>
              </select>

              <select
                value={selectedExp}
                onChange={(e) => setSelectedExp(e.target.value)}
                className="h-11 rounded-xl px-3 text-sm bg-muted/50 border border-transparent text-muted-foreground w-full focus:outline-none focus:ring-1 focus:ring-primary focus:bg-background"
              >
                <option value="All Experience Levels">Experience Level</option>
                <option value="Associate">Associate</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Senior">Senior</option>
              </select>

              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="h-11 rounded-xl px-3 text-sm bg-muted/50 border border-transparent text-muted-foreground w-full focus:outline-none focus:ring-1 focus:ring-primary focus:bg-background"
              >
                <option value="All Job Types">Job Type</option>
                <option value="On-site">On-site</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>

              <Button
                onClick={() => {
                  const el = document.getElementById("featured-jobs");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                className="h-11 rounded-xl gap-2 px-6 sm:col-span-2 lg:col-span-1 w-full justify-center"
              >
                Search Jobs <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-muted-foreground font-medium">Popular Searches:</span>
              {["Marketing", "Sales", "HR", "Operations", "Design"].map((t) => (
                <Badge
                  key={t}
                  variant="secondary"
                  onClick={() => setSearchQuery(t)}
                  className="rounded-full font-normal px-3 py-1 cursor-pointer hover:bg-muted"
                >
                  {t}
                </Badge>
              ))}
            </div>
          </Card>
        </div>
      </section>

      {/* Featured Jobs */}
      <section id="featured-jobs" className="mx-auto max-w-[1440px] px-6 lg:px-12 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold">Featured Jobs</h2>
              <Badge variant="secondary" className="rounded-full">
                {filteredJobs.length} Openings
              </Badge>
            </div>
          </div>
          <Link
            to="/jobs"
            className="text-sm font-semibold text-primary flex items-center gap-1 hover:gap-2 transition-all"
          >
            View all jobs <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {filteredJobs.length === 0 ? (
          <div className="py-16 text-center space-y-4 border border-dashed border-border rounded-2xl bg-card/50 max-w-lg mx-auto">
            <div className="h-12 w-12 bg-muted rounded-xl mx-auto grid place-items-center text-muted-foreground">
              <Briefcase className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-lg">No matching positions found</h4>
              <p className="text-sm text-muted-foreground px-4">
                Try adjusting your filters or search terms, or submit your resume below for future
                roles.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredJobs.slice(0, 8).map((j, idx) => {
              const toneMap = [
                "bg-primary/10 text-primary",
                "bg-success/10 text-success",
                "bg-purple-accent/10 text-purple-accent",
                "bg-warning/15 text-warning",
                "bg-info/10 text-info",
              ];
              const icons = [Code, Palette, BarChart3, Cloud, Briefcase];
              const tone = toneMap[idx % toneMap.length];
              const Icon = icons[idx % icons.length];

              const skillTags = j.requirements
                ? j.requirements
                    .split(",")
                    .slice(0, 3)
                    .map((s: string) => s.trim())
                : [];

              return (
                <Link
                  key={j.id}
                  to="/jobs/$jobId"
                  params={{ jobId: j.id || "" }}
                  className="block group"
                >
                  <Card className="rounded-[1.5rem] border-border shadow-soft hover:shadow-elevate hover:-translate-y-1 transition-all duration-300 group-hover:border-primary/40 cursor-pointer h-full bg-card">
                    <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
                      <div>
                        <div className="flex items-start justify-between mb-3">
                          <div
                            className={`h-12 w-12 rounded-2xl grid place-items-center shrink-0 ${tone} shadow-sm`}
                          >
                            <Icon className="h-6 w-6" />
                          </div>
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              toast.info("Job saved to your list.");
                            }}
                            className="grid h-8 w-8 place-items-center rounded-xl hover:bg-muted transition text-muted-foreground hover:text-foreground"
                          >
                            <Bookmark className="h-4 w-4" />
                          </button>
                        </div>
                        <h3 className="font-extrabold text-base text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-2">
                          {j.title}
                        </h3>
                        <div className="text-xs font-semibold text-muted-foreground mt-1">
                          {j.department}
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-primary shrink-0" /> {j.location}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Briefcase className="h-3.5 w-3.5 text-primary shrink-0" />{" "}
                            {j.experience_level}
                          </span>
                        </div>

                        {skillTags.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {skillTags.map((st) => (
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
                          <div className="text-xs font-extrabold text-success">
                            {j.salary_range || "Market Rate"}
                          </div>
                          <Badge
                            variant="outline"
                            className="rounded-full text-[10px] font-bold text-info bg-info/5 border-info/20"
                          >
                            {j.type}
                          </Badge>
                        </div>
                        <div className="mt-3">
                          <Button className="w-full rounded-xl gap-2 font-semibold shadow-soft group-hover:bg-primary/90 h-10">
                            Apply Now{" "}
                            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}

        {/* CTA banner */}
        <Card className="mt-8 rounded-2xl border-border shadow-soft bg-gradient-to-r from-accent/50 via-primary/5 to-purple-accent/10">
          <CardContent className="p-6 flex flex-col md:grid md:grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-6 text-center md:text-left">
            <div className="hidden md:grid h-20 w-20 place-items-center rounded-2xl bg-primary/10 text-primary text-4xl shrink-0">
              👥
            </div>
            <div className="flex-1">
              <div className="font-bold text-lg">Don't see the right role?</div>
              <div className="text-sm text-muted-foreground mt-0.5">
                We're always looking for talented people. Send us your resume and we'll keep you in
                mind for future opportunities.
              </div>
            </div>
            <div className="w-full md:w-auto">
              <input type="file" id="resume-upload" className="hidden" accept=".pdf,.doc,.docx" />
              <Button
                asChild
                variant="outline"
                className="rounded-xl gap-2 h-11 w-full justify-center"
              >
                <label htmlFor="resume-upload" className="cursor-pointer">
                  Submit Resume <ArrowRight className="h-4 w-4" />
                </label>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Footer / Contact Section */}
      <footer className="bg-slate-950 pt-16 pb-8 mt-auto border-t-0">
        <div id="contact" className="mx-auto max-w-[1440px] px-6 lg:px-12">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="text-3xl font-black mb-4 text-white">Get In Touch</h2>
            <p className="text-slate-400 mb-10">
              We'd love to hear from you. Here is how you can reach us.
            </p>
            <div className="grid sm:grid-cols-3 gap-6">
              <Card className="rounded-2xl border-slate-800 shadow-soft bg-slate-900/50 text-slate-200">
                <CardContent className="p-6 flex flex-col items-center text-center">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary grid place-items-center mb-4">
                    <Mail className="h-6 w-6" />
                  </div>
                  <div className="font-bold mb-1 text-white">Email</div>
                  <a
                    href="mailto:care@thinkerplace.co"
                    className="text-sm text-slate-400 hover:text-primary transition-colors"
                  >
                    care@thinkerplace.co
                  </a>
                </CardContent>
              </Card>
              <Card className="rounded-2xl border-slate-800 shadow-soft bg-slate-900/50 text-slate-200">
                <CardContent className="p-6 flex flex-col items-center text-center">
                  <div className="h-12 w-12 rounded-xl bg-success/10 text-success grid place-items-center mb-4">
                    <Phone className="h-6 w-6" />
                  </div>
                  <div className="font-bold mb-1 text-white">Phone</div>
                  <a
                    href="tel:+919561616309"
                    className="text-sm text-slate-400 hover:text-success transition-colors"
                  >
                    +91 95616 16309
                  </a>
                </CardContent>
              </Card>
              <Card className="rounded-2xl border-slate-800 shadow-soft bg-slate-900/50 text-slate-200">
                <CardContent className="p-6 flex flex-col items-center text-center">
                  <div className="h-12 w-12 rounded-xl bg-info/10 text-info grid place-items-center mb-4">
                    <MapPin className="h-6 w-6" />
                  </div>
                  <div className="font-bold mb-1 text-white">Address</div>
                  <div className="text-sm text-slate-400">
                    F-17, East Court Phoenix Marketcity, Viman Nagar, Pune 411014
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-500 font-medium">
            <div>
              © {new Date().getFullYear()} THINKER PLACE. All rights reserved.
            </div>
            <div className="flex gap-4">
              <a href="https://thinkerplace.co/policies/privacy-policy" target="_blank" rel="noreferrer" className="hover:text-primary transition-colors">Privacy Policy</a>
              <a href="https://thinkerplace.co/policies/terms-of-service" target="_blank" rel="noreferrer" className="hover:text-primary transition-colors">Terms & Conditions</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
