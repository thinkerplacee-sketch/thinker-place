import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard } from "@/components/candidate/ui";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { LifeBuoy, MessageCircle, BookOpen, FileText, ShieldCheck, Mail } from "lucide-react";

export const Route = createFileRoute("/candidate/help")({ component: Help });

const faqs = [
  {
    q: "How do I improve my ATS score?",
    a: "Tailor your resume with keywords from the job description. Keep to one page and highlight measurable outcomes.",
  },
  {
    q: "Can I withdraw an application?",
    a: "Yes, open the application and click 'Withdraw'. This action cannot be undone.",
  },
  {
    q: "How are interviews scheduled?",
    a: "The recruiter proposes times that fit your calendar. You'll get an email + in-app notification.",
  },
  {
    q: "How do I update my resume?",
    a: "Go to My Profile → Resume section → upload a new file (PDF/DOC, up to 5MB).",
  },
  {
    q: "Where do I accept an offer?",
    a: "Offers appear under 'Offer Letters' where you can review, download the PDF, and accept or reject.",
  },
];

const quick = [
  { icon: BookOpen, label: "Recruitment Guidelines", tone: "bg-primary/10 text-primary" },
  { icon: ShieldCheck, label: "Privacy Policy", tone: "bg-info/10 text-info" },
  { icon: FileText, label: "Terms & Conditions", tone: "bg-purple-accent/10 text-purple-accent" },
  { icon: LifeBuoy, label: "Raise a Ticket", tone: "bg-warning/15 text-warning" },
];

function Help() {
  return (
    <div className="space-y-6">
      <PageHeader title="Help & Support" subtitle="Find answers or reach out to HR." />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {quick.map((q) => (
          <Card
            key={q.label}
            className="rounded-2xl border-border shadow-soft hover:shadow-elevate transition cursor-pointer"
          >
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`h-10 w-10 rounded-xl grid place-items-center shrink-0 ${q.tone}`}>
                <q.icon className="h-5 w-5" />
              </div>
              <div className="text-sm font-semibold truncate">{q.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <SectionCard title="Frequently Asked Questions" className="lg:col-span-2">
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((f, i) => (
              <AccordionItem key={i} value={`i-${i}`} className="border-border">
                <AccordionTrigger className="text-sm font-semibold text-left">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </SectionCard>

        <SectionCard title="Contact HR">
          <div className="rounded-xl bg-primary/5 border border-primary/10 p-4 mb-3 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary grid place-items-center">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold">hr@acmetech.com</div>
              <div className="text-xs text-muted-foreground">Typical response &lt; 24h</div>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <Label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                Subject
              </Label>
              <Input placeholder="e.g. Issue with assessment" className="rounded-xl h-10" />
            </div>
            <div>
              <Label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                Message
              </Label>
              <Textarea rows={5} placeholder="Describe your issue..." className="rounded-xl" />
            </div>
            <Button className="rounded-xl w-full gap-2">
              <MessageCircle className="h-4 w-4" />
              Send Message
            </Button>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
