import { useState } from "react";
import { Volume2, Square, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useSpeechSynthesis } from "@/hooks/use-speech-synthesis";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

export function TtsPanel({ value, onChange }: { value: string; onChange: (s: string) => void }) {
  const { supported, speak, stop, speaking } = useSpeechSynthesis();
  const { user } = useAuth();
  const [rate, setRate] = useState(1);

  const save = async () => {
    if (!user || !value.trim()) return;
    await supabase.from("conversations").insert({
      user_id: user.id, type: "tts", original_text: value.trim(),
    });
    toast.success("Saved");
  };

  return (
    <div className="rounded-2xl bg-gradient-card border border-border shadow-soft p-6 flex flex-col gap-4">
      <div>
        <h2 className="font-display text-xl font-semibold flex items-center gap-2">
          <Volume2 className="size-5 text-primary" /> Speak for Me
        </h2>
        <p className="text-sm text-muted-foreground">Type something and have it spoken aloud.</p>
      </div>

      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Type what you want to say…"
        className="min-h-[120px] text-lg rounded-xl resize-none"
      />

      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>Rate</span>
          <input
            type="range" min={0.5} max={1.5} step={0.1} value={rate}
            onChange={(e) => setRate(parseFloat(e.target.value))}
            className="accent-primary"
          />
          <span className="w-8 tabular-nums">{rate.toFixed(1)}x</span>
        </div>

        <div className="flex gap-2 ml-auto">
          {!speaking ? (
            <Button onClick={() => speak(value, { rate })} disabled={!supported || !value.trim()} size="lg" className="gap-2 rounded-xl">
              <Volume2 className="size-4" /> Speak
            </Button>
          ) : (
            <Button onClick={stop} variant="destructive" size="lg" className="gap-2 rounded-xl">
              <Square className="size-4" /> Stop
            </Button>
          )}
          <Button onClick={save} variant="outline" size="lg" className="gap-2 rounded-xl" disabled={!value.trim()}>
            <Save className="size-4" /> Save
          </Button>
        </div>
      </div>
    </div>
  );
}
