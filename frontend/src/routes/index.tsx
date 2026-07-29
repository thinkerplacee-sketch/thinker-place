import { createFileRoute, Link } from "@tanstack/react-router";
import * as React from "react";
import { useJobs } from "@/hooks/useJobs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Search, MapPin, Briefcase, Bookmark, Rocket, Play, ArrowRight, Users, TrendingUp,
  Heart, Code, Palette, BarChart3, Cloud, Star, Home, Menu, X, Phone, Mail
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  component: Landing,
  head: () => ({
    meta: [
      { title: "THINKER PLACE Careers — Build the Future With Us" },
      { name: "description", content: "Join THINKER PLACE: a team of innovators, problem solvers, and dreamers building technology that makes an impact." },
    ],
  }),
});




const nav = [
  { label: "Home", href: "#" },
  { label: "About Us", href: "https://thinkerplace.co/pages/about-us" },
  { label: "Contact", href: "#contact" }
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
        const isSenior = exp.includes("senior") || exp.includes("8+") || exp.includes("8-10") || exp.includes("8-12") || exp.includes("5-10") || exp.includes("5-8") || exp.includes("6-8") || exp.includes("6-10");
        const isAssociate = exp.includes("associate") || exp.includes("entry") || exp.includes("1-3") || exp.includes("2-4") || exp.includes("proven");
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
    <div className="min-h-screen bg-[#F8F9FA] text-[#212529] overflow-x-hidden">
      {/* Header */}
      <header className="border-b border-[#E9ECEF] bg-[#FFFFFF]/95 backdrop-blur-md sticky top-0 z-30 shadow-xs">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12 h-20 flex items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-3 min-w-0">
            <img src="/logo.png" alt="THINKER PLACE Logo" className="h-12 w-auto object-contain" />
          </Link>
          
          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center justify-center gap-2">
            {nav.map((n, i) => (
              <a 
                key={n.label} 
                href={n.href} 
                className={`px-4 py-2 text-sm font-bold rounded-lg transition-all ${i === 0 ? "text-[#00A896] bg-[#E0F7FA]/50" : "text-[#212529] hover:text-[#00A896] hover:bg-[#E0F7FA]/30"}`}
              >
                {n.label}
              </a>
            ))}
          </nav>
          
          {/* Desktop Auth Buttons */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <Link to="/candidate">
              <Button variant="outline" className="rounded-xl border-[#E9ECEF] text-[#212529] font-bold hover:border-[#00A896] hover:text-[#00A896] hover:bg-[#E0F7FA]/30 px-5">
                Login
              </Button>
            </Link>
            <Link to="/candidate">
              <Button className="rounded-xl bg-[#F5B800] text-[#212529] font-black hover:bg-[#e0a700] shadow-sm border-0 px-6">
                Explore Portal
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Trigger */}
          <div className="lg:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-xl h-10 w-10 text-[#212529] hover:bg-[#E0F7FA]/40"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E9ECEF] bg-[#FFFFFF] absolute top-20 left-0 w-full shadow-lg z-20 transition-all duration-200">
            <div className="flex flex-col p-6 space-y-4">
              <nav className="flex flex-col space-y-1">
                {nav.map((n, i) => (
                  <a
                    key={n.label}
                    href={n.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`px-4 py-3 text-base font-bold rounded-xl transition ${i === 0 ? "text-[#00A896] bg-[#E0F7FA]/50" : "text-[#212529] hover:bg-[#E0F7FA]/30"}`}
                  >
                    {n.label}
                  </a>
                ))}
              </nav>
              <div className="border-t border-[#E9ECEF] pt-4 grid grid-cols-2 gap-3">
                <Link to="/candidate" search={{}} onClick={() => setMobileMenuOpen(false)} className="w-full">
                  <Button variant="outline" className="w-full rounded-xl py-5 font-bold border-[#E9ECEF] text-[#212529]">Login</Button>
                </Link>
                <Link to="/candidate" search={{}} onClick={() => setMobileMenuOpen(false)} className="w-full">
                  <Button className="w-full rounded-xl py-5 font-black bg-[#F5B800] text-[#212529] hover:bg-[#e0a700]">Explore Portal</Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12 pt-12 pb-8 grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-left">
            <Badge className="rounded-full bg-[#E0F7FA] text-[#00A896] border border-[#00A896]/30 hover:bg-[#E0F7FA] mb-6 gap-2 px-4 py-1.5 font-bold shadow-xs">
              <Rocket className="h-4 w-4 text-[#00A896]" /> We're Hiring! STEM Innovators Welcome
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[1.05] mx-auto lg:mx-0 max-w-xl text-[#212529]">
              Build the future <br /> with <span className="text-[#00A896]">THINKER</span> <span className="text-[#F5B800]">PLACE</span>
            </h1>
            <p className="mt-6 text-base md:text-lg text-[#212529]/80 font-medium max-w-lg mx-auto lg:mx-0">
              We are a team of innovators, problem solvers, and dreamers building technology that makes an impact.
            </p>
            <div className="mt-8 flex flex-wrap justify-center lg:justify-start gap-3">
              <Link to="/candidate" search={{}}>
                <Button size="lg" className="rounded-xl gap-2 h-12 px-8 bg-[#F5B800] text-[#212529] font-black hover:bg-[#e0a700] shadow-md border-0 text-base">
                  Explore Jobs <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
          
          {/* Interactive Preview Card */}
          <div className="relative max-w-lg lg:max-w-none mx-auto w-full">
            <div className="absolute -top-10 right-0 h-[320px] w-[320px] rounded-full bg-[#E0F7FA] blur-3xl opacity-80 -z-10" />
            <div className="absolute -bottom-10 left-10 h-[260px] w-[260px] rounded-full bg-[#00A896]/15 blur-3xl -z-10" />
            
            <div className="relative rounded-[2rem] bg-[#212529] text-white p-6 sm:p-8 shadow-2xl border border-[#00A896]/40 overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#00A896]/20 to-transparent rounded-bl-full pointer-events-none" />
              
              <div className="flex items-center justify-between mb-6 relative z-10">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-[#F5B800] text-[#212529] font-black text-2xl grid place-items-center shadow-lg">
                    TP
                  </div>
                  <div>
                    <div className="font-black text-lg text-white">Thinker Place Portal</div>
                    <div className="text-xs text-[#E0F7FA]/80 font-semibold">STEM & Innovation Careers</div>
                  </div>
                </div>
                <Badge className="bg-[#00A896] text-white border-0 font-bold px-3 py-1 rounded-full text-xs">
                  Live Status
                </Badge>
              </div>

              <div className="space-y-4 my-6 relative z-10">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                  <div className="text-xs font-semibold text-[#E0F7FA] mb-1 flex items-center justify-between">
                    <span>Featured Profile Match</span>
                    <span className="text-[#F5B800] font-bold">98% STEM Match</span>
                  </div>
                  <div className="text-sm font-black text-white">Robotics & AI Innovation Lead</div>
                  <div className="text-xs text-white/75 mt-0.5">Pune / Mumbai, India • Hybrid</div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {["Robotics", "AI / ML", "STEM EdTech", "Innovation Lab"].map((tag) => (
                    <span key={tag} className="px-3 py-1 rounded-full text-xs font-bold bg-[#00A896]/20 text-[#E0F7FA] border border-[#00A896]/40">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-white/15 flex items-center justify-between text-xs font-medium text-white/80 relative z-10">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#00A896] animate-pulse" />
                  <span>Interactive STEM Identity</span>
                </div>
                <span className="text-[#F5B800] font-black">Explore Portal →</span>
              </div>
            </div>

            {/* Floating features card */}
            <div className="absolute -bottom-6 left-0 right-0 mx-auto sm:mx-0 sm:right-auto sm:left-6 bg-[#FFFFFF] rounded-2xl shadow-elevate border border-[#E9ECEF] p-4 grid grid-cols-3 gap-4 sm:gap-6 max-w-[280px] sm:max-w-sm z-20">
              {[
                { icon: Users, label: "STEM Leaders", tone: "text-[#00A896]" },
                { icon: TrendingUp, label: "Rapid Growth", tone: "text-[#F5B800]" },
                { icon: Rocket, label: "Innovation Lab", tone: "text-[#00A896]" },
              ].map((f) => (
                <div key={f.label} className="text-center">
                  <f.icon className={`h-6 w-6 mx-auto ${f.tone}`} />
                  <div className="text-[11px] font-bold text-[#212529] mt-1.5">{f.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Search bar */}
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12 pt-8">
          <Card className="rounded-2xl shadow-elevate bg-[#FFFFFF] border border-[#E9ECEF] p-4 sm:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] gap-3">
              <div className="relative sm:col-span-2 lg:col-span-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#212529]/50" />
                <Input
                  placeholder="Search job title, role or keyword"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-11 rounded-xl bg-[#F8F9FA] border-[#E9ECEF] text-[#212529] focus-visible:bg-[#FFFFFF] focus-visible:ring-2 focus-visible:ring-[#00A896] font-medium"
                />
              </div>
              
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="h-11 rounded-xl px-3 text-sm bg-[#F8F9FA] border border-[#E9ECEF] text-[#212529] w-full focus:outline-none focus:ring-2 focus:ring-[#00A896] focus:bg-[#FFFFFF] font-medium"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>

              <select
                value={selectedLoc}
                onChange={(e) => setSelectedLoc(e.target.value)}
                className="h-11 rounded-xl px-3 text-sm bg-[#F8F9FA] border border-[#E9ECEF] text-[#212529] w-full focus:outline-none focus:ring-2 focus:ring-[#00A896] focus:bg-[#FFFFFF] font-medium"
              >
                <option value="All Locations">All Locations</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Pune">Pune</option>
              </select>

              <select
                value={selectedExp}
                onChange={(e) => setSelectedExp(e.target.value)}
                className="h-11 rounded-xl px-3 text-sm bg-[#F8F9FA] border border-[#E9ECEF] text-[#212529] w-full focus:outline-none focus:ring-2 focus:ring-[#00A896] focus:bg-[#FFFFFF] font-medium"
              >
                <option value="All Experience Levels">Experience Level</option>
                <option value="Associate">Associate</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Senior">Senior</option>
              </select>

              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="h-11 rounded-xl px-3 text-sm bg-[#F8F9FA] border border-[#E9ECEF] text-[#212529] w-full focus:outline-none focus:ring-2 focus:ring-[#00A896] focus:bg-[#FFFFFF] font-medium"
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
                className="h-11 rounded-xl gap-2 px-6 sm:col-span-2 lg:col-span-1 w-full justify-center bg-[#F5B800] text-[#212529] font-black hover:bg-[#e0a700] shadow-sm border-0 text-sm"
              >
                Search Jobs <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[#212529]/70 font-bold">Popular Searches:</span>
              {["Robotics", "AI Engineering", "EdTech", "Operations", "Design"].map((t) => (
                <Badge
                  key={t}
                  variant="secondary"
                  onClick={() => setSearchQuery(t)}
                  className="rounded-full font-bold px-3.5 py-1 cursor-pointer bg-[#E0F7FA]/60 text-[#00A896] hover:bg-[#E0F7FA] border border-[#00A896]/20 transition-colors"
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
              <h2 className="text-2xl font-black text-[#212529]">Featured Jobs</h2>
              <Badge className="rounded-full bg-[#E0F7FA] text-[#00A896] border border-[#00A896]/30 font-bold px-3 py-0.5">{filteredJobs.length} Openings</Badge>
            </div>
          </div>
          <Link to="/jobs" className="text-sm font-bold text-[#00A896] flex items-center gap-1 hover:gap-2 transition-all hover:underline">View all jobs <ArrowRight className="h-4 w-4" /></Link>
        </div>

        {filteredJobs.length === 0 ? (
          <div className="py-16 text-center space-y-4 border border-dashed border-[#E9ECEF] rounded-2xl bg-[#FFFFFF] max-w-lg mx-auto shadow-xs">
            <div className="h-12 w-12 bg-[#E0F7FA] text-[#00A896] rounded-xl mx-auto grid place-items-center">
              <Briefcase className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-black text-lg text-[#212529]">No matching positions found</h4>
              <p className="text-sm text-[#212529]/70 px-4">Try adjusting your filters or search terms, or submit your resume below for future STEM roles.</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredJobs.slice(0, 8).map((j, idx) => {
              const icons = [Code, Palette, BarChart3, Cloud, Briefcase];
              const Icon = icons[idx % icons.length];
              
              const skillTags = j.requirements
                ? j.requirements.split(",").slice(0, 3).map((s: string) => s.trim())
                : [];

              return (
                <Link key={j.id} to="/jobs/$jobId" params={{ jobId: j.id || "" }} className="block group">
                  <Card className="rounded-[1.5rem] bg-[#FFFFFF] border border-[#E9ECEF] shadow-soft hover:shadow-[0_0_20px_rgba(0,168,150,0.15)] hover:border-[#00A896] hover:-translate-y-1 transition-all duration-300 cursor-pointer h-full">
                    <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
                      <div>
                        <div className="flex items-start justify-between mb-3">
                          <div className="h-12 w-12 rounded-2xl grid place-items-center shrink-0 bg-[#E0F7FA] text-[#212529] shadow-xs border border-[#00A896]/20">
                            <Icon className="h-6 w-6 text-[#212529]" />
                          </div>
                          <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); toast.info("Job saved to your list."); }} className="grid h-8 w-8 place-items-center rounded-xl hover:bg-[#F8F9FA] transition text-[#212529]/50 hover:text-[#00A896]">
                            <Bookmark className="h-4 w-4" />
                          </button>
                        </div>
                        <h3 className="font-black text-base text-[#212529] group-hover:text-[#00A896] transition-colors leading-snug line-clamp-2">{j.title}</h3>
                        <div className="text-xs font-bold text-[#00A896] mt-1">{j.department}</div>
                        
                        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#212529]/75">
                          <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-[#00A896] shrink-0" /> {j.location}</span>
                          <span className="inline-flex items-center gap-1.5"><Briefcase className="h-3.5 w-3.5 text-[#00A896] shrink-0" /> {j.experience_level}</span>
                        </div>

                        {skillTags.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {skillTags.map((st) => (
                              <Badge key={st} variant="secondary" className="rounded-lg text-[10px] font-bold bg-[#E0F7FA]/60 text-[#212529] border border-[#00A896]/20">
                                {st}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="mt-2 pt-3 border-t border-[#E9ECEF] flex items-center justify-between">
                          <div className="text-xs font-black text-[#00A896]">{j.salary_range || "Market Rate"}</div>
                          <Badge variant="outline" className="rounded-full text-[10px] font-bold text-[#212529] bg-[#F8F9FA] border-[#E9ECEF] px-2.5 py-0.5">{j.type}</Badge>
                        </div>
                        <div className="mt-3">
                          <Button className="w-full rounded-xl gap-2 font-black bg-[#F5B800] text-[#212529] hover:bg-[#e0a700] shadow-sm border-0 h-10">
                            Apply Now <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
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
        <Card className="mt-8 rounded-2xl bg-[#E0F7FA]/60 border border-[#00A896]/30 shadow-soft">
          <CardContent className="p-6 flex flex-col md:grid md:grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-6 text-center md:text-left">
            <div className="hidden md:grid h-20 w-20 place-items-center rounded-2xl bg-[#00A896] text-white text-4xl shrink-0 shadow-md">🧪</div>
            <div className="flex-1">
              <div className="font-black text-lg text-[#212529]">Don't see the right role?</div>
              <div className="text-sm text-[#212529]/80 font-medium mt-0.5">We're always looking for talented STEM innovators. Send us your resume and we'll keep you in mind for future opportunities.</div>
            </div>
            <div className="w-full md:w-auto">
              <input type="file" id="resume-upload" className="hidden" accept=".pdf,.doc,.docx" />
              <Button asChild className="rounded-xl gap-2 h-11 w-full justify-center bg-[#F5B800] text-[#212529] font-black hover:bg-[#e0a700] border-0 shadow-sm">
                <label htmlFor="resume-upload" className="cursor-pointer">
                  Submit Resume <ArrowRight className="h-4 w-4" />
                </label>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Contact Section */}
      <section id="contact" className="mx-auto max-w-[1440px] px-6 lg:px-12 py-16">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-black text-[#212529] mb-4">Get In Touch</h2>
          <p className="text-[#212529]/75 font-medium mb-10">We'd love to hear from you. Here is how you can reach us.</p>
          <div className="grid sm:grid-cols-3 gap-6">
            <Card className="rounded-2xl bg-[#FFFFFF] border border-[#E9ECEF] shadow-soft hover:shadow-md transition-all">
              <CardContent className="p-6 flex flex-col items-center text-center">
                <div className="h-12 w-12 rounded-xl bg-[#E0F7FA] text-[#00A896] grid place-items-center mb-4 border border-[#00A896]/20 shadow-xs">
                  <Mail className="h-6 w-6" />
                </div>
                <div className="font-black text-[#212529] mb-1">Email</div>
                <a href="mailto:care@thinkerplace.co" className="text-sm font-semibold text-[#212529]/80 hover:text-[#00A896] transition-colors">care@thinkerplace.co</a>
              </CardContent>
            </Card>
            <Card className="rounded-2xl bg-[#FFFFFF] border border-[#E9ECEF] shadow-soft hover:shadow-md transition-all">
              <CardContent className="p-6 flex flex-col items-center text-center">
                <div className="h-12 w-12 rounded-xl bg-[#E0F7FA] text-[#00A896] grid place-items-center mb-4 border border-[#00A896]/20 shadow-xs">
                  <Phone className="h-6 w-6" />
                </div>
                <div className="font-black text-[#212529] mb-1">Phone</div>
                <a href="tel:+919561616309" className="text-sm font-semibold text-[#212529]/80 hover:text-[#00A896] transition-colors">+91 95616 16309</a>
              </CardContent>
            </Card>
            <Card className="rounded-2xl bg-[#FFFFFF] border border-[#E9ECEF] shadow-soft hover:shadow-md transition-all">
              <CardContent className="p-6 flex flex-col items-center text-center">
                <div className="h-12 w-12 rounded-xl bg-[#E0F7FA] text-[#00A896] grid place-items-center mb-4 border border-[#00A896]/20 shadow-xs">
                  <MapPin className="h-6 w-6" />
                </div>
                <div className="font-black text-[#212529] mb-1">Address</div>
                <div className="text-sm font-semibold text-[#212529]/80">F-17, East Court Phoenix Marketcity, Viman Nagar, Pune 411014</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#E9ECEF] bg-[#FFFFFF] py-8">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12 text-center text-sm font-medium text-[#212529]/70">
          © 2026 THINKER PLACE. All rights reserved. • STEM & Innovation Identity
        </div>
      </footer>
    </div>
  );
}
