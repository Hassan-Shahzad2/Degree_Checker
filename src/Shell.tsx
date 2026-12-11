import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Blocks, House, LogOut, Menu, Moon, Sun, X, type LucideIcon } from "lucide-react";
import { cx } from "./lib";
import { useLedger, useTheme } from "./store";

export interface NavItem { id: string; label: string; icon: LucideIcon; badge?: number }

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      className={cx("grid size-9 place-items-center rounded-xl border border-line text-ink-2 transition hover:border-cyan hover:text-cyan", className)}
    >
      {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}

export function Logo({ small }: { small?: boolean }) {
  return (
    <a href="#/" className="flex items-center gap-2.5">
      <span className={cx("grid place-items-center rounded-xl bg-gradient-to-br from-cyan to-violet text-white shadow-lg shadow-cyan/20", small ? "size-8" : "size-9")}>
        <Blocks className="size-[18px]" />
      </span>
      <span className="font-mono text-[15px] font-bold tracking-tight">
        Block<span className="text-cyan">Degree</span>
      </span>
    </a>
  );
}

export function Shell({
  role, roleLabel, user, nav, page, base, onSignOut, children,
}: {
  role: "student" | "employer" | "admin"; roleLabel: string; user: { name: string; sub: string };
  nav: NavItem[]; page: string; base: string; onSignOut?: () => void; children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const { ledger } = useLedger();
  useEffect(() => setOpen(false), [page]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const current = nav.find((n) => n.id === page);
  const roleTone = role === "student" ? "text-cyan" : role === "employer" ? "text-violet" : "text-warn";

  const side = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 py-5">
        <Logo />
        <button className="rounded-lg p-1 text-mute lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
          <X className="size-5" />
        </button>
      </div>
      <div className="mx-4 mb-4 rounded-xl border border-line bg-surface-2/60 p-3">
        <div className={cx("font-mono text-[10px] font-bold uppercase tracking-[0.18em]", roleTone)}>{roleLabel}</div>
        <div className="mt-1 truncate text-sm font-semibold">{user.name}</div>
        <div className="truncate text-xs text-mute">{user.sub}</div>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 scroll-thin">
        {nav.map((n) => {
          const active = n.id === page;
          return (
            <a
              key={n.id}
              href={`#/${base}/${n.id}`}
              className={cx(
                "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                active ? "bg-cyan/10 font-semibold text-cyan" : "text-ink-2 hover:bg-surface-2 hover:text-ink",
              )}
            >
              {active && <motion.span layoutId={`nav-${base}`} className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-cyan" />}
              <n.icon className="size-[18px]" />
              <span className="flex-1">{n.label}</span>
              {!!n.badge && <span className="rounded-full bg-bad px-1.5 py-px font-mono text-[10px] font-bold text-white">{n.badge}</span>}
            </a>
          );
        })}
      </nav>
      <div className="space-y-0.5 border-t border-line p-3">
        <a href="#/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ink-2 hover:bg-surface-2 hover:text-ink">
          <House className="size-[18px]" /> Switch portal
        </a>
        {onSignOut && (
          <button onClick={onSignOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ink-2 hover:bg-bad/10 hover:text-bad">
            <LogOut className="size-[18px]" /> Sign out
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="theme-fade fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-line bg-surface lg:block">{side}</aside>
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-72 border-r border-line bg-surface lg:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
            >
              {side}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <header className="theme-fade sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-bg/80 px-4 backdrop-blur-xl sm:px-6">
        <button className="rounded-lg p-1.5 text-ink-2 hover:bg-surface-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
          <Menu className="size-5" />
        </button>
        <div className="min-w-0 flex-1 truncate text-sm">
          <span className="text-mute">{roleLabel}</span>
          <span className="mx-2 text-line-strong">/</span>
          <span className="font-semibold">{current?.label}</span>
        </div>
        <div className="hidden items-center gap-2 rounded-full border border-line px-3 py-1.5 font-mono text-[11px] text-mute sm:flex">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-ok opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-ok" />
          </span>
          Block #{ledger.height.toLocaleString()}
        </div>
        <ThemeToggle />
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <AnimatePresence mode="wait">
          <motion.div key={page} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
