import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { TranscriptionPanel } from "@/components/transcription-panel";
import { SimplifierPanel } from "@/components/simplifier-panel";
import { TtsPanel } from "@/components/tts-panel";
import { QuickPhrases } from "@/components/quick-phrases";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "@tanstack/react-router";
import { History as HistoryIcon } from "lucide-react";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — AccessVoice AI" }] }),
  component: Dashboard,
});

type Conv = { id: string; type: string; original_text: string; created_at: string };

function Dashboard() {
  const { user } = useAuth();
  const [simplifyText, setSimplifyText] = useState("");
  const [ttsText, setTtsText] = useState("");
  const [recent, setRecent] = useState<Conv[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase.from("conversations").select("id,type,original_text,created_at")
      .order("created_at", { ascending: false }).limit(5)
      .then(({ data }) => setRecent(data ?? []));
  }, [user?.id]);

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto flex flex-col gap-6">
      <div>
        <p className="text-sm text-muted-foreground">Welcome back</p>
        <h1 className="font-display text-3xl md:text-4xl font-bold">Your assistive workspace</h1>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <TranscriptionPanel onUseText={(t) => setSimplifyText(t)} />
          <SimplifierPanel value={simplifyText} onChange={setSimplifyText} onSpeak={(t) => setTtsText(t)} />
          <TtsPanel value={ttsText} onChange={setTtsText} />
        </div>

        <div className="flex flex-col gap-6">
          <QuickPhrases onUse={(t) => setTtsText(t)} />

          <div className="rounded-2xl bg-gradient-card border border-border shadow-soft p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-xl font-semibold flex items-center gap-2">
                <HistoryIcon className="size-5 text-primary" /> Recent
              </h2>
              <Link to="/history" className="text-sm text-primary hover:underline">View all</Link>
            </div>
            <div className="flex flex-col gap-2">
              {recent.length === 0 && <p className="text-sm text-muted-foreground">Nothing yet.</p>}
              {recent.map((c) => (
                <div key={c.id} className="rounded-xl border border-border p-3 bg-background">
                  <div className="text-xs text-muted-foreground capitalize">{c.type}</div>
                  <p className="text-sm line-clamp-2 mt-1">{c.original_text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
