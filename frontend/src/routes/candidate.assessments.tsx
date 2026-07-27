import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useApplications } from "@/hooks/useApplications";
import { PageHeader, SectionCard } from "@/components/candidate/ui";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { assessmentAIService } from "@/services/assessmentAIService";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Clock,
  ClipboardCheck,
  Timer,
  Trophy,
  PlayCircle,
  ShieldAlert,
  Loader2,
} from "lucide-react";

import { toast } from "sonner";

export const Route = createFileRoute("/candidate/assessments")({ component: Assessments });

function Assessments() {
  const queryClient = useQueryClient();
  const { applications, isLoading: appsLoading } = useApplications();

  // 1. Fetch assessments linked to applied jobs
  const { data: assessments = [], isLoading: testsLoading } = useQuery({
    queryKey: ["candidateAssessments", applications],
    queryFn: async () => {
      if (applications.length === 0) return [];
      const jobIds = applications.map((app) => app.job_id);

      const { data, error } = await supabase
        .from("assessments")
        .select("*, questions:assessment_questions(*)")
        .in("job_id", jobIds);
      if (error) throw error;
      return data || [];
    },
    enabled: applications.length > 0,
  });

  // 2. Fetch candidate test submissions
  const { data: submissions = [], isLoading: subsLoading } = useQuery({
    queryKey: ["candidateSubmissions", applications],
    queryFn: async () => {
      if (applications.length === 0) return [];
      const appIds = applications.map((app) => app.id);

      const { data, error } = await supabase
        .from("assessment_submissions")
        .select(
          `
          *,
          assessments:assessment_id(
            *,
            questions:assessment_questions(*)
          )
        `,
        )
        .in("application_id", appIds);
      if (error) throw error;
      return data || [];
    },
    enabled: applications.length > 0,
  });

  const [activeTest, setActiveTest] = React.useState<any>(null);
  const [activeSubId, setActiveSubId] = React.useState<string | null>(null);
  const [testModalOpen, setTestModalOpen] = React.useState(false);
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = React.useState(30 * 60); // 30 minutes in seconds
  const [isSubmittingTest, setIsSubmittingTest] = React.useState(false);

  React.useEffect(() => {
    let timer: any;
    if (testModalOpen && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (timeLeft === 0 && testModalOpen && !isSubmittingTest) {
      handleSubmitTest(); // auto submit when time is up
    }
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [testModalOpen, timeLeft, isSubmittingTest]);

  const handleStartTest = (test: any, subId: string) => {
    setActiveTest(test);
    setActiveSubId(subId);
    setAnswers({});
    setTimeLeft((test.duration_minutes || test.duration || 30) * 60);
    setTestModalOpen(true);
  };

  const handleSelectAnswer = (q: any, qIndex: number, val: string) => {
    setAnswers((prev) => {
      const next = { ...prev };
      if (q.id) next[q.id] = val;
      if (q.question) next[q.question] = val;
      if (q.question_text) next[q.question_text] = val;
      next[`q_${qIndex}`] = val;
      return next;
    });
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const handleSubmitTest = async () => {
    if (!activeTest || !activeSubId || isSubmittingTest) return;
    setIsSubmittingTest(true);

    try {
      // 1. Save answers to the existing submission
      const { error } = await supabase
        .from("assessment_submissions")
        .update({
          answers,
          status: "submitted",
        })
        .eq("id", activeSubId);
      if (error) throw error;

      toast.success("Assessment submitted successfully! Evaluating answers...");
      setTestModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ["candidateSubmissions"] });
      queryClient.invalidateQueries({ queryKey: ["applications"] });

      // 2. Trigger AI evaluation in background without blocking modal close
      assessmentAIService
        .evaluateSubmission(activeSubId)
        .then(() => {
          queryClient.invalidateQueries({ queryKey: ["candidateSubmissions"] });
          queryClient.invalidateQueries({ queryKey: ["applications"] });
          toast.success("AI Evaluation completed! Check your score below.");
        })
        .catch((err) => {
          console.warn("Background AI Evaluation notice:", err);
          toast.error("Evaluation failed: " + (err.message || JSON.stringify(err)));
          queryClient.invalidateQueries({ queryKey: ["candidateSubmissions"] });
        });
    } catch (err: any) {
      console.error("Submit test error:", err);
      toast.error(err.message || "Failed to submit assessment answers.");
    } finally {
      setIsSubmittingTest(false);
    }
  };

  const pendingSubmissions = submissions.filter(
    (sub: any) => sub.status === "started" || sub.status === "pending_assignment",
  );
  const completedSubmissions = submissions.filter(
    (sub: any) => sub.status === "evaluated" || sub.status === "submitted",
  );

  const isLoadingTotal = appsLoading || testsLoading || subsLoading;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assessment Center"
        subtitle="Complete assessments to move forward in your applications."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            icon: ClipboardCheck,
            label: "Assigned Tests",
            value: String(pendingSubmissions.length),
            tone: "bg-primary/10 text-primary",
          },
          {
            icon: Trophy,
            label: "Completed Tests",
            value: String(completedSubmissions.length),
            tone: "bg-success/10 text-success",
          },
          {
            icon: Timer,
            label: "Passing Bench",
            value: "70%",
            tone: "bg-purple-accent/10 text-purple-accent",
          },
        ].map((s) => (
          <Card key={s.label} className="rounded-2xl border-border shadow-soft">
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`h-11 w-11 rounded-xl grid place-items-center ${s.tone}`}>
                <s.icon className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
                <div className="text-2xl font-bold">{s.value}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {isLoadingTotal ? (
        <div className="py-12 text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto" />
          <p className="text-xs text-muted-foreground">Loading assessment sessions...</p>
        </div>
      ) : (
        <>
          <SectionCard title="Assigned Assessments">
            {pendingSubmissions.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground space-y-2">
                <ClipboardCheck className="h-8 w-8 mx-auto text-muted-foreground" />
                <p className="text-sm font-semibold">No pending tests</p>
                <p className="text-xs">
                  Assessments will appear here once you apply for jobs with active test parameters.
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {pendingSubmissions.map((sub: any) => {
                  const a = assessments.find((t) => t.id === sub.assessment_id) || sub.assessments;
                  if (!a) return null;
                  return (
                    <Card
                      key={sub.id}
                      className="rounded-2xl border-border shadow-soft hover:shadow-elevate transition"
                    >
                      <CardContent className="p-5">
                        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 items-start">
                          <div className="min-w-0">
                            <div className="font-semibold">{a.title}</div>
                            <div className="text-xs text-muted-foreground">
                              Required Bench: {a.passing_score}%
                            </div>
                          </div>
                          <Badge className="bg-warning/15 text-warning border-transparent font-bold text-[10px]">
                            Pending
                          </Badge>
                        </div>
                        <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                          <div className="rounded-lg bg-muted/50 p-2.5">
                            <div className="text-muted-foreground">Duration</div>
                            <div className="font-bold">
                              {a.duration_minutes || a.duration || 30} min
                            </div>
                          </div>
                          <div className="rounded-lg bg-muted/50 p-2.5">
                            <div className="text-muted-foreground">Questions</div>
                            <div className="font-bold">{a.questions?.length || 5} Questions</div>
                          </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-border flex justify-end items-center">
                          <Button
                            onClick={() => handleStartTest(a, sub.id)}
                            className="rounded-xl gap-2"
                          >
                            <PlayCircle className="h-4 w-4" /> Start Test
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </SectionCard>

          <SectionCard title="History & Results">
            {completedSubmissions.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground">
                <p className="text-xs">No completed test sessions found.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {completedSubmissions.map((sub: any) => (
                  <div
                    key={sub.id}
                    className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-xl border border-border p-4 hover:bg-muted/40 transition"
                  >
                    <div className="h-11 w-11 rounded-xl bg-success/10 text-success grid place-items-center shrink-0">
                      <Trophy className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{sub.assessments?.title}</div>
                      <div className="text-xs text-muted-foreground mt-1">💬 {sub.feedback}</div>
                    </div>
                    <div className="text-right shrink-0">
                      {sub.status === "submitted" ? (
                        <>
                          <div className="text-sm font-bold text-muted-foreground mb-1">
                            <Loader2 className="h-4 w-4 animate-spin inline-block mr-1" />
                            Evaluating...
                          </div>
                          <div className="text-[10px] text-muted-foreground">Please wait</div>
                        </>
                      ) : (
                        <>
                          <div
                            className={`text-2xl font-black ${sub.passed ? "text-success" : "text-destructive"}`}
                          >
                            {sub.score ?? 0}%
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            Result: {sub.passed ? "PASSED" : "FAILED"}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </>
      )}

      {/* Online Assessment Dialog Screen */}
      <Dialog open={testModalOpen} onOpenChange={setTestModalOpen}>
        <DialogContent className="sm:max-w-[540px] rounded-[2rem] border-border shadow-elevate max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-primary" /> Active Test: {activeTest?.title}
            </DialogTitle>
          </DialogHeader>

          {activeTest && (
            <div className="space-y-5 pt-2">
              <div className="flex items-center justify-between p-3 bg-muted/40 border border-border rounded-xl">
                <div className="text-xs text-muted-foreground leading-relaxed">
                  Please complete all questions. Test auto-submits when timer ends.
                </div>
                <div
                  className={`font-bold font-mono text-lg flex items-center gap-2 ${timeLeft < 300 ? "text-destructive animate-pulse" : "text-primary"}`}
                >
                  <Timer className="h-5 w-5" />
                  {formatTime(timeLeft)}
                </div>
              </div>

              {/* Questions Render */}
              <div className="space-y-6">
                {(activeTest.questions || []).map((q: any, qIndex: number) => {
                  const qKey = q.id || q.question || q.question_text || `q_${qIndex}`;
                  return (
                    <div key={qIndex} className="space-y-3">
                      <Label className="font-bold text-sm text-foreground leading-snug">
                        {qIndex + 1}. {q.question || q.question_text || q.text}
                      </Label>

                      {q.type === "mcq" ? (
                        <RadioGroup
                          value={answers[qKey] || answers[q.id] || answers[q.question] || ""}
                          onValueChange={(val) => handleSelectAnswer(q, qIndex, val)}
                          className="space-y-1.5 pl-2 mt-2"
                        >
                          {(q.options || []).map((opt: string) => (
                            <div key={opt} className="flex items-center gap-2">
                              <RadioGroupItem value={opt} id={`q${qIndex}_${opt}`} />
                              <label
                                htmlFor={`q${qIndex}_${opt}`}
                                className="text-sm cursor-pointer"
                              >
                                {opt}
                              </label>
                            </div>
                          ))}
                        </RadioGroup>
                      ) : (
                        <Textarea
                          className="min-h-[120px] rounded-xl font-mono text-sm shadow-inner"
                          placeholder="Type your answer here..."
                          value={answers[qKey] || answers[q.id] || answers[q.question] || ""}
                          onChange={(e) => handleSelectAnswer(q, qIndex, e.target.value)}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <DialogFooter className="pt-4 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setTestModalOpen(false)}
                  className="rounded-xl flex-1"
                  disabled={isSubmittingTest}
                >
                  Exit Test
                </Button>
                <Button
                  onClick={handleSubmitTest}
                  disabled={isSubmittingTest}
                  className="rounded-xl flex-1 shadow-soft"
                >
                  {isSubmittingTest ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" /> Submitting...
                    </>
                  ) : (
                    "Submit Answers"
                  )}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
