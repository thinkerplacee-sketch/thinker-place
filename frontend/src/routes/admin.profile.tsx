import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { authService } from "@/services/authService";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { User, Mail, ShieldAlert, BadgeCheck, Save } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/profile")({
  component: AdminProfile,
});

function AdminProfile() {
  const [loading, setLoading] = React.useState(true);
  const [profile, setProfile] = React.useState<any>(null);
  const [name, setName] = React.useState("");

  React.useEffect(() => {
    authService.getCurrentSessionProfile().then((prof) => {
      if (prof) {
        setProfile(prof);
        setName(prof.name || "");
      }
      setLoading(false);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!profile) return;
    try {
      // Update admin specific local storage so UI reflects changes
      const adminUserRaw = localStorage.getItem("admin_user");
      if (adminUserRaw) {
        const adminUser = JSON.parse(adminUserRaw);
        adminUser.name = name;
        localStorage.setItem("admin_user", JSON.stringify(adminUser));
      }

      const adminSessionRaw = localStorage.getItem("thinker_place_admin_active_session");
      if (adminSessionRaw) {
        const adminSession = JSON.parse(adminSessionRaw);
        adminSession.name = name;
        localStorage.setItem("thinker_place_admin_active_session", JSON.stringify(adminSession));
      }

      // Also try live Supabase if connected
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.user) {
        await supabase.from("profiles").update({ name }).eq("id", session.user.id);
      }

      toast.success("Profile updated successfully!");

      // Update state locally
      setProfile((prev: any) => ({ ...prev, name }));
      // We force reload the window to update the layout (admin.tsx) which reads from localStorage on mount.
      setTimeout(() => window.location.reload(), 1000);
    } catch (err: any) {
      toast.error(err.message || "Failed to update profile.");
    }
  };

  return (
    <main className="flex-1 p-4 md:p-8 space-y-6 w-full max-w-full overflow-y-auto overflow-x-hidden">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
          <User className="h-7 w-7 text-primary" /> Profile Settings
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your personal details, role definitions, and system credentials.
        </p>
      </div>

      {loading ? (
        <div className="p-8 text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto" />
          <p className="text-xs text-muted-foreground">Loading profile details...</p>
        </div>
      ) : !profile ? (
        <div className="p-8 text-center space-y-2 text-destructive bg-card rounded-[2rem] border border-border max-w-xl">
          <ShieldAlert className="h-8 w-8 mx-auto" />
          <p className="text-sm font-semibold">Failed to fetch profile information.</p>
          <p className="text-xs text-muted-foreground">Please log out and log in again.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-[280px_1fr] gap-6 items-start max-w-4xl">
          {/* Avatar side card */}
          <Card className="rounded-[2rem] border border-border shadow-soft bg-card overflow-hidden text-center p-6">
            <Avatar className="h-24 w-24 mx-auto mb-4 border border-border shadow-soft">
              <AvatarImage src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${name}`} />
              <AvatarFallback>{name ? name.substring(0, 2).toUpperCase() : "HR"}</AvatarFallback>
            </Avatar>
            <div className="font-bold text-base">{name || "Administrator"}</div>
            <div className="text-xs text-muted-foreground mt-1 font-medium flex items-center justify-center gap-1">
              <BadgeCheck className="h-4 w-4 text-primary" /> HR Recruiter Role
            </div>
            <div className="text-[10px] text-muted-foreground mt-2 border-t border-border pt-2 font-mono">
              ID: {profile.id.substring(0, 12)}...
            </div>
          </Card>

          {/* Form Card */}
          <Card className="rounded-[2rem] border border-border shadow-soft bg-card overflow-hidden">
            <CardHeader className="border-b border-border bg-muted/10">
              <CardTitle className="text-sm font-bold">Personal Information</CardTitle>
              <CardDescription className="text-xs">
                Update your primary display details used across templates.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="name"
                    className="font-semibold text-xs text-muted-foreground uppercase"
                  >
                    Display Name
                  </Label>
                  <Input
                    id="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="rounded-xl border-border bg-muted/20 focus-visible:bg-card"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="email"
                    className="font-semibold text-xs text-muted-foreground uppercase"
                  >
                    Email Address (Read-Only)
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      readOnly
                      disabled
                      value={profile.email}
                      className="pl-10 rounded-xl border-border bg-muted/50 text-muted-foreground cursor-not-allowed"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="rounded-xl gap-2 shadow-soft h-11 w-full sm:w-auto font-bold px-6"
                >
                  <Save className="h-4 w-4" /> Save Profile Details
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </main>
  );
}
