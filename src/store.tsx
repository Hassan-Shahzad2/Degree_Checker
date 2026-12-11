import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { seed, type Degree, type Ledger, type LogStatus, type Verification } from "./data";
import { randHex, stamp } from "./lib";

const KEY = "bd-ledger-v2";

type Action =
  | { type: "issue"; degree: Degree; actor: string }
  | { type: "revoke"; id: string; actor: string }
  | { type: "verify"; v: Verification }
  | { type: "log"; action: string; actor: string; target: string; status: LogStatus }
  | { type: "reset" };

const nextId = (prefix: string, list: { id: string }[]) => {
  const max = list.reduce((m, x) => Math.max(m, parseInt(x.id.replace(/\D/g, "")) || 0), 0);
  return prefix + String(max + 1).padStart(3, "0");
};

function addLog(l: Ledger, action: string, actor: string, target: string, status: LogStatus, txTime = `${(0.6 + Math.random() * 0.9).toFixed(1)}s`): Ledger {
  return { ...l, auditLogs: [...l.auditLogs, { id: nextId("LOG", l.auditLogs), action, actor, target, timestamp: stamp(), status, txTime }] };
}

function reducer(l: Ledger, a: Action): Ledger {
  switch (a.type) {
    case "issue": {
      const next = { ...l, degrees: [...l.degrees, a.degree], height: l.height + 1 };
      return addLog(next, "DEGREE_ISSUED", a.actor, a.degree.id, "success");
    }
    case "revoke": {
      const next = { ...l, degrees: l.degrees.map((d) => (d.id === a.id ? { ...d, status: "revoked" as const } : d)), height: l.height + 1 };
      return addLog(next, "DEGREE_REVOKED", a.actor, a.id, "success");
    }
    case "verify": {
      const next = { ...l, verifications: [...l.verifications, a.v], height: l.height + 1 };
      const [action, status]: [string, LogStatus] =
        a.v.result === "verified" ? ["DEGREE_VERIFIED", "success"] : a.v.result === "revoked" ? ["VERIFICATION_FAIL", "warning"] : ["FRAUD_DETECTED", "danger"];
      return addLog(next, action, a.v.empId, a.v.degreeId, status, a.v.responseTime);
    }
    case "log":
      return addLog(l, a.action, a.actor, a.target, a.status, "N/A");
    case "reset":
      return seed;
  }
}

function load(): Ledger {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...seed, ...JSON.parse(raw) };
  } catch { /* fall back to the seed ledger */ }
  return seed;
}

interface Store {
  ledger: Ledger;
  dispatch: (a: Action) => void;
  newVerificationId: () => string;
  newDegreeId: () => string;
  newTx: () => string;
}

const Ctx = createContext<Store | null>(null);

export function LedgerProvider({ children }: { children: ReactNode }) {
  const [ledger, setLedger] = useState(load);
  // Keep the newest ledger in a ref so several actions fired in one tick (batch verify) see each other.
  const latest = useRef(ledger);
  const dispatch = useCallback((a: Action) => {
    latest.current = reducer(latest.current, a);
    setLedger(latest.current);
  }, []);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(ledger)); } catch { /* storage full or blocked */ }
  }, [ledger]);
  const value = useMemo<Store>(
    () => ({
      ledger,
      dispatch,
      newVerificationId: () => nextId("VER", latest.current.verifications),
      newDegreeId: () => nextId("DEG", latest.current.degrees),
      newTx: () => randHex(16),
    }),
    [ledger, dispatch],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLedger() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useLedger outside LedgerProvider");
  return s;
}

/* ---------- theme ---------- */
export function useTheme() {
  const [theme, set] = useState<"dark" | "light">(() => (document.documentElement.dataset.theme === "light" ? "light" : "dark"));
  const toggle = useCallback(() => {
    set((t) => {
      const n = t === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = n;
      try { localStorage.setItem("bd-theme", n); } catch { /* ignore */ }
      return n;
    });
  }, []);
  return { theme, toggle };
}

/* ---------- toasts ---------- */
export type Tone = "ok" | "warn" | "bad" | "info";
interface Toast { id: number; tone: Tone; title: string; body?: string }
const ToastCtx = createContext<(tone: Tone, title: string, body?: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children, render }: { children: ReactNode; render: (t: Toast[], dismiss: (id: number) => void) => ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const push = useCallback(
    (tone: Tone, title: string, body?: string) => {
      const id = Date.now() + Math.random();
      setToasts((t) => [...t.slice(-3), { id, tone, title, body }]);
      setTimeout(() => dismiss(id), 4200);
    },
    [dismiss],
  );
  return (
    <ToastCtx.Provider value={push}>
      {children}
      {render(toasts, dismiss)}
    </ToastCtx.Provider>
  );
}
