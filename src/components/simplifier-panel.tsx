import { useState } from "react";
import { Sparkles, Loader2, Volume2, Save, ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useServerFn } from "@tanstack/react-start";
import { simplifyText } from "@/lib/ai.functions";
import { useSpeechSynthesis } from "@/hooks/use-speech-synthesis";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

export function SimplifierPanel({ value, onChange, onSpeak }: {
  value: string; onChange: (s: string) => void; onSpeak: (s: string) => void;
}) {
  const [mode, setMode] = useState<"simplify" | "expand" | "polite">("simplify");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const fn = useServerFn(simplifyText);
  const { speak } = useSpeechSynthesis();
  const { user } = useAuth();

  const run = async () => {
    if (!value.trim()) return;
    setLoading(true);
    setOutput("");
    try {
      const res = await fn({ data: { text: value, mode } });
      setOutput(res.result);
    } catch (e: any) {
      toast.error(e?.message ?? "Could not simplify");
    } finally { setLoading(false); }
  };

  const save = async () => {
    if (!user || !output) return;
    await supabase.from("conversations").insert({
      user_id: user.id, type: "simplified", original_text: value, simplified_text: output,
    });
    toast.success("Saved");
  };

  return (
    <div className="rounded-2xl bg-gradient-card border border-border shadow-soft p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold flex items-center gap-2">
            <Sparkles className="size-5 text-primary" /> AI Simplifier
          </h2>
          <p className="text-sm text-muted-foreground">Make complex text easy to understand.</p>
        </div>
        <Tabs value={mode} onValueChange={(v) => setMode(v as any)}>
          <TabsList className="rounded-xl">
            <TabsTrigger value="simplify" className="rounded-lg">Simplify</TabsTrigger>
            <TabsTrigger value="expand" className="rounded-lg">Expand</TabsTrigger>
            <TabsTrigger value="polite" className="rounded-lg">Polite</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste or type complex text here…"
        className="min-h-[120px] text-base rounded-xl resize-none"
      />

      <div className="flex flex-wrap gap-2">
        <Button onClick={run} disabled={loading || !value.trim()} size="lg" className="gap-2 rounded-xl">
          {loading ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
          {loading ? "Thinking…" : "Rewrite with AI"}
        </Button>
        <Button onClick={() => onChange("")} variant="outline" size="lg" className="rounded-xl">Clear</Button>
      </div>

      {output && (
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-primary uppercase tracking-wide">
            <ArrowDown className="size-3" /> AI Result
          </div>
          <p className="text-lg leading-relaxed text-balance">{output}</p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => speak(output)} variant="secondary" size="sm" className="gap-2 rounded-lg">
              <Volume2 className="size-4" /> Speak
            </Button>
            <Button onClick={() => onSpeak(output)} variant="outline" size="sm" className="rounded-lg">
              Send to speech box ↗
            </Button>
            <Button onClick={save} variant="outline" size="sm" className="gap-2 rounded-lg">
              <Save className="size-4" /> Save
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
