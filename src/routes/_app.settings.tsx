import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/hooks/use-theme";
import { useSpeechSynthesis } from "@/hooks/use-speech-synthesis";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Moon, Sun, LogOut } from "lucide-react";

export const Route = createFileRoute("/_app/settings")({
  head: () => ({ meta: [{ title: "Settings — AccessVoice AI" }] }),
  component: Settings,
});

function Settings() {
  const { user } = useAuth();
  const { theme, toggle } = useTheme();
  const { voices, speak } = useSpeechSynthesis();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState("");
  const [preferredVoice, setPreferredVoice] = useState<string>("");
  const [rate, setRate] = useState(1);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle().then(({ data }) => {
      if (data) {
        setDisplayName(data.display_name ?? "");
        setPreferredVoice(data.preferred_voice ?? "");
        setRate(Number(data.speech_rate ?? 1));
      }
    });
  }, [user?.id]);

  const save = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from("profiles").update({
      display_name: displayName, preferred_voice: preferredVoice || null, speech_rate: rate,
    }).eq("id", user.id);
    setSaving(false);
    if (error) toast.error(error.message); else toast.success("Saved");
  };

  const signOut = async () => { await supabase.auth.signOut(); navigate({ to: "/" }); };

  return (
    <div className="p-6 md:p-10 max-w-2xl mx-auto flex flex-col gap-8">
      <div>
        <p className="text-sm text-muted-foreground">Your preferences</p>
        <h1 className="font-display text-3xl md:text-4xl font-bold">Settings</h1>
      </div>

      <section className="rounded-2xl bg-gradient-card border border-border shadow-soft p-6 flex flex-col gap-4">
        <h2 className="font-display text-xl font-semibold">Profile</h2>
        <div className="flex flex-col gap-2">
          <Label>Email</Label>
          <Input value={user?.email ?? ""} disabled className="rounded-xl h-11" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="dn">Display name</Label>
          <Input id="dn" value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="rounded-xl h-11" />
        </div>
      </section>

      <section className="rounded-2xl bg-gradient-card border border-border shadow-soft p-6 flex flex-col gap-4">
        <h2 className="font-display text-xl font-semibold">Voice</h2>
        <div className="flex flex-col gap-2">
          <Label>Preferred voice</Label>
          <Select value={preferredVoice} onValueChange={setPreferredVoice}>
            <SelectTrigger className="rounded-xl h-11"><SelectValue placeholder="System default" /></SelectTrigger>
            <SelectContent>
              {voices.map((v) => <SelectItem key={v.name} value={v.name}>{v.name} — {v.lang}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label>Speech rate: {rate.toFixed(1)}x</Label>
          <input type="range" min={0.5} max={1.5} step={0.1} value={rate}
            onChange={(e) => setRate(parseFloat(e.target.value))} className="accent-primary" />
        </div>
        <Button variant="outline" className="self-start rounded-xl" onClick={() => speak("This is how I will sound.", { voice: preferredVoice, rate })}>
          Test voice
        </Button>
      </section>

      <section className="rounded-2xl bg-gradient-card border border-border shadow-soft p-6 flex flex-col gap-4">
        <h2 className="font-display text-xl font-semibold">Appearance</h2>
        <Button variant="outline" onClick={toggle} className="self-start rounded-xl gap-2">
          {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          Switch to {theme === "dark" ? "light" : "dark"} mode
        </Button>
      </section>

      <div className="flex justify-between gap-3">
        <Button variant="ghost" onClick={signOut} className="gap-2 rounded-xl text-destructive hover:text-destructive">
          <LogOut className="size-4" /> Sign out
        </Button>
        <Button onClick={save} disabled={saving} size="lg" className="rounded-xl">
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </div>
  );
}
