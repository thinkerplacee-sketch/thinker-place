import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { useCalendar } from "@/hooks/useCalendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar as CalendarUI } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar, ShieldAlert, Plus, Clock, MapPin, Sparkles, HelpCircle } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/calendar")({
  component: AdminCalendar,
});

function AdminCalendar() {
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(new Date());
  const { events, isLoading, error, createEvent } = useCalendar();

  const [createOpen, setCreateOpen] = React.useState(false);

  // Form States - Create
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [eventType, setEventType] = React.useState<any>("interview");
  const [startTime, setStartTime] = React.useState("");
  const [endTime, setEndTime] = React.useState("");

  const handleOpenCreate = () => {
    setTitle("");
    setDescription("");
    setEventType("interview");
    setStartTime("");
    setEndTime("");
    setCreateOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startTime || !endTime) {
      toast.error("Please fill in event timings.");
      return;
    }

    try {
      await createEvent({
        title,
        description,
        event_type: eventType,
        start_at: new Date(startTime).toISOString(),
        end_at: new Date(endTime).toISOString(),
      });
      toast.success("Calendar event scheduled successfully!");
      setCreateOpen(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to schedule event.");
    }
  };

  // Filter events by selected date
  const filteredEvents = events.filter((ev) => {
    if (!selectedDate) return true;
    const evDate = new Date(ev.start_at);
    return (
      evDate.getFullYear() === selectedDate.getFullYear() &&
      evDate.getMonth() === selectedDate.getMonth() &&
      evDate.getDate() === selectedDate.getDate()
    );
  });

  return (
    <main className="flex-1 p-4 md:p-8 space-y-6 w-full max-w-full overflow-y-auto overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
            <Calendar className="h-7 w-7 text-primary" /> Corporate Calendar
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Coordinate interviewer panels, test sessions, and internal HR deadlines.
          </p>
        </div>
        <Button onClick={handleOpenCreate} className="rounded-xl gap-2 shadow-soft shrink-0">
          <Plus className="h-4 w-4" /> Add Event
        </Button>
      </div>

      <div className="grid md:grid-cols-[360px_1fr] gap-6 items-start">
        {/* Left Side: Calendar Component */}
        <div className="rounded-[2rem] border border-border shadow-soft bg-card p-4">
          <CalendarUI
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            className="w-full justify-center"
          />
        </div>

        {/* Right Side: Event Agenda */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-base">
              Agenda for{" "}
              {selectedDate?.toLocaleDateString(undefined, {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </h3>
            <Badge className="bg-primary/10 text-primary border-transparent rounded-full font-bold">
              {filteredEvents.length} Events
            </Badge>
          </div>

          <div className="space-y-3">
            {isLoading ? (
              <div className="p-8 text-center space-y-4">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto" />
                <p className="text-xs text-muted-foreground">Loading calendar...</p>
              </div>
            ) : error ? (
              <div className="p-6 text-center text-destructive bg-destructive/5 rounded-2xl border border-destructive/10">
                <ShieldAlert className="h-6 w-6 mx-auto mb-1" />
                <p className="text-xs font-semibold">Failed to load calendar events.</p>
              </div>
            ) : filteredEvents.length === 0 ? (
              <div className="p-12 text-center bg-card border border-border rounded-[2rem] space-y-3">
                <div className="h-10 w-10 bg-muted rounded-xl mx-auto grid place-items-center text-muted-foreground">
                  <Clock className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-semibold text-xs text-foreground">No events scheduled</h4>
                  <p className="text-[11px] text-muted-foreground">
                    Create a booking slot or select another date.
                  </p>
                </div>
              </div>
            ) : (
              filteredEvents.map((ev) => (
                <div
                  key={ev.id || Math.random()}
                  className="p-4 bg-card border border-border rounded-[1.5rem] shadow-soft flex items-start gap-4"
                >
                  <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary grid place-items-center shrink-0">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-foreground truncate">{ev.title}</span>
                      <Badge
                        className={`rounded-full px-2 py-0.5 border-transparent font-bold text-[9px] uppercase ${
                          ev.event_type === "interview"
                            ? "bg-success/15 text-success"
                            : ev.event_type === "assessment"
                              ? "bg-info/15 text-info"
                              : "bg-warning/15 text-warning"
                        }`}
                      >
                        {ev.event_type}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                      {ev.description}
                    </p>
                    <div className="text-[10px] text-muted-foreground font-semibold flex items-center gap-2 pt-1">
                      <span>
                        Start:{" "}
                        {new Date(ev.start_at).toLocaleTimeString(undefined, {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      <span>•</span>
                      <span>
                        End:{" "}
                        {new Date(ev.end_at).toLocaleTimeString(undefined, {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Create Event Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[480px] rounded-[2rem] border-border shadow-elevate">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" /> Create Calendar Event
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label
                htmlFor="title"
                className="font-semibold text-xs text-muted-foreground uppercase"
              >
                Event Title
              </Label>
              <Input
                id="title"
                required
                placeholder="e.g. Technical Interview Panel - Priya Sharma"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-xl border-border bg-muted/20"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="type"
                className="font-semibold text-xs text-muted-foreground uppercase"
              >
                Event Category
              </Label>
              <Select value={eventType} onValueChange={(val: any) => setEventType(val)}>
                <SelectTrigger id="type" className="rounded-xl border-border bg-muted/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="interview">Interview Slot</SelectItem>
                  <SelectItem value="assessment">Assessment Window</SelectItem>
                  <SelectItem value="deadline">Application Deadline</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="start"
                  className="font-semibold text-xs text-muted-foreground uppercase"
                >
                  Start Date & Time
                </Label>
                <Input
                  id="start"
                  type="datetime-local"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="rounded-xl border-border bg-muted/20"
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="end"
                  className="font-semibold text-xs text-muted-foreground uppercase"
                >
                  End Date & Time
                </Label>
                <Input
                  id="end"
                  type="datetime-local"
                  required
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="rounded-xl border-border bg-muted/20"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="desc"
                className="font-semibold text-xs text-muted-foreground uppercase"
              >
                Description / Details
              </Label>
              <Textarea
                id="desc"
                placeholder="Details of calendar block or interviewers..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="rounded-xl border-border bg-muted/20 h-20"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
                className="rounded-xl flex-1"
              >
                Cancel
              </Button>
              <Button type="submit" className="rounded-xl flex-1 shadow-soft">
                Schedule Event
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
