import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard } from "@/components/candidate/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, Smartphone, Monitor, Trash2, AlertTriangle, Loader2 } from "lucide-react";
import * as React from "react";
import { useAuth } from "@/hooks/useAuth";
import { candidateProfileService } from "@/services/candidateProfileService";
import { toast } from "sonner";

export const Route = createFileRoute("/candidate/settings")({ component: Settings });

function Settings() {
  const { user, changePassword, isChangingPassword } = useAuth();

  const [displayName, setDisplayName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [updatingProfile, setUpdatingProfile] = React.useState(false);

  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");

  React.useEffect(() => {
    if (user) {
      setDisplayName(user.name || "");
      setEmail(user.email || "");
    }
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setUpdatingProfile(true);
    try {
      await candidateProfileService.updateProfile(user.id, { name: displayName });
      toast.success("Profile details updated successfully!");
    } catch (e: any) {
      toast.error(e.message || "Failed to update profile settings.");
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }
    try {
      await changePassword(newPassword);
      toast.success("Password updated successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (e: any) {
      toast.error(e.message || "Failed to update password.");
    }
  };

  if (!user) {
    return (
      <div className="py-12 text-center space-y-4">
        <Loader2 className="animate-spin h-8 w-8 mx-auto text-primary" />
        <p className="text-xs text-muted-foreground">Loading settings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Manage your account preferences and security." />

      <div className="grid lg:grid-cols-3 gap-4">
        <nav className="lg:col-span-1 space-y-1">
          {["Profile", "Security", "Notifications", "Privacy", "Sessions", "Danger Zone"].map(
            (s, i) => (
              <a
                key={s}
                href={`#${s}`}
                className={`block rounded-xl px-4 py-2.5 text-sm font-medium ${i === 0 ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
              >
                {s}
              </a>
            ),
          )}
        </nav>

        <div className="lg:col-span-2 space-y-4">
          <SectionCard title="Profile Settings">
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                    Display Name
                  </Label>
                  <Input
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="rounded-xl h-10"
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                    Email
                  </Label>
                  <Input
                    value={email}
                    disabled
                    className="rounded-xl h-10 bg-muted cursor-not-allowed"
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                    Timezone
                  </Label>
                  <select className="w-full h-10 rounded-xl px-3 text-sm border border-input bg-transparent">
                    <option>Asia/Kolkata (IST)</option>
                  </select>
                </div>
                <div>
                  <Label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                    Language
                  </Label>
                  <select className="w-full h-10 rounded-xl px-3 text-sm border border-input bg-transparent">
                    <option>English</option>
                  </select>
                </div>
              </div>
              <Button type="submit" disabled={updatingProfile} className="rounded-xl mt-2">
                {updatingProfile && <Loader2 className="animate-spin h-4 w-4 mr-2" />}
                Save Profile Details
              </Button>
            </form>
          </SectionCard>

          <SectionCard title="Security · Password">
            <form onSubmit={handleUpdatePassword} className="space-y-3">
              <div>
                <Label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                  Current Password
                </Label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="rounded-xl h-10"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                    New Password
                  </Label>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="rounded-xl h-10"
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                    Confirm New Password
                  </Label>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="rounded-xl h-10"
                  />
                </div>
              </div>
              <Button type="submit" disabled={isChangingPassword} className="rounded-xl">
                {isChangingPassword && <Loader2 className="animate-spin h-4 w-4 mr-2" />}
                Update Password
              </Button>
            </form>
          </SectionCard>

          <SectionCard title="Two-Factor Authentication">
            <div className="rounded-xl border border-border p-4 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-success/10 text-success grid place-items-center">
                <Shield className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-sm">Authenticator App</div>
                <div className="text-xs text-muted-foreground">
                  Add an extra layer of security to your account.
                </div>
              </div>
              <Switch />
            </div>
          </SectionCard>

          <SectionCard title="Notifications">
            {[
              "Email me when a new job matches my profile",
              "Notify me about interview reminders",
              "Send me weekly application summary",
              "Product updates and tips",
            ].map((l, i) => (
              <div
                key={l}
                className="flex items-center justify-between py-3 border-b border-border last:border-b-0"
              >
                <div className="text-sm">{l}</div>
                <Switch defaultChecked={i < 2} />
              </div>
            ))}
          </SectionCard>

          <SectionCard title="Login Sessions">
            <ul className="space-y-2">
              {[
                {
                  device: "Web Browser",
                  loc: "IP: 127.0.0.1",
                  browser: "Active Session",
                  icon: Monitor,
                },
              ].map((s) => (
                <li
                  key={s.device}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border p-3"
                >
                  <div className="h-10 w-10 rounded-xl bg-muted grid place-items-center shrink-0">
                    <s.icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{s.device}</div>
                    <div className="text-xs text-muted-foreground truncate">
                      {s.loc} · {s.browser}
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="rounded-xl">
                    Revoke
                  </Button>
                </li>
              ))}
            </ul>
          </SectionCard>

          <Card className="rounded-2xl border-destructive/30 shadow-soft bg-destructive/5">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-xl bg-destructive/10 text-destructive grid place-items-center shrink-0">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-destructive">Danger Zone</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Deleting your account will remove all applications, documents and data
                    permanently.
                  </div>
                </div>
                <Button
                  variant="outline"
                  className="rounded-xl gap-2 text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
