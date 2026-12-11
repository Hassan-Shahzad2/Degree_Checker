import { useEffect, useMemo, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import {
  Activity, Ban, Building2, ChartColumn, Cpu, Download, Eye, EyeOff, FileCode2, FilePlus2, FileText, GraduationCap, KeyRound, LayoutDashboard,
  Loader2, Lock, RotateCcw, ScrollText, Search, Settings, ShieldAlert, ShieldCheck, Siren, Users,
} from "lucide-react";
import { Shell, Logo, ThemeToggle, type NavItem } from "../Shell";
import { DegreeCard } from "../DegreeCard";
import { useLedger, useToast } from "../store";
import { ABI, PROGRAMS, type LogStatus } from "../data";
import { cx, download, lookup, randHex, sha256, sleep, stamp, toCSV } from "../lib";
import { Badge, Bars, Button, Field, HashChip, Input, Modal, PageHeader, Panel, Select, Stat, StatusBadge, Table } from "../ui";

/* ---------- login gate ---------- */
// Demo gate only: a static site can't keep a real secret. Set VITE_ADMIN_PASSWORD at build time to change it.
const PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || "hassan123";
const MAX_ATTEMPTS = 5;
const LOCK_SECONDS = 30;
const K = { session: "bd-admin-auth", attempts: "bd-admin-attempts", lock: "bd-admin-lock" };
const num = (k: string) => parseInt(localStorage.getItem(k) || "0") || 0;

function Gate({ onPass }: { onPass: () => void }) {
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [attempts, setAttempts] = useState(() => num(K.attempts));
  const [lockUntil, setLockUntil] = useState(() => num(K.lock));
  const [now, setNow] = useState(Date.now());
  const [shake, setShake] = useState(0);
  const [error, setError] = useState(false);
  const locked = lockUntil > now;

  useEffect(() => {
    if (!locked) return;
    const t = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= lockUntil) { localStorage.setItem(K.attempts, "0"); localStorage.removeItem(K.lock); setAttempts(0); setLockUntil(0); }
    }, 250);
    return () => clearInterval(t);
  }, [locked, lockUntil]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (locked) return;
    if (pw === PASSWORD) {
      sessionStorage.setItem(K.session, "1");
      localStorage.setItem(K.attempts, "0");
      localStorage.removeItem(K.lock);
      onPass();
      return;
    }
    const a = attempts + 1;
    setAttempts(a);
    localStorage.setItem(K.attempts, String(a));
    if (a >= MAX_ATTEMPTS) {
      const until = Date.now() + LOCK_SECONDS * 1000;
      localStorage.setItem(K.lock, String(until));
      setLockUntil(until);
      setNow(Date.now());
    }
    setError(true);
    setShake((s) => s + 1);
    setPw("");
  };

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden px-4">
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 size-[420px] -translate-x-1/2 rounded-full bg-warn/10 blur-[120px]" />
      <div className="absolute left-5 top-5"><Logo /></div>
      <div className="absolute right-5 top-5"><ThemeToggle /></div>
      <motion.form
        key={shake}
        onSubmit={submit}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className={cx("theme-fade relative w-full max-w-sm rounded-3xl border border-line bg-surface p-7 shadow-2xl", shake > 0 && "shake")}
      >
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-warn/10 text-warn"><Lock className="size-7" /></div>
        <h1 className="mt-5 text-center text-xl font-bold">Super Admin</h1>
        <p className="mt-1 text-center text-sm text-mute">Restricted area. Every attempt is logged.</p>
        <div className="mt-6 space-y-4">
          <Field label="Username"><Input value="admin" readOnly className="font-mono text-mute" /></Field>
          <Field label="Password">
            <div className="relative">
              <Input type={show ? "text" : "password"} value={pw} onChange={(e) => { setPw(e.target.value); setError(false); }} disabled={locked} autoFocus placeholder="Enter password" className="pr-10" />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-mute hover:text-ink" aria-label={show ? "Hide password" : "Show password"}>
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </Field>
        </div>
        <div className="mt-3 min-h-5 text-center text-xs" aria-live="polite">
          {locked ? (
            <span className="font-medium text-bad">Too many attempts. Locked for {Math.ceil((lockUntil - now) / 1000)}s</span>
          ) : error ? (
            <span className="text-bad">Wrong password · {MAX_ATTEMPTS - attempts} attempt{MAX_ATTEMPTS - attempts === 1 ? "" : "s"} left</span>
          ) : attempts > 0 ? (
            <span className="text-mute">{MAX_ATTEMPTS - attempts} attempts remaining</span>
          ) : null}
        </div>
        <Button type="submit" disabled={locked || !pw} icon={KeyRound} className="mt-3 w-full">Unlock dashboard</Button>
        <a href="#/" className="mt-4 block text-center text-xs text-mute hover:text-cyan">← Back to portals</a>
      </motion.form>
    </div>
  );
}

/* ---------- shell ---------- */
const PAGES = ["dashboard", "analytics", "degrees", "institutions", "verifications", "fraud", "audit", "contracts", "reports", "settings"];

export default function Admin({ page }: { page: string }) {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(K.session) === "1");
  const { ledger } = useLedger();
  const alerts = ledger.auditLogs.filter((l) => l.status === "danger").length;
  if (!authed) return <Gate onPass={() => setAuthed(true)} />;
  const p = PAGES.includes(page) ? page : "dashboard";
  const nav: NavItem[] = [
    { id: "dashboard", label: "Overview", icon: LayoutDashboard },
    { id: "analytics", label: "Analytics", icon: ChartColumn },
    { id: "degrees", label: "Degrees", icon: GraduationCap },
    { id: "institutions", label: "Institutions & Users", icon: Building2 },
    { id: "verifications", label: "Verifications", icon: ShieldCheck },
    { id: "fraud", label: "Fraud & Alerts", icon: Siren, badge: alerts },
    { id: "audit", label: "Audit Logs", icon: ScrollText },
    { id: "contracts", label: "Smart Contracts", icon: FileCode2 },
    { id: "reports", label: "Reports", icon: FileText },
    { id: "settings", label: "Network Settings", icon: Settings },
  ];
  return (
    <Shell
      role="admin" roleLabel="Super Admin" base="admin" nav={nav} page={p} user={{ name: "Administrator", sub: "Full network access" }}
      onSignOut={() => { sessionStorage.removeItem(K.session); setAuthed(false); location.hash = "#/"; }}
    >
      {p === "dashboard" && <Dashboard />}
      {p === "analytics" && <Analytics />}
      {p === "degrees" && <Degrees />}
      {p === "institutions" && <Institutions />}
      {p === "verifications" && <Verifications />}
      {p === "fraud" && <Fraud />}
      {p === "audit" && <Audit />}
      {p === "contracts" && <Contracts />}
      {p === "reports" && <Reports />}
      {p === "settings" && <SettingsPage />}
    </Shell>
  );
}

/* ---------- shared bits ---------- */
const logTone = (s: LogStatus) => (s === "success" ? "cyan" : s === "warning" ? "warn" : "bad") as "cyan" | "warn" | "bad";

function LogTable({ rows }: { rows: ReturnType<typeof useLedger>["ledger"]["auditLogs"] }) {
  const { ledger } = useLedger();
  return (
    <Table
      rows={rows}
      rowKey={(l) => l.id}
      cols={[
        { key: "id", head: "Log", cell: (l) => <span className="font-mono text-xs">{l.id}</span> },
        { key: "a", head: "Action", cell: (l) => <Badge tone={logTone(l.status)}>{l.action.replace(/_/g, " ")}</Badge> },
        { key: "by", head: "Actor", cell: (l) => lookup.actor(ledger, l.actor) },
        { key: "t", head: "Target", cell: (l) => <span className="font-mono text-xs">{l.target}</span> },
        { key: "ts", head: "When", cell: (l) => <span className="whitespace-nowrap text-mute">{l.timestamp}</span> },
        { key: "s", head: "Status", cell: (l) => <StatusBadge s={l.status} /> },
        { key: "tt", head: "Tx time", cell: (l) => <span className="font-mono text-xs">{l.txTime}</span> },
      ]}
    />
  );
}

function IssueButton() {
  const { ledger, dispatch, newDegreeId, newTx } = useLedger();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ studentId: ledger.students[0].id, uniId: ledger.students[0].uniId, program: "BSCS", year: String(new Date().getFullYear()), cgpa: "3.50" });
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }));
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const cg = parseFloat(f.cgpa);
    if (!(cg >= 0 && cg <= 4)) return toast("warn", "CGPA must be between 0.00 and 4.00");
    setBusy(true);
    const id = newDegreeId();
    const hash = await sha256([id, f.studentId, f.uniId, f.program, f.year, cg.toFixed(2)].join("|"));
    await sleep(900);
    dispatch({
      type: "issue",
      actor: f.uniId,
      degree: { id, studentId: f.studentId, uniId: f.uniId, program: f.program, year: +f.year, cgpa: cg.toFixed(2), hash, status: "valid", txHash: newTx(), timestamp: stamp(), gasUsed: 21000 + Math.floor(Math.random() * 4000), block: ledger.height + 1 },
    });
    setBusy(false);
    setOpen(false);
    toast("ok", `${id} issued & anchored`, `Block #${ledger.height + 1} · ${hash.slice(0, 18)}…`);
  };
  return (
    <>
      <Button icon={FilePlus2} onClick={() => setOpen(true)}>Issue degree</Button>
      <Modal open={open} onClose={() => !busy && setOpen(false)} title="Issue a new degree">
        <form className="space-y-4" onSubmit={submit}>
          <Field label="Student">
            <Select value={f.studentId} onChange={(e) => { const s = ledger.students.find((x) => x.id === e.target.value)!; setF((x) => ({ ...x, studentId: s.id, uniId: s.uniId })); }}>
              {ledger.students.map((s) => <option key={s.id} value={s.id}>{s.id} — {s.name}</option>)}
            </Select>
          </Field>
          <Field label="Issuing university">
            <Select value={f.uniId} onChange={set("uniId")}>
              {ledger.universities.map((u) => <option key={u.id} value={u.id}>{u.id} — {u.name}</option>)}
            </Select>
          </Field>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Program"><Select value={f.program} onChange={set("program")}>{PROGRAMS.map((p) => <option key={p}>{p}</option>)}</Select></Field>
            <Field label="Year"><Input type="number" min={1990} max={2100} value={f.year} onChange={set("year")} required /></Field>
            <Field label="CGPA"><Input type="number" step="0.01" min={0} max={4} value={f.cgpa} onChange={set("cgpa")} required /></Field>
          </div>
          <p className="rounded-xl bg-surface-2 p-3 text-xs text-mute">A SHA-256 fingerprint of these fields is computed in your browser and written to a new block via <span className="font-mono">DegreeContract.issueDegree()</span>.</p>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)} disabled={busy}>Cancel</Button>
            <Button type="submit" disabled={busy} icon={busy ? Loader2 : FilePlus2}>{busy ? "Mining block…" : "Issue & anchor"}</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

/* ---------- pages ---------- */
function Dashboard() {
  const { ledger } = useLedger();
  const v = ledger.verifications;
  const [tick, setTick] = useState(0);
  useEffect(() => { const t = setInterval(() => setTick((x) => x + 1), 2500); return () => clearInterval(t); }, []);
  const tps = useMemo(() => (8 + Math.random() * 6).toFixed(1), [tick]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <PageHeader title="Network overview" sub="Live state of the BlockDegree private chain." actions={<IssueButton />} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Degrees issued" value={ledger.degrees.length} icon={GraduationCap} hint={`${ledger.degrees.filter((d) => d.status === "revoked").length} revoked`} />
        <Stat label="Verifications" value={v.length} icon={ShieldCheck} tone="ok" hint={`${v.filter((x) => x.result === "verified").length} passed`} />
        <Stat label="Security alerts" value={ledger.auditLogs.filter((l) => l.status === "danger").length} icon={ShieldAlert} tone="bad" hint="fraud + unauthorized" />
        <Stat label="Institutions" value={ledger.universities.length + ledger.employers.length} icon={Building2} tone="violet" hint={`${ledger.students.length} students`} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Panel title="Recent chain activity" icon={Activity} pad={false} action={<a href="#/admin/audit" className="text-xs text-cyan hover:underline">Audit log</a>}>
          <LogTable rows={[...ledger.auditLogs].reverse().slice(0, 7)} />
        </Panel>
        <div className="space-y-6">
          <Panel title="Node health" icon={Cpu}>
            <div className="space-y-3 text-sm">
              {[
                ["Block height", `#${ledger.height.toLocaleString()}`],
                ["Throughput", `${tps} tx/s`],
                ["Avg. confirm", "1.2s"],
                ["Consensus", "PBFT · 4 validators"],
                ["Peers", "4 / 4 online"],
              ].map(([k, val]) => (
                <div key={k} className="flex justify-between gap-4"><span className="shrink-0 text-mute">{k}</span><span className="text-right font-mono text-xs">{val}</span></div>
              ))}
            </div>
          </Panel>
          <Panel title="Verification outcomes" icon={ChartColumn}>
            <Bars data={[
              { label: "Verified", value: v.filter((x) => x.result === "verified").length, tone: "ok" },
              { label: "Revoked", value: v.filter((x) => x.result === "revoked").length, tone: "warn" },
              { label: "Fraud", value: v.filter((x) => x.result === "fraud").length, tone: "bad" },
            ]} />
          </Panel>
        </div>
      </div>
    </>
  );
}

function Analytics() {
  const { ledger } = useLedger();
  const byUni = ledger.universities.map((u) => ({ label: u.name, value: ledger.degrees.filter((d) => d.uniId === u.id).length, tone: "cyan" as const }));
  const progs = [...new Set(ledger.degrees.map((d) => d.program))].map((p) => ({ label: p, value: ledger.degrees.filter((d) => d.program === p).length, tone: "violet" as const }));
  const byEmp = ledger.employers.map((e) => ({ label: e.name, value: ledger.verifications.filter((v) => v.empId === e.id).length, tone: "ok" as const }));
  const actions = [...new Set(ledger.auditLogs.map((l) => l.action))].map((a) => ({
    label: a.replace(/_/g, " ").toLowerCase(),
    value: ledger.auditLogs.filter((l) => l.action === a).length,
    tone: (a.includes("FRAUD") || a.includes("UNAUTH") ? "bad" : a.includes("FAIL") || a.includes("REVOK") ? "warn" : "cyan") as "bad" | "warn" | "cyan",
  }));
  const times = ledger.verifications.map((v) => parseFloat(v.responseTime)).filter((n) => !isNaN(n));
  const avg = times.length ? (times.reduce((a, b) => a + b, 0) / times.length).toFixed(2) : "—";
  const cg = ledger.degrees.map((d) => parseFloat(d.cgpa));
  return (
    <>
      <PageHeader title="Analytics" sub="How the network is being used." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Avg. verify time" value={`${avg}s`} icon={Activity} />
        <Stat label="Fraud rate" value={`${Math.round((ledger.verifications.filter((v) => v.result === "fraud").length / Math.max(1, ledger.verifications.length)) * 100)}%`} icon={ShieldAlert} tone="bad" />
        <Stat label="Avg. CGPA on chain" value={(cg.reduce((a, b) => a + b, 0) / Math.max(1, cg.length)).toFixed(2)} icon={GraduationCap} tone="violet" />
        <Stat label="Gas per issuance" value={Math.round(ledger.degrees.reduce((a, d) => a + d.gasUsed, 0) / Math.max(1, ledger.degrees.length)).toLocaleString()} icon={Cpu} tone="warn" />
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Panel title="Degrees by university" icon={Building2}><Bars data={byUni} /></Panel>
        <Panel title="Degrees by program" icon={GraduationCap}><Bars data={progs} /></Panel>
        <Panel title="Verifications by employer" icon={ShieldCheck}><Bars data={byEmp} /></Panel>
        <Panel title="Audit events" icon={ScrollText}><Bars data={actions} /></Panel>
      </div>
    </>
  );
}

function Degrees() {
  const { ledger, dispatch } = useLedger();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [confirm, setConfirm] = useState<string | null>(null);
  const rows = ledger.degrees.filter((d) => {
    const s = lookup.student(ledger, d.studentId)?.name ?? "";
    const hay = `${d.id} ${d.program} ${s} ${lookup.uni(ledger, d.uniId)} ${d.hash}`.toLowerCase();
    return (status === "all" || d.status === status) && hay.includes(q.toLowerCase());
  });
  return (
    <>
      <PageHeader title="Degrees" sub="Every credential on chain. Revocation is permanent and logged." actions={<IssueButton />} />
      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-mute" />
          <Input placeholder="Search ID, student, program, hash…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
        </div>
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-40" aria-label="Filter by status">
          <option value="all">All statuses</option>
          <option value="valid">Valid</option>
          <option value="revoked">Revoked</option>
        </Select>
      </div>
      {rows.length === 0 ? (
        <Panel><p className="py-8 text-center text-sm text-mute">No degrees match.</p></Panel>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {[...rows].reverse().map((d) => (
            <DegreeCard key={d.id} d={d} actions={d.status === "valid" && <Button size="sm" variant="danger" icon={Ban} onClick={() => setConfirm(d.id)}>Revoke</Button>} />
          ))}
        </div>
      )}
      <Modal open={!!confirm} onClose={() => setConfirm(null)} title={`Revoke ${confirm}?`}>
        <p className="text-sm text-ink-2">This calls <span className="font-mono">DegreeContract.revokeDegree()</span>. Employers verifying {confirm} will see it as revoked. This can't be undone.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirm(null)}>Cancel</Button>
          <Button
            variant="danger"
            icon={Ban}
            onClick={() => {
              const d = ledger.degrees.find((x) => x.id === confirm)!;
              dispatch({ type: "revoke", id: d.id, actor: d.uniId });
              toast("warn", `${d.id} revoked`, `DegreeRevoked emitted · ${randHex(16)}`);
              setConfirm(null);
            }}
          >
            Revoke degree
          </Button>
        </div>
      </Modal>
    </>
  );
}

function Institutions() {
  const { ledger } = useLedger();
  const [tab, setTab] = useState<"universities" | "students" | "employers">("universities");
  return (
    <>
      <PageHeader title="Institutions & users" sub="Registered participants and their on-chain roles (AccessContract)." />
      <div className="mb-4 inline-flex rounded-xl border border-line bg-surface p-1">
        {(["universities", "students", "employers"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={cx("rounded-lg px-4 py-1.5 text-sm capitalize transition", tab === t ? "bg-cyan/10 font-semibold text-cyan" : "text-mute hover:text-ink")}>{t}</button>
        ))}
      </div>
      <Panel pad={false}>
        {tab === "universities" && (
          <Table rows={ledger.universities} rowKey={(u) => u.id} cols={[
            { key: "id", head: "ID", cell: (u) => <span className="font-mono text-xs">{u.id}</span> },
            { key: "n", head: "University", cell: (u) => <span className="font-medium">{u.name}</span> },
            { key: "a", head: "Address", cell: (u) => <HashChip value={u.address} label="Address" /> },
            { key: "c", head: "Contact", cell: (u) => <span className="text-mute">{u.contact}</span> },
            { key: "d", head: "Degrees", cell: (u) => <span className="font-mono">{ledger.degrees.filter((d) => d.uniId === u.id).length}</span> },
            { key: "v", head: "Status", cell: (u) => <Badge tone={u.verified ? "ok" : "warn"}>{u.verified ? "accredited" : "pending"}</Badge> },
          ]} />
        )}
        {tab === "students" && (
          <Table rows={ledger.students} rowKey={(s) => s.id} cols={[
            { key: "id", head: "ID", cell: (s) => <span className="font-mono text-xs">{s.id}</span> },
            { key: "n", head: "Student", cell: (s) => <div><div className="font-medium">{s.name}</div><div className="text-xs text-mute">{s.email}</div></div> },
            { key: "u", head: "University", cell: (s) => lookup.uni(ledger, s.uniId) },
            { key: "w", head: "Wallet", cell: (s) => <HashChip value={s.wallet} label="Wallet" /> },
            { key: "d", head: "Degrees", cell: (s) => <span className="font-mono">{ledger.degrees.filter((d) => d.studentId === s.id).length}</span> },
          ]} />
        )}
        {tab === "employers" && (
          <Table rows={ledger.employers} rowKey={(e) => e.id} cols={[
            { key: "id", head: "ID", cell: (e) => <span className="font-mono text-xs">{e.id}</span> },
            { key: "n", head: "Company", cell: (e) => <span className="font-medium">{e.name}</span> },
            { key: "i", head: "Industry", cell: (e) => e.industry },
            { key: "m", head: "HR email", cell: (e) => <span className="text-mute">{e.email}</span> },
            { key: "v", head: "Verifications", cell: (e) => <span className="font-mono">{ledger.verifications.filter((v) => v.empId === e.id).length}</span> },
            { key: "s", head: "Status", cell: (e) => <Badge tone={e.verified ? "ok" : "warn"}>{e.verified ? "verified" : "pending"}</Badge> },
          ]} />
        )}
      </Panel>
    </>
  );
}

function Verifications() {
  const { ledger } = useLedger();
  return (
    <>
      <PageHeader title="Verifications" sub="Every VerifyContract call across the network." />
      <Panel pad={false}>
        <Table rows={[...ledger.verifications].reverse()} rowKey={(v) => v.id} cols={[
          { key: "id", head: "Request", cell: (v) => <span className="font-mono text-xs">{v.id}</span> },
          { key: "d", head: "Degree", cell: (v) => <span className="font-mono text-xs">{v.degreeId}</span> },
          { key: "e", head: "Employer", cell: (v) => lookup.emp(ledger, v.empId) },
          { key: "r", head: "Result", cell: (v) => <StatusBadge s={v.result} /> },
          { key: "t", head: "When", cell: (v) => <span className="whitespace-nowrap text-mute">{v.timestamp}</span> },
          { key: "rt", head: "Time", cell: (v) => <span className="font-mono text-xs">{v.responseTime}</span> },
          { key: "tx", head: "Tx", cell: (v) => <HashChip value={v.txHash} label="Tx hash" /> },
        ]} />
      </Panel>
    </>
  );
}

function Fraud() {
  const { ledger } = useLedger();
  const alerts = [...ledger.auditLogs].reverse().filter((l) => l.status !== "success");
  return (
    <>
      <PageHeader title="Fraud & alerts" sub="Forgery attempts, revoked-degree hits and unauthorized access." />
      <div className="grid gap-4 md:grid-cols-2">
        {alerts.map((l) => (
          <div key={l.id} className={cx("rounded-2xl border p-5", l.status === "danger" ? "border-bad/30 bg-bad/5" : "border-warn/30 bg-warn/5")}>
            <div className="flex items-center gap-2">
              <ShieldAlert className={cx("size-5", l.status === "danger" ? "text-bad" : "text-warn")} />
              <span className="font-semibold">{l.action.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase())}</span>
              <span className="ml-auto"><Badge tone={l.status === "danger" ? "bad" : "warn"}>{l.status === "danger" ? "critical" : "warning"}</Badge></span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div><div className="text-[10.5px] uppercase tracking-wider text-mute">Target</div><div className="break-all font-mono">{l.target}</div></div>
              <div><div className="text-[10.5px] uppercase tracking-wider text-mute">Actor</div><div>{lookup.actor(ledger, l.actor)}</div></div>
            </div>
            <div className="mt-3 text-xs text-mute">{l.id} · {l.timestamp}</div>
          </div>
        ))}
      </div>
    </>
  );
}

function Audit() {
  const { ledger } = useLedger();
  const [action, setAction] = useState("all");
  const [status, setStatus] = useState("all");
  const actions = [...new Set(ledger.auditLogs.map((l) => l.action))];
  const rows = [...ledger.auditLogs].reverse().filter((l) => (action === "all" || l.action === action) && (status === "all" || l.status === status));
  return (
    <>
      <PageHeader
        title="Audit logs"
        sub="Immutable record of every action on the network."
        actions={<Button variant="outline" icon={Download} onClick={() => download(`audit-log-${Date.now()}.csv`, toCSV(rows as unknown as Record<string, unknown>[]), "text/csv")}>Export CSV</Button>}
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <Select value={action} onChange={(e) => setAction(e.target.value)} className="w-56" aria-label="Filter by action">
          <option value="all">All actions</option>
          {actions.map((a) => <option key={a} value={a}>{a.replace(/_/g, " ")}</option>)}
        </Select>
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-40" aria-label="Filter by status">
          <option value="all">All statuses</option>
          <option value="success">Success</option>
          <option value="warning">Warning</option>
          <option value="danger">Danger</option>
        </Select>
      </div>
      <Panel pad={false}><LogTable rows={rows} /></Panel>
    </>
  );
}

function Contracts() {
  const { ledger } = useLedger();
  const [open, setOpen] = useState<string | null>(null);
  return (
    <>
      <PageHeader title="Smart contracts" sub="Deployed Solidity contracts that run the network." />
      <div className="grid gap-4 lg:grid-cols-3">
        {ledger.contracts.map((c) => (
          <div key={c.name} className="theme-fade flex flex-col rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-center gap-2">
              <FileCode2 className="size-5 text-violet" />
              <span className="font-mono font-semibold">{c.name}</span>
              <span className="ml-auto"><Badge tone="ok">active</Badge></span>
            </div>
            <p className="mt-2 flex-1 text-sm text-mute">{c.purpose}</p>
            <div className="mt-4 space-y-2 text-xs">
              <HashChip value={c.address} label="Contract address" />
              <div className="flex justify-between text-mute"><span>Last tx {c.lastTx}</span><span>{c.calls} calls</span></div>
            </div>
            <Button size="sm" variant="outline" className="mt-4" icon={FileCode2} onClick={() => setOpen(c.name)}>View source</Button>
          </div>
        ))}
      </div>
      <Modal open={!!open} onClose={() => setOpen(null)} title={`${open}.sol`} wide>
        <pre className="overflow-x-auto rounded-xl bg-bg p-4 font-mono text-xs leading-relaxed text-ink-2 scroll-thin">{open && ABI[open]}</pre>
      </Modal>
    </>
  );
}

function Reports() {
  const { ledger } = useLedger();
  const toast = useToast();
  const [type, setType] = useState("Full audit report");
  const generate = () => {
    const line = "=".repeat(60);
    const sec = (t: string, rows: string[]) => [`\n${t}`, "-".repeat(t.length), ...rows].join("\n");
    const parts = [
      `BLOCKDEGREE — ${type.toUpperCase()}`, line, `Generated: ${stamp()}`, `Block height: #${ledger.height}`,
    ];
    if (type === "Full audit report" || type === "Degree issuance report")
      parts.push(sec("DEGREES", ledger.degrees.map((d) => `${d.id}  ${d.program.padEnd(5)}  ${d.year}  ${d.status.padEnd(7)}  ${lookup.student(ledger, d.studentId)?.name}  @ ${lookup.uni(ledger, d.uniId)}`)));
    if (type === "Full audit report" || type === "Verification summary")
      parts.push(sec("VERIFICATIONS", ledger.verifications.map((v) => `${v.id}  ${v.degreeId.padEnd(8)}  ${v.result.padEnd(8)}  ${lookup.emp(ledger, v.empId)}  ${v.timestamp}`)));
    if (type === "Full audit report" || type === "Fraud incident report")
      parts.push(sec("INCIDENTS", ledger.auditLogs.filter((l) => l.status !== "success").map((l) => `${l.id}  ${l.action.padEnd(20)}  ${l.target.padEnd(8)}  ${l.actor}  ${l.timestamp}`)));
    if (type === "Full audit report")
      parts.push(sec("AUDIT LOG", ledger.auditLogs.map((l) => `${l.id}  ${l.action.padEnd(20)}  ${l.status.padEnd(7)}  ${l.target}  ${l.timestamp}`)));
    download(`blockdegree-${type.toLowerCase().replace(/\s+/g, "-")}.txt`, parts.join("\n") + "\n");
    toast("ok", "Report downloaded", type);
  };
  return (
    <>
      <PageHeader title="Reports" sub="Generate a plain-text report straight from the ledger." />
      <Panel title="Generate report" icon={FileText} className="max-w-xl">
        <div className="space-y-4">
          <Field label="Report type">
            <Select value={type} onChange={(e) => setType(e.target.value)}>
              {["Full audit report", "Degree issuance report", "Verification summary", "Fraud incident report"].map((t) => <option key={t}>{t}</option>)}
            </Select>
          </Field>
          <Button icon={Download} onClick={generate} className="w-full">Generate & download</Button>
        </div>
      </Panel>
    </>
  );
}

function SettingsPage() {
  const { dispatch } = useLedger();
  const toast = useToast();
  return (
    <>
      <PageHeader title="Network settings" sub="Configuration of the private chain this demo simulates." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Chain configuration" icon={Settings}>
          <div className="space-y-3 text-sm">
            {[
              ["Network", "Private (Hyperledger-style permissioned)"],
              ["Consensus", "PBFT"],
              ["Block time", "5s"],
              ["Max tx / block", "100"],
              ["Hash algorithm", "SHA-256"],
              ["Validators", "Iqra University, FAST-NUCES, HEC, Admin"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4"><span className="text-mute">{k}</span><span className="text-right font-mono text-xs">{v}</span></div>
            ))}
          </div>
        </Panel>
        <Panel title="Demo data" icon={Users}>
          <p className="text-sm text-mute">Everything you issue, revoke or verify is saved in this browser. Reset to put the ledger back to its original state.</p>
          <Button variant="danger" icon={RotateCcw} className="mt-4" onClick={() => { dispatch({ type: "reset" }); toast("info", "Ledger reset to genesis data"); }}>Reset ledger</Button>
        </Panel>
      </div>
    </>
  );
}
