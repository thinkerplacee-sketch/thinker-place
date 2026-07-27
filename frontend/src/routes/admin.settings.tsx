import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { useSettings } from "@/hooks/useSettings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Settings, ShieldAlert, Sparkles, Mail, Key, Phone, Save, Building } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/settings")({
  component: AdminSettings,
});

function AdminSettings() {
  const { settings, isLoading, error, updateSettings } = useSettings<any>();

  // Form States
  const [companyName, setCompanyName] = React.useState("");
  const [openaiApiKey, setOpenaiApiKey] = React.useState("");
  const [openaiModel, setOpenaiModel] = React.useState("");
  const [whatsappApiKey, setWhatsappApiKey] = React.useState("");
  const [whatsappPhoneId, setWhatsappPhoneId] = React.useState("");
  const [smtpHost, setSmtpHost] = React.useState("");
  const [smtpPort, setSmtpPort] = React.useState("");
  const [smtpUser, setSmtpUser] = React.useState("");
  const [smtpPass, setSmtpPass] = React.useState("");

  // Sync state when settings loads
  React.useEffect(() => {
    if (settings) {
      setCompanyName(settings.company_name || "");
      setOpenaiApiKey(settings.openai_api_key || "");
      setOpenaiModel(settings.openai_model || "gpt-4o");
      setWhatsappApiKey(settings.whatsapp_api_key || "");
      setWhatsappPhoneId(settings.whatsapp_phone_id || "");
      setSmtpHost(settings.email_smtp_host || "");
      setSmtpPort(settings.email_smtp_port ? String(settings.email_smtp_port) : "");
      setSmtpUser(settings.email_smtp_user || "");
      setSmtpPass(settings.email_smtp_pass || "");
    }
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await updateSettings({
        company_name: companyName,
        openai_api_key: openaiApiKey || undefined,
        openai_model: openaiModel,
        whatsapp_api_key: whatsappApiKey || undefined,
        whatsapp_phone_id: whatsappPhoneId || undefined,
        email_smtp_host: smtpHost || undefined,
        email_smtp_port: smtpPort ? parseInt(smtpPort, 10) : undefined,
        email_smtp_user: smtpUser || undefined,
        email_smtp_pass: smtpPass || undefined,
      });
      toast.success("System configurations updated successfully!");
    } catch (err: any) {
      toast.error(err.message || "Failed to update configurations.");
    }
  };

  return (
    <main className="flex-1 p-4 md:p-8 space-y-6 w-full max-w-full overflow-y-auto overflow-x-hidden">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
          <Settings className="h-7 w-7 text-primary" /> Console Settings
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure API credentials, WhatsApp channels, and automated candidate SMTP delivery.
        </p>
      </div>

      {isLoading ? (
        <div className="p-8 text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto" />
          <p className="text-xs text-muted-foreground">Loading configurations...</p>
        </div>
      ) : error ? (
        <div className="p-8 text-center space-y-2 text-destructive">
          <ShieldAlert className="h-8 w-8 mx-auto" />
          <p className="text-sm font-semibold">Failed to fetch settings from database.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
          {/* General Company Settings */}
          <Card className="rounded-[2rem] border border-border shadow-soft bg-card overflow-hidden">
            <CardHeader className="border-b border-border bg-muted/10">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Building className="h-4 w-4 text-primary" /> Corporate Settings
              </CardTitle>
              <CardDescription className="text-xs">
                Company profile details shown in portal.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="companyName"
                  className="font-semibold text-xs text-muted-foreground uppercase"
                >
                  Company Name
                </Label>
                <Input
                  id="companyName"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="rounded-xl border-border bg-muted/20 focus-visible:bg-card"
                  placeholder="e.g. Thinker Place Private Limited"
                />
              </div>
            </CardContent>
          </Card>

          {/* AI Settings */}
          <Card className="rounded-[2rem] border border-border shadow-soft bg-card overflow-hidden">
            <CardHeader className="border-b border-border bg-muted/10">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" /> ThinkerAI Settings
              </CardTitle>
              <CardDescription className="text-xs">
                Configure keys used for scanning resumes and candidate matching.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="openaiKey"
                    className="font-semibold text-xs text-muted-foreground uppercase"
                  >
                    OpenAI API Key
                  </Label>
                  <Input
                    id="openaiKey"
                    type="password"
                    value={openaiApiKey}
                    onChange={(e) => setOpenaiApiKey(e.target.value)}
                    className="rounded-xl border-border bg-muted/20 focus-visible:bg-card"
                    placeholder="sk-proj-••••••••••••••••"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="openaiModel"
                    className="font-semibold text-xs text-muted-foreground uppercase"
                  >
                    Target Language Model
                  </Label>
                  <Input
                    id="openaiModel"
                    value={openaiModel}
                    onChange={(e) => setOpenaiModel(e.target.value)}
                    className="rounded-xl border-border bg-muted/20 focus-visible:bg-card"
                    placeholder="gpt-4o"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* SMTP Server Configuration */}
          <Card className="rounded-[2rem] border border-border shadow-soft bg-card overflow-hidden">
            <CardHeader className="border-b border-border bg-muted/10">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary" /> SMTP Outbound Server (Email Alerts)
              </CardTitle>
              <CardDescription className="text-xs">
                Connect your corporate mail server to trigger offer letters and screening notices.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="smtpHost"
                    className="font-semibold text-xs text-muted-foreground uppercase"
                  >
                    SMTP Hostname
                  </Label>
                  <Input
                    id="smtpHost"
                    value={smtpHost}
                    onChange={(e) => setSmtpHost(e.target.value)}
                    className="rounded-xl border-border bg-muted/20 focus-visible:bg-card"
                    placeholder="smtp.gmail.com"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="smtpPort"
                    className="font-semibold text-xs text-muted-foreground uppercase"
                  >
                    SMTP Port
                  </Label>
                  <Input
                    id="smtpPort"
                    type="number"
                    value={smtpPort}
                    onChange={(e) => setSmtpPort(e.target.value)}
                    className="rounded-xl border-border bg-muted/20 focus-visible:bg-card"
                    placeholder="587"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="smtpUser"
                    className="font-semibold text-xs text-muted-foreground uppercase"
                  >
                    SMTP Username
                  </Label>
                  <Input
                    id="smtpUser"
                    value={smtpUser}
                    onChange={(e) => setSmtpUser(e.target.value)}
                    className="rounded-xl border-border bg-muted/20 focus-visible:bg-card"
                    placeholder="alerts@yourdomain.com"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="smtpPass"
                    className="font-semibold text-xs text-muted-foreground uppercase"
                  >
                    SMTP Password
                  </Label>
                  <Input
                    id="smtpPass"
                    type="password"
                    value={smtpPass}
                    onChange={(e) => setSmtpPass(e.target.value)}
                    className="rounded-xl border-border bg-muted/20 focus-visible:bg-card"
                    placeholder="••••••••••••"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* WhatsApp Channel */}
          <Card className="rounded-[2rem] border border-border shadow-soft bg-card overflow-hidden">
            <CardHeader className="border-b border-border bg-muted/10">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Phone className="h-4 w-4 text-primary" /> WhatsApp Meta Cloud API
              </CardTitle>
              <CardDescription className="text-xs">
                Schedule real-time interview notifications directly to candidates' mobile numbers.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="waToken"
                    className="font-semibold text-xs text-muted-foreground uppercase"
                  >
                    Meta Access Token
                  </Label>
                  <Input
                    id="waToken"
                    type="password"
                    value={whatsappApiKey}
                    onChange={(e) => setWhatsappApiKey(e.target.value)}
                    className="rounded-xl border-border bg-muted/20 focus-visible:bg-card"
                    placeholder="EAAGz..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="waPhone"
                    className="font-semibold text-xs text-muted-foreground uppercase"
                  >
                    Phone Number ID
                  </Label>
                  <Input
                    id="waPhone"
                    value={whatsappPhoneId}
                    onChange={(e) => setWhatsappPhoneId(e.target.value)}
                    className="rounded-xl border-border bg-muted/20 focus-visible:bg-card"
                    placeholder="109273847291..."
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Button
            type="submit"
            className="rounded-xl gap-2 shadow-soft h-11 w-full sm:w-auto font-bold px-6"
          >
            <Save className="h-4 w-4" /> Save Configurations
          </Button>
        </form>
      )}
    </main>
  );
}
