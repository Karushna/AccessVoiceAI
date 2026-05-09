import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Mic, History, Settings, LogOut, Sparkles, Moon, Sun, AudioLines } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useTheme } from "@/hooks/use-theme";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const items = [
  { to: "/dashboard", label: "Dashboard", icon: Mic },
  { to: "/history", label: "History", icon: History },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function AppSidebar() {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  };

  return (
    <aside className="hidden md:flex flex-col w-64 shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground p-4 gap-2">
      <Link to="/dashboard" className="flex items-center gap-2 px-2 py-3">
        <div className="size-9 rounded-xl bg-gradient-hero grid place-items-center shadow-glow">
          <AudioLines className="size-5 text-primary-foreground" />
        </div>
        <div>
          <div className="font-display font-semibold leading-tight">AccessVoice</div>
          <div className="text-xs text-muted-foreground">AI Communication</div>
        </div>
      </Link>

      <nav className="mt-4 flex flex-col gap-1">
        {items.map(({ to, label, icon: Icon }) => {
          const active = path === to;
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                active
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-soft"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-2 pt-4 border-t border-sidebar-border">
        <div className="flex items-center gap-2 px-2 py-2 rounded-xl bg-sidebar-accent/50">
          <Sparkles className="size-4 text-primary" />
          <p className="text-xs text-muted-foreground">Powered by Lovable AI</p>
        </div>
        <Button variant="ghost" onClick={toggle} className="justify-start gap-3 rounded-xl">
          {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </Button>
        <Button variant="ghost" onClick={signOut} className="justify-start gap-3 rounded-xl text-destructive hover:text-destructive">
          <LogOut className="size-4" /> Sign out
        </Button>
      </div>
    </aside>
  );
}
