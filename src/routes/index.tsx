import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Mic, Sparkles, Volume2, MessageSquare, Shield, Zap, AudioLines, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AccessVoice — Real-time transcription & natural text-to-speech" },
      {
        name: "description",
        content:
          "Live speech-to-text, AI-powered simplification, and natural text-to-speech — accessibility tools for people with hearing, speech, or communication challenges.",
      },
      { property: "og:title", content: "AccessVoice — Real-time transcription & natural text-to-speech" },
      { property: "og:description", content: "Instant, private transcriptions and AI-powered message simplification with natural TTS." },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">
      {/* Header */}
      <header className="container mx-auto max-w-6xl px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="size-9 rounded-xl bg-gradient-hero grid place-items-center shadow-glow">
            <AudioLines className="size-5 text-primary-foreground" />
          </div>
          <span className="font-display text-lg font-bold">AccessVoice AI</span>
        </div>
        <nav className="flex items-center gap-2">
          <Link to="/auth"><Button variant="ghost" className="rounded-xl">Sign in</Button></Link>
          <Link to="/auth"><Button className="rounded-xl">Get started</Button></Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative">
        <div className="absolute inset-0 bg-gradient-soft pointer-events-none" />
        <div className="container mx-auto max-w-6xl px-6 pt-16 pb-24 relative">
          <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-muted-foreground shadow-soft">
              <Sparkles className="size-3 text-primary" /> Built with accessibility at its core
            </div>
            <h1 className="font-display text-5xl md:text-7xl font-bold leading-[1.05] tracking-tight text-balance">
              Communication, made <span className="bg-gradient-hero bg-clip-text text-transparent">accessible</span> for everyone.
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl text-balance">
              AccessVoice AI helps people with hearing, speech, and communication challenges with real-time transcription, AI-powered simplification, and a voice that feels like your own.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
              <Link to="/auth">
                <Button size="lg" className="rounded-xl gap-2 text-base h-12 px-6 shadow-elevated">
                  Start free <ArrowRight className="size-4" />
                </Button>
              </Link>
              <a href="#features">
                <Button variant="outline" size="lg" className="rounded-xl text-base h-12 px-6">See features</Button>
              </a>
            </div>
          </div>

          {/* Floating preview card */}
          <div className="mt-20 max-w-4xl mx-auto animate-float">
            <div className="rounded-3xl border border-border bg-gradient-card shadow-elevated p-6 md:p-8">
              <div className="flex items-center gap-2 mb-4">
                <div className="flex gap-1.5">
                  <span className="size-2.5 rounded-full bg-destructive/60" />
                  <span className="size-2.5 rounded-full bg-warning/70" />
                  <span className="size-2.5 rounded-full bg-success/70" />
                </div>
                <div className="ml-2 text-xs text-muted-foreground">accessvoice.ai/dashboard</div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-border bg-background p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Live Transcription</span>
                    <span className="flex items-center gap-1 text-xs text-destructive font-medium">
                      <span className="size-2 rounded-full bg-destructive animate-pulse-soft" /> Listening
                    </span>
                  </div>
                  <p className="text-base leading-relaxed">Hi, I'd like to schedule an appointment for next Tuesday<span className="text-muted-foreground italic"> if possible…</span></p>
                  <div className="flex gap-1 mt-4 h-8 items-end">
                    {[0.4, 0.7, 0.9, 0.5, 0.8, 0.6, 0.3, 0.7, 0.5].map((h, i) => (
                      <span key={i} className="w-1.5 rounded-full bg-primary animate-wave" style={{ height: `${h * 100}%`, animationDelay: `${i * 0.08}s` }} />
                    ))}
                  </div>
                </div>
                <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="size-4 text-primary" />
                    <span className="text-xs font-semibold uppercase tracking-wide text-primary">AI Simplified</span>
                  </div>
                  <p className="text-base leading-relaxed">I want to book a meeting next Tuesday. Is that okay?</p>
                  <Button size="sm" variant="secondary" className="mt-4 rounded-lg gap-2">
                    <Volume2 className="size-3" /> Speak it
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="container mx-auto max-w-6xl px-6 py-24">
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight text-balance">Tools that meet you where you are.</h2>
          <p className="mt-4 text-lg text-muted-foreground">Five focused features. One calm, accessible interface.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {[
            { icon: Mic, title: "Live Transcription", desc: "Real-time speech-to-text powered by your browser. No upload, no wait." },
            { icon: Volume2, title: "Speak for Me", desc: "Type and have a natural voice speak it aloud. Adjustable rate." },
            { icon: Sparkles, title: "AI Simplifier", desc: "Turn complex text into clear, simple language anyone can understand." },
            { icon: MessageSquare, title: "Quick Phrases", desc: "Save your most-used phrases and tap to speak them instantly." },
            { icon: Shield, title: "Private by default", desc: "Your conversations are scoped to your account. Always yours." },
            { icon: Zap, title: "Built for speed", desc: "Snappy, smooth, and works great on mobile." },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-border bg-gradient-card p-6 shadow-soft hover:shadow-elevated transition-all">
              <div className="size-11 rounded-xl bg-primary/10 grid place-items-center mb-4">
                <Icon className="size-5 text-primary" />
              </div>
              <h3 className="font-display text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto max-w-4xl px-6 pb-24">
        <div className="rounded-3xl bg-gradient-hero p-10 md:p-16 text-center shadow-elevated text-primary-foreground">
          <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight text-balance">Ready to be heard — and understood?</h2>
          <p className="mt-4 text-lg opacity-90 text-balance">Free to start. Built with care.</p>
          <Link to="/auth">
            <Button size="lg" variant="secondary" className="mt-8 rounded-xl gap-2 text-base h-12 px-6">
              Create your account <ArrowRight className="size-4" />
            </Button>
          </Link>
        </div>
      </section>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} AccessVoice AI. Made with care.
      </footer>
    </div>
  );
}
