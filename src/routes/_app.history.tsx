import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useSpeechSynthesis } from "@/hooks/use-speech-synthesis";
import { Volume2, Trash2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

export const Route = createFileRoute("/_app/history")({
  head: () => ({ meta: [{ title: "History — AccessVoice AI" }] }),
  component: History,
});

type Conv = {
  id: string; type: string; original_text: string;
  simplified_text: string | null; created_at: string;
};

function History() {
  const { user } = useAuth();
  const { speak } = useSpeechSynthesis();
  const [items, setItems] = useState<Conv[]>([]);
  const [q, setQ] = useState("");

  const load = async () => {
    if (!user) return;
    const { data } = await supabase.from("conversations")
      .select("*").order("created_at", { ascending: false });
    setItems(data ?? []);
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [user?.id]);

  const remove = async (id: string) => {
    await supabase.from("conversations").delete().eq("id", id);
    toast.success("Deleted");
    load();
  };

  const filtered = items.filter((i) =>
    !q.trim() ||
    i.original_text.toLowerCase().includes(q.toLowerCase()) ||
    (i.simplified_text ?? "").toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto flex flex-col gap-6">
      <div>
        <p className="text-sm text-muted-foreground">All your saved moments</p>
        <h1 className="font-display text-3xl md:text-4xl font-bold">Conversation history</h1>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="pl-10 rounded-xl h-11" />
      </div>

      <div className="flex flex-col gap-3">
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
            No conversations yet. Start by transcribing or simplifying something.
          </div>
        )}
        {filtered.map((c) => (
          <div key={c.id} className="rounded-2xl border border-border bg-gradient-card shadow-soft p-5">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide px-2 py-1 rounded-full bg-primary/10 text-primary">{c.type}</span>
                <span className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}</span>
              </div>
              <div className="flex gap-1">
                <Button size="icon" variant="ghost" onClick={() => speak(c.simplified_text ?? c.original_text)} className="rounded-lg">
                  <Volume2 className="size-4" />
                </Button>
                <Button size="icon" variant="ghost" onClick={() => remove(c.id)} className="rounded-lg text-destructive hover:text-destructive">
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
            <p className="text-base leading-relaxed">{c.original_text}</p>
            {c.simplified_text && (
              <div className="mt-3 pt-3 border-t border-border">
                <div className="text-xs text-primary font-semibold uppercase tracking-wide mb-1">AI Simplified</div>
                <p className="text-base leading-relaxed">{c.simplified_text}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
