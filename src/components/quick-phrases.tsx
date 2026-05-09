import { useEffect, useState } from "react";
import { Plus, Volume2, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useSpeechSynthesis } from "@/hooks/use-speech-synthesis";
import { toast } from "sonner";

type Phrase = { id: string; label: string; text: string };

export function QuickPhrases({ onUse }: { onUse: (text: string) => void }) {
  const { user } = useAuth();
  const { speak } = useSpeechSynthesis();
  const [phrases, setPhrases] = useState<Phrase[]>([]);
  const [adding, setAdding] = useState(false);
  const [label, setLabel] = useState("");
  const [text, setText] = useState("");

  const load = async () => {
    if (!user) return;
    const { data } = await supabase.from("quick_phrases")
      .select("id,label,text").order("sort_order", { ascending: true });
    setPhrases(data ?? []);
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [user?.id]);

  const add = async () => {
    if (!user || !label.trim() || !text.trim()) return;
    const { error } = await supabase.from("quick_phrases").insert({
      user_id: user.id, label: label.trim(), text: text.trim(), sort_order: phrases.length,
    });
    if (error) return toast.error("Could not add");
    setLabel(""); setText(""); setAdding(false);
    load();
  };

  const remove = async (id: string) => {
    await supabase.from("quick_phrases").delete().eq("id", id);
    load();
  };

  return (
    <div className="rounded-2xl bg-gradient-card border border-border shadow-soft p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold">Quick Phrases</h2>
          <p className="text-sm text-muted-foreground">One tap to speak.</p>
        </div>
        <Button onClick={() => setAdding((a) => !a)} variant={adding ? "ghost" : "secondary"} size="sm" className="gap-2 rounded-xl">
          {adding ? <X className="size-4" /> : <Plus className="size-4" />}
          {adding ? "Cancel" : "New"}
        </Button>
      </div>

      {adding && (
        <div className="flex flex-col gap-2 rounded-xl border border-border p-3 bg-background">
          <Input placeholder="Short label (e.g. 'Help')" value={label} onChange={(e) => setLabel(e.target.value)} className="rounded-lg" />
          <Input placeholder="Phrase text" value={text} onChange={(e) => setText(e.target.value)} className="rounded-lg" />
          <Button onClick={add} className="rounded-lg self-end">Add</Button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        {phrases.map((p) => (
          <div key={p.id} className="group relative rounded-xl border border-border bg-background p-3 hover:border-primary/50 transition-all">
            <button
              onClick={() => { speak(p.text); onUse(p.text); }}
              className="text-left w-full"
            >
              <div className="font-semibold text-sm">{p.label}</div>
              <div className="text-xs text-muted-foreground line-clamp-2">{p.text}</div>
            </button>
            <div className="absolute top-1 right-1 flex opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => speak(p.text)} className="p-1.5 rounded-md hover:bg-accent" aria-label="Speak">
                <Volume2 className="size-3" />
              </button>
              <button onClick={() => remove(p.id)} className="p-1.5 rounded-md hover:bg-destructive/10 text-destructive" aria-label="Delete">
                <Trash2 className="size-3" />
              </button>
            </div>
          </div>
        ))}
        {phrases.length === 0 && !adding && (
          <div className="col-span-2 text-sm text-muted-foreground text-center py-6">No phrases yet.</div>
        )}
      </div>
    </div>
  );
}
