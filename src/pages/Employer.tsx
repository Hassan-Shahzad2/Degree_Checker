import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CircleCheck, CircleX, Download, FlaskConical, History, LayoutDashboard, Layers, Loader2, Search, ShieldAlert, ShieldCheck, ShieldOff, Siren, type LucideIcon,
} from "lucide-react";
import { Shell, type NavItem } from "../Shell";
import { useLedger, useToast } from "../store";
import type { Degree, VerifResult, Verification } from "../data";
import { cx, download, findDegree, lookup, outcome, randHex, sleep, stamp, toCSV } from "../lib";
import { Badge, Button, HashChip, PageHeader, Panel, Stat, StatusBadge, Table } from "../ui";

export const ME_EMP = "EMP001";

const nav = (fraud: number): NavItem[] => [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "verify", label: "Verify Degree", icon: Search },
  { id: "batch", label: "Batch Verify", icon: Layers },
  { id: "history", label: "Verification History", icon: History },
  { id: "fraud", label: "Fraud Log", icon: Siren, badge: fraud },
  { id: "simulation", label: "Attack Simulation", icon: FlaskConical },
];

export default function Employer({ page }: { page: string }) {
  const { ledger } = useLedger();
  const p = ["overview", "verify", "batch", "history", "fraud", "simulation"].includes(page) ? page : "overview";
  const emp = ledger.employers.find((e) => e.id === ME_EMP)!;
  const fraud = ledger.verifications.filter((v) => v.result === "fraud").length;
  return (
    <Shell role="employer" roleLabel="Employer" base="employer" nav={nav(fraud)} page={p} user={{ name: emp.name, sub: emp.email }}>
      {p === "overview" && <Overview />}
      {p === "verify" && <Verify />}
      {p === "batch" && <Batch />}
      {p === "history" && <HistoryPage />}
      {p === "fraud" && <Fraud />}
      {p === "simulation" && <Simulation />}
    </Shell>
  );
}

/* ---------- verification engine ---------- */
const STEPS = ["Querying DegreeContract", "Recomputing SHA-256 fingerprint", "Checking revocation registry", "Writing result to the chain"];

export interface Outcome { query: string; degree?: Degree; result: VerifResult; v: Verification }

function useVerifier() {
  const { ledger, dispatch, newVerificationId } = useLedger();
  const [step, setStep] = useState(-1);
  const busy = step >= 0;
  const run = async (query: string, animate = true): Promise<Outcome> => {
    const t0 = performance.now();
    if (animate) for (let i = 0; i < STEPS.length; i++) { setStep(i); await sleep(380); }
    const degree = findDegree(ledger, query);
    const result = outcome(degree);
    const v: Verification = {
      id: newVerificationId(),
      degreeId: degree?.id ?? query.trim().slice(0, 24),
      empId: ME_EMP,
      result,
      timestamp: stamp(),
      txHash: randHex(16),
      responseTime: `${((performance.now() - t0) / 1000 + 0.2).toFixed(1)}s`,
      note: result === "fraud" ? "No matching degree or hash on chain" : undefined,
    };
    dispatch({ type: "verify", v });
    setStep(-1);
    return { query, degree, result, v };
  };
  return { run, step, busy };
}

function Steps({ step }: { step: number }) {
  return (
    <ol className="space-y-3">
      {STEPS.map((s, i) => (
        <li key={s} className={cx("flex items-center gap-3 text-sm transition", i > step ? "text-mute/60" : i === step ? "text-ink" : "text-ok")}>
          {i < step ? <CircleCheck className="size-4" /> : i === step ? <Loader2 className="size-4 animate-spin text-cyan" /> : <span className="size-4 rounded-full border border-line-strong" />}
          {s}
        </li>
      ))}
    </ol>
  );
}

const resultMeta: Record<VerifResult, { icon: LucideIcon; title: string; tone: string; ring: string; body: string }> = {
  verified: { icon: ShieldCheck, title: "Degree verified", tone: "text-ok", ring: "border-ok/40 bg-ok/5", body: "The fingerprint matches the on-chain record and the degree has not been revoked." },
  revoked: { icon: ShieldOff, title: "Degree revoked", tone: "text-warn", ring: "border-warn/40 bg-warn/5", body: "The record exists, but the issuing university has revoked it. Treat it as invalid." },
  fraud: { icon: ShieldAlert, title: "Fraud detected", tone: "text-bad", ring: "border-bad/40 bg-bad/5", body: "No degree with this ID or hash exists on the chain. FraudDetected was emitted and logged." },
};

function ResultCard({ o }: { o: Outcome }) {
  const { ledger } = useLedger();
  const m = resultMeta[o.result];
  const s = o.degree && lookup.student(ledger, o.degree.studentId);
  return (
    <motion.div initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className={cx("rounded-2xl border p-5", m.ring)}>
      <div className="flex items-start gap-4">
        <motion.div initial={{ scale: 0.4, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 14 }}>
          <m.icon className={cx("size-10", m.tone)} />
        </motion.div>
        <div className="min-w-0 flex-1">
          <div className={cx("text-lg font-bold", m.tone)}>{m.title}</div>
          <p className="mt-0.5 text-sm text-ink-2">{m.body}</p>
        </div>
      </div>
      {o.degree && s && (
        <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
          {[
            ["Graduate", s.name],
            ["Program", `${o.degree.program} · ${o.degree.year}`],
            ["University", lookup.uni(ledger, o.degree.uniId)],
            ["CGPA", o.degree.cgpa],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-surface/70 px-3 py-2">
              <dt className="text-[10.5px] uppercase tracking-wider text-mute">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-mute">
        <span>Request {o.v.id}</span>·<span>{o.v.responseTime}</span>·<HashChip value={o.v.txHash} label="Tx hash" />
      </div>
    </motion.div>
  );
}

/* ---------- pages ---------- */
function Overview() {
  const { ledger } = useLedger();
  const mine = ledger.verifications.filter((v) => v.empId === ME_EMP);
  const all = ledger.verifications;
  return (
    <>
      <PageHeader title="Employer overview" sub="Verify candidates' degrees straight against the chain." actions={<a href="#/employer/verify"><Button icon={Search}>Verify a degree</Button></a>} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Your verifications" value={mine.length} icon={History} />
        <Stat label="Verified" value={all.filter((v) => v.result === "verified").length} icon={ShieldCheck} tone="ok" />
        <Stat label="Revoked hits" value={all.filter((v) => v.result === "revoked").length} icon={ShieldOff} tone="warn" />
        <Stat label="Fraud caught" value={all.filter((v) => v.result === "fraud").length} icon={ShieldAlert} tone="bad" />
      </div>
      <Panel className="mt-6" title="Latest checks" icon={History} pad={false} action={<a href="#/employer/history" className="text-xs text-cyan hover:underline">View all</a>}>
        <VerifTable rows={[...all].reverse().slice(0, 6)} />
      </Panel>
    </>
  );
}

function Verify() {
  const preset = new URLSearchParams(location.hash.split("?")[1] ?? "").get("q") ?? "";
  const [q, setQ] = useState(preset);
  const [res, setRes] = useState<Outcome | null>(null);
  const { run, step, busy } = useVerifier();
  const ran = useRef(false);
  const go = async (value = q) => {
    if (!value.trim() || busy) return;
    setRes(null);
    setRes(await run(value));
  };
  useEffect(() => {
    if (preset && !ran.current) { ran.current = true; void go(preset); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      <PageHeader title="Verify a degree" sub="Paste a degree ID (e.g. DEG001) or its SHA-256 hash." />
      <Panel>
        <form className="flex flex-col gap-3 sm:flex-row" onSubmit={(e) => { e.preventDefault(); void go(); }}>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-mute" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="DEG001 or 0x9f2c4a1b…"
              aria-label="Degree ID or hash"
              className="h-12 w-full rounded-xl border border-line-strong bg-bg pl-10 pr-3 font-mono text-sm outline-none transition focus:border-cyan focus:ring-3 focus:ring-cyan/15"
            />
          </div>
          <Button type="submit" disabled={busy || !q.trim()} className="h-12 px-6" icon={busy ? Loader2 : ShieldCheck}>
            {busy ? "Verifying…" : "Verify on chain"}
          </Button>
        </form>
        <div className="mt-3 flex flex-wrap gap-2 text-xs text-mute">
          Try:
          {["DEG001", "DEG005", "FAKE999"].map((x) => (
            <button key={x} onClick={() => { setQ(x); void go(x); }} disabled={busy} className="rounded-md border border-line px-2 py-0.5 font-mono hover:border-cyan hover:text-cyan">{x}</button>
          ))}
        </div>
      </Panel>
      <div className="mt-6">
        <AnimatePresence mode="wait">
          {busy ? (
            <motion.div key="steps" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Panel><Steps step={step} /></Panel>
            </motion.div>
          ) : res ? (
            <ResultCard key={res.v.id} o={res} />
          ) : null}
        </AnimatePresence>
      </div>
    </>
  );
}

function Batch() {
  const toast = useToast();
  const { ledger } = useLedger();
  const { run } = useVerifier();
  const [text, setText] = useState("DEG001\nDEG003\nDEG005\nFAKE999");
  const [rows, setRows] = useState<Outcome[]>([]);
  const [busy, setBusy] = useState(false);
  const go = async () => {
    const lines = [...new Set(text.split(/[\n,]/).map((s) => s.trim()).filter(Boolean))].slice(0, 50);
    if (!lines.length) return toast("warn", "Add at least one degree ID or hash");
    setBusy(true);
    setRows([]);
    for (const l of lines) {
      await sleep(220);
      const o = await run(l, false);
      setRows((r) => [...r, o]);
    }
    setBusy(false);
    toast("ok", `Batch complete — ${lines.length} checked`);
  };
  const counts = (r: VerifResult) => rows.filter((x) => x.result === r).length;
  return (
    <>
      <PageHeader title="Batch verify" sub="One ID or hash per line (up to 50). Each is verified and logged on chain." />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <Panel title="Input" icon={Layers}>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={9}
            aria-label="Degree IDs, one per line"
            className="w-full resize-y rounded-xl border border-line-strong bg-bg p-3 font-mono text-sm outline-none focus:border-cyan focus:ring-3 focus:ring-cyan/15"
          />
          <Button onClick={go} disabled={busy} icon={busy ? Loader2 : ShieldCheck} className="mt-3 w-full">{busy ? "Verifying…" : "Run batch"}</Button>
        </Panel>
        <Panel title="Results" icon={ShieldCheck} action={rows.length > 0 && <div className="flex gap-1.5"><Badge tone="ok">{counts("verified")} ok</Badge><Badge tone="warn">{counts("revoked")} revoked</Badge><Badge tone="bad">{counts("fraud")} fraud</Badge></div>}>
          {rows.length === 0 ? (
            <p className="py-10 text-center text-sm text-mute">{busy ? "Starting…" : "Results appear here."}</p>
          ) : (
            <ul className="space-y-2">
              <AnimatePresence initial={false}>
                {rows.map((o, i) => (
                  <motion.li key={o.v.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3 rounded-xl border border-line bg-surface-2/50 px-3 py-2.5 text-sm">
                    <span className="font-mono text-xs text-mute">{String(i + 1).padStart(2, "0")}</span>
                    {o.result === "verified" ? <CircleCheck className="size-4 text-ok" /> : o.result === "revoked" ? <ShieldOff className="size-4 text-warn" /> : <CircleX className="size-4 text-bad" />}
                    <span className="truncate font-mono text-xs">{o.query}</span>
                    <span className="ml-auto hidden truncate text-xs text-mute sm:block">{o.degree ? `${o.degree.program} · ${lookup.student(ledger, o.degree.studentId)?.name ?? ""}` : "not on chain"}</span>
                    <StatusBadge s={o.result} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}

function VerifTable({ rows }: { rows: Verification[] }) {
  const { ledger } = useLedger();
  return (
    <Table
      rows={rows}
      rowKey={(v) => v.id}
      cols={[
        { key: "id", head: "Request", cell: (v) => <span className="font-mono text-xs">{v.id}</span> },
        { key: "d", head: "Degree", cell: (v) => <span className="font-mono text-xs">{v.degreeId}</span> },
        { key: "s", head: "Graduate", cell: (v) => { const d = ledger.degrees.find((x) => x.id === v.degreeId); return d ? lookup.student(ledger, d.studentId)?.name : <span className="text-mute">—</span>; } },
        { key: "e", head: "Employer", cell: (v) => lookup.emp(ledger, v.empId) },
        { key: "r", head: "Result", cell: (v) => <StatusBadge s={v.result} /> },
        { key: "t", head: "When", cell: (v) => <span className="whitespace-nowrap text-mute">{v.timestamp}</span> },
        { key: "rt", head: "Time", cell: (v) => <span className="font-mono text-xs">{v.responseTime}</span> },
      ]}
    />
  );
}

function HistoryPage() {
  const { ledger } = useLedger();
  const [filter, setFilter] = useState<"all" | VerifResult>("all");
  const rows = [...ledger.verifications].reverse().filter((v) => filter === "all" || v.result === filter);
  return (
    <>
      <PageHeader
        title="Verification history"
        sub="All verification requests recorded on chain."
        actions={<Button variant="outline" icon={Download} onClick={() => download(`verifications-${Date.now()}.csv`, toCSV(rows as unknown as Record<string, unknown>[]), "text/csv")}>Export CSV</Button>}
      />
      <div className="mb-4 flex flex-wrap gap-2">
        {(["all", "verified", "revoked", "fraud"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={cx("rounded-full border px-3 py-1 text-xs capitalize transition", filter === f ? "border-cyan bg-cyan/10 text-cyan" : "border-line text-mute hover:text-ink")}>{f}</button>
        ))}
      </div>
      <Panel pad={false}><VerifTable rows={rows} /></Panel>
    </>
  );
}

function Fraud() {
  const { ledger } = useLedger();
  const rows = [...ledger.verifications].reverse().filter((v) => v.result !== "verified");
  return (
    <>
      <PageHeader title="Fraud log" sub="Forged IDs, tampered hashes and revoked degrees that were presented to employers." />
      {rows.length === 0 ? (
        <Panel><p className="py-8 text-center text-sm text-mute">No incidents. 🎉</p></Panel>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {rows.map((v) => (
            <div key={v.id} className={cx("rounded-2xl border p-5", v.result === "fraud" ? "border-bad/30 bg-bad/5" : "border-warn/30 bg-warn/5")}>
              <div className="flex items-center gap-2">
                {v.result === "fraud" ? <ShieldAlert className="size-5 text-bad" /> : <ShieldOff className="size-5 text-warn" />}
                <span className="font-semibold">{v.result === "fraud" ? "Forgery attempt" : "Revoked degree presented"}</span>
                <span className="ml-auto"><StatusBadge s={v.result} /></span>
              </div>
              <div className="mt-3 break-all font-mono text-sm">{v.degreeId}</div>
              <p className="mt-1 text-xs text-mute">{v.note ?? "Degree exists but was revoked by its issuer."}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-mute">{lookup.emp(ledger, v.empId)} · {v.timestamp} · <HashChip value={v.txHash} label="Tx hash" /></div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function Simulation() {
  const { ledger } = useLedger();
  const { run, step, busy } = useVerifier();
  const [res, setRes] = useState<Outcome | null>(null);
  const genuine = ledger.degrees.find((d) => d.status === "valid") ?? ledger.degrees[0];
  const revoked = ledger.degrees.find((d) => d.status === "revoked");
  const tampered = genuine.hash.slice(0, -1) + (genuine.hash.endsWith("0") ? "1" : "0");
  const cases: { title: string; body: string; q: string; icon: LucideIcon; tone: string }[] = [
    { title: "Genuine degree", body: `Present ${genuine.id} exactly as issued.`, q: genuine.id, icon: ShieldCheck, tone: "text-ok" },
    { title: "Revoked degree", body: revoked ? `Present ${revoked.id}, which the issuer revoked.` : "No revoked degree on chain right now.", q: revoked?.id ?? "", icon: ShieldOff, tone: "text-warn" },
    { title: "Forged certificate", body: "Present a made-up degree ID that was never issued.", q: "FAKE" + Math.floor(100 + Math.random() * 900), icon: ShieldAlert, tone: "text-bad" },
    { title: "Tampered hash", body: `Flip one character of ${genuine.id}'s hash and present it.`, q: tampered, icon: FlaskConical, tone: "text-violet" },
  ];
  return (
    <>
      <PageHeader title="Attack simulation" sub="Run common degree-fraud scenarios and watch the contracts respond." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cases.map((c) => (
          <button
            key={c.title}
            disabled={busy || !c.q}
            onClick={async () => { setRes(null); setRes(await run(c.q)); }}
            className="theme-fade group rounded-2xl border border-line bg-surface p-5 text-left transition hover:-translate-y-1 hover:border-cyan/50 disabled:opacity-50 disabled:hover:translate-y-0"
          >
            <c.icon className={cx("size-7", c.tone)} />
            <div className="mt-4 font-semibold">{c.title}</div>
            <p className="mt-1 text-xs leading-relaxed text-mute">{c.body}</p>
            <div className="mt-4 text-xs font-medium text-cyan opacity-0 transition group-hover:opacity-100">Run scenario →</div>
          </button>
        ))}
      </div>
      <div className="mt-6">
        {busy ? <Panel><Steps step={step} /></Panel> : res && <ResultCard key={res.v.id} o={res} />}
      </div>
    </>
  );
}
