import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Save, Globe } from "lucide-react";

export const Route = createFileRoute("/admin/career-page")({
  component: AdminCareerPage,
});

function AdminCareerPage() {
  const [loading, setLoading] = React.useState(false);

  const handleSave = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success("Career page settings saved successfully!");
    }, 800);
  };

  return (
    <main className="flex-1 p-4 md:p-8 space-y-6 w-full max-w-full overflow-y-auto">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
          <Globe className="h-6 w-6 text-primary" /> Career Page Configuration
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure layout options and content for your public job board.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-4xl">
        <Card className="rounded-2xl border-border shadow-soft">
          <CardHeader>
            <CardTitle>Branding & Content</CardTitle>
            <CardDescription>Update how your company appears to candidates.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Company Name</Label>
              <Input defaultValue="Thinkerplace" />
            </div>
            <div className="space-y-2">
              <Label>Headline</Label>
              <Input defaultValue="Join our team and build the future of education." />
            </div>
            <div className="space-y-2">
              <Label>Primary Color (Hex)</Label>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-md bg-[#6b46c1] border border-border"></div>
                <Input defaultValue="#6b46c1" className="flex-1" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border shadow-soft">
          <CardHeader>
            <CardTitle>Features & Visibility</CardTitle>
            <CardDescription>Toggle specific sections on your career page.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Show Departments Filter</Label>
                <div className="text-sm text-muted-foreground">Allow filtering by team.</div>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Show Employee Testimonials</Label>
                <div className="text-sm text-muted-foreground">
                  Display feedback from current team members.
                </div>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Enable One-Click Apply</Label>
                <div className="text-sm text-muted-foreground">
                  Let candidates apply using LinkedIn or Google.
                </div>
              </div>
              <Switch defaultChecked />
            </div>
          </CardContent>
          <CardFooter className="bg-muted/30 border-t border-border p-4 flex justify-end rounded-b-2xl">
            <Button onClick={handleSave} disabled={loading} className="gap-2 rounded-xl">
              {loading ? (
                <div className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Changes
            </Button>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
