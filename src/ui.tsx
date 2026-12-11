import { useEffect, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, CircleAlert, CircleCheck, Copy, Info, TriangleAlert, X, type LucideIcon } from "lucide-react";
import { cx, short } from "./lib";
import { useToast, type Tone } from "./store";
import type { DegreeStatus, LogStatus, VerifResult } from "./data";

/* ---------- buttons ---------- */
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "outline" | "danger"; size?: "sm" | "md"; icon?: LucideIcon };
export function Button({ variant = "primary", size = "md", icon: Icon, className, children, ...rest }: BtnProps) {
  return (
    <button
      {...rest}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan",
        size === "sm" ? "h-8 px-3 text-xs" : "h-10 px-4 text-sm",
        variant === "primary" && "bg-gradient-to-r from-cyan to-violet text-white shadow-lg shadow-cyan/15 hover:brightness-110",
        variant === "outline" && "border border-line-strong text-ink hover:border-cyan hover:text-cyan",
        variant === "ghost" && "text-ink-2 hover:bg-surface-2 hover:text-ink",
        variant === "danger" && "border border-bad/40 text-bad hover:bg-bad/10",
        className,
      )}
    >
      {Icon && <Icon className={size === "sm" ? "size-3.5" : "size-4"} />}
      {children}
    </button>
  );
}

/* ---------- surfaces ---------- */
export function Panel({ title, icon: Icon, action, children, className, pad = true }: { title?: ReactNode; icon?: LucideIcon; action?: ReactNode; children: ReactNode; className?: string; pad?: boolean }) {
  return (
    <section className={cx("theme-fade min-w-0 rounded-2xl border border-line bg-surface", className)}>
      {title && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            {Icon && <Icon className="size-4 text-cyan" />}
            {title}
          </h3>
          {action}
        </header>
      )}
      <div className={pad ? "p-5" : ""}>{children}</div>
    </section>
  );
}

const toneText: Record<string, string> = { cyan: "text-cyan", violet: "text-violet", ok: "text-ok", warn: "text-warn", bad: "text-bad" };
const toneBg: Record<string, string> = { cyan: "bg-cyan/10", violet: "bg-violet/10", ok: "bg-ok/10", warn: "bg-warn/10", bad: "bg-bad/10" };

export function Stat({ label, value, icon: Icon, tone = "cyan", hint }: { label: string; value: ReactNode; icon: LucideIcon; tone?: keyof typeof toneText; hint?: string }) {
  return (
    <div className="theme-fade relative overflow-hidden rounded-2xl border border-line bg-surface p-5">
      <div className={cx("mb-4 grid size-10 place-items-center rounded-xl", toneBg[tone])}>
        <Icon className={cx("size-5", toneText[tone])} />
      </div>
      <div className="text-2xl font-bold tracking-tight">{value}</div>
      <div className="mt-1 text-xs text-mute">{label}</div>
      {hint && <div className={cx("mt-2 text-[11px] font-medium", toneText[tone])}>{hint}</div>}
    </div>
  );
}

export function PageHeader({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {sub && <p className="mt-1 text-sm text-mute">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/* ---------- badges ---------- */
export function Badge({ tone, children }: { tone: "ok" | "warn" | "bad" | "cyan" | "violet" | "mute"; children: ReactNode }) {
  const map = {
    ok: "bg-ok/10 text-ok ring-ok/25",
    warn: "bg-warn/10 text-warn ring-warn/25",
    bad: "bg-bad/10 text-bad ring-bad/25",
    cyan: "bg-cyan/10 text-cyan ring-cyan/25",
    violet: "bg-violet/10 text-violet ring-violet/25",
    mute: "bg-surface-2 text-mute ring-line",
  };
  return <span className={cx("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider ring-1 ring-inset", map[tone])}>{children}</span>;
}

export const StatusBadge = ({ s }: { s: DegreeStatus | VerifResult | LogStatus }) => {
  const tone = s === "valid" || s === "verified" || s === "success" ? "ok" : s === "revoked" || s === "warning" ? "warn" : "bad";
  return <Badge tone={tone}>{s}</Badge>;
};

/* ---------- hash with copy ---------- */
export function HashChip({ value, full = false, label }: { value: string; full?: boolean; label?: string }) {
  const toast = useToast();
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      toast("ok", `${label ?? "Value"} copied`);
      setTimeout(() => setDone(false), 1400);
    } catch {
      toast("warn", "Copy blocked by the browser");
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      title={`Copy ${value}`}
      className="group inline-flex max-w-full items-center gap-2 rounded-lg border border-line bg-surface-2 px-2.5 py-1 font-mono text-[11.5px] text-ink-2 transition hover:border-cyan hover:text-cyan"
    >
      <span className={full ? "break-all text-left" : "truncate"}>{full ? value : short(value)}</span>
      {done ? <Check className="size-3.5 shrink-0 text-ok" /> : <Copy className="size-3.5 shrink-0 opacity-60 group-hover:opacity-100" />}
    </button>
  );
}

/* ---------- form fields ---------- */
const fieldCls = "h-10 w-full rounded-xl border border-line-strong bg-bg px-3 text-sm text-ink outline-none transition placeholder:text-mute focus:border-cyan focus:ring-3 focus:ring-cyan/15";
export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-ink-2">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-mute">{hint}</span>}
    </label>
  );
}
export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cx(fieldCls, p.className)} />;
export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={cx(fieldCls, "cursor-pointer", p.className)} />;

/* ---------- modal ---------- */
export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onMouseDown={(e) => e.stopPropagation()}
            initial={{ y: 18, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 10, scale: 0.98, opacity: 0 }}
            className={cx("max-h-[90vh] w-full overflow-y-auto rounded-2xl border border-line bg-surface shadow-2xl scroll-thin", wide ? "max-w-2xl" : "max-w-md")}
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-semibold">{title}</h2>
              <button onClick={onClose} className="rounded-lg p-1 text-mute hover:bg-surface-2 hover:text-ink" aria-label="Close">
                <X className="size-4" />
              </button>
            </div>
            <div className="p-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------- toasts ---------- */
const toastIcon: Record<Tone, LucideIcon> = { ok: CircleCheck, warn: TriangleAlert, bad: CircleAlert, info: Info };
export function Toasts({ items, dismiss }: { items: { id: number; tone: Tone; title: string; body?: string }[]; dismiss: (id: number) => void }) {
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2">
      <AnimatePresence>
        {items.map((t) => {
          const Icon = toastIcon[t.tone];
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              className="pointer-events-auto flex gap-3 rounded-xl border border-line bg-surface p-3.5 shadow-xl"
            >
              <Icon className={cx("mt-0.5 size-5 shrink-0", t.tone === "info" ? "text-cyan" : toneText[t.tone])} />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold">{t.title}</div>
                {t.body && <div className="mt-0.5 break-words font-mono text-[11px] text-mute">{t.body}</div>}
              </div>
              <button onClick={() => dismiss(t.id)} className="self-start text-mute hover:text-ink" aria-label="Dismiss">
                <X className="size-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

/* ---------- table ---------- */
export interface Col<T> { key: string; head: string; cell: (row: T) => ReactNode; className?: string }
export function Table<T>({ cols, rows, rowKey, empty = "Nothing here yet." }: { cols: Col<T>[]; rows: T[]; rowKey: (r: T) => string; empty?: string }) {
  if (!rows.length) return <div className="px-5 py-10 text-center text-sm text-mute">{empty}</div>;
  return (
    <div className="overflow-x-auto scroll-thin">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-line text-[11px] uppercase tracking-wider text-mute">
            {cols.map((c) => (
              <th key={c.key} className={cx("whitespace-nowrap px-5 py-3 font-medium", c.className)}>{c.head}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={rowKey(r)} className="border-b border-line last:border-0 transition hover:bg-surface-2/60">
              {cols.map((c) => (
                <td key={c.key} className={cx("whitespace-nowrap px-5 py-3 align-middle", c.className)}>{c.cell(r)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- mini bar chart ---------- */
export function Bars({ data }: { data: { label: string; value: number; tone: "cyan" | "violet" | "ok" | "warn" | "bad" }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const fill = { cyan: "bg-cyan", violet: "bg-violet", ok: "bg-ok", warn: "bg-warn", bad: "bg-bad" };
  return (
    <div className="space-y-3">
      {data.map((d) => (
        <div key={d.label}>
          <div className="mb-1 flex justify-between text-xs">
            <span className="text-ink-2">{d.label}</span>
            <span className="font-mono font-semibold">{d.value}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-2">
            <motion.div className={cx("h-full rounded-full", fill[d.tone])} initial={{ width: 0 }} animate={{ width: `${(d.value / max) * 100}%` }} transition={{ duration: 0.8, ease: "easeOut" }} />
          </div>
        </div>
      ))}
    </div>
  );
}
