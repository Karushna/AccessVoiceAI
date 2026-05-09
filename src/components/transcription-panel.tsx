import { Mic, MicOff, RotateCcw, Save, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { useSpeechSynthesis } from "@/hooks/use-speech-synthesis";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

export function TranscriptionPanel({ onUseText }: { onUseText: (t: string) => void }) {
  const { supported, listening, transcript, interim, start, stop, reset, setTranscript } = useSpeechRecognition();
  const { speak, supported: ttsSupported } = useSpeechSynthesis();
  const { user } = useAuth();

  const save = async () => {
    if (!user || !transcript.trim()) return;
    const { error } = await supabase.from("conversations").insert({
      user_id: user.id, type: "transcription", original_text: transcript.trim(),
    });
    if (error) toast.error("Could not save"); else toast.success("Saved to history");
  };

  return (
    <div className="rounded-2xl bg-gradient-card border border-border shadow-soft p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold">Live Transcription</h2>
          <p className="text-sm text-muted-foreground">Speak naturally — we listen.</p>
        </div>
        <div className="flex items-center gap-2">
          {listening && (
            <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-destructive/10 text-destructive text-xs font-medium">
              <span className="size-2 rounded-full bg-destructive animate-pulse-soft" /> Listening
            </div>
          )}
        </div>
      </div>

      {!supported ? (
        <div className="text-sm text-muted-foreground p-4 rounded-xl bg-muted">
          Your browser does not support speech recognition. Try Chrome or Edge.
        </div>
      ) : (
        <>
          <div className="min-h-[180px] rounded-xl bg-background border border-border p-4 text-lg leading-relaxed">
            {transcript || interim ? (
              <>
                <span>{transcript}</span>
                <span className="text-muted-foreground italic"> {interim}</span>
              </>
            ) : (
              <span className="text-muted-foreground">Press the microphone and start speaking…</span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {!listening ? (
              <Button onClick={start} size="lg" className="gap-2 rounded-xl">
                <Mic className="size-4" /> Start
              </Button>
            ) : (
              <Button onClick={stop} variant="destructive" size="lg" className="gap-2 rounded-xl">
                <MicOff className="size-4" /> Stop
              </Button>
            )}
            <Button onClick={reset} variant="outline" size="lg" className="gap-2 rounded-xl">
              <RotateCcw className="size-4" /> Clear
            </Button>
            {ttsSupported && (
              <Button onClick={() => speak(transcript)} variant="outline" size="lg" className="gap-2 rounded-xl" disabled={!transcript}>
                <Volume2 className="size-4" /> Read back
              </Button>
            )}
            <Button onClick={() => onUseText(transcript)} variant="secondary" size="lg" className="gap-2 rounded-xl ml-auto" disabled={!transcript}>
              Use ↗
            </Button>
            <Button onClick={save} variant="outline" size="lg" className="gap-2 rounded-xl" disabled={!transcript}>
              <Save className="size-4" /> Save
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
