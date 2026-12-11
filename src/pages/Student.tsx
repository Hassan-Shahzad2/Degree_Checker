import { useMemo, useState } from "react";
import { Activity, Award, Bell, FilePlus2, History, LayoutDashboard, Link2, Mail, Receipt, Send, ShieldCheck, Wallet } from "lucide-react";
import { Shell, type NavItem } from "../Shell";
import { DegreeCard } from "../DegreeCard";
import { useLedger, useToast } from "../store";
import { PROGRAMS } from "../data";
import { lookup, randHex, stamp } from "../lib";
import { Badge, Button, Field, HashChip, Input, Modal, PageHeader, Panel, Select, Stat, StatusBadge, Table } from "../ui";

const ME = "STU001";

const nav: NavItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "degrees", label: "My Degrees", icon: Award },
  { id: "share", label: "Share Credential", icon: Send },
  { id: "history", label: "Verification History", icon: History },
  { id: "activity", label: "Transactions", icon: Receipt },
];

export default function Student({ page }: { page: string }) {
  const { ledger } = useLedger();
  const me = lookup.student(ledger, ME)!;
  const p = nav.some((n) => n.id === page) ? page : "overview";
  return (
    <Shell role="student" roleLabel="Student" base="student" nav={nav} page={p} user={{ name: me.name, sub: `Reg. ${me.regNo} · ${lookup.uni(ledger, me.uniId)}` }}>
      {p === "overview" && <Overview />}
      {p === "degrees" && <Degrees />}
      {p === "share" && <Share />}
      {p === "history" && <HistoryPage />}
      {p === "activity" && <ActivityPage />}
    </Shell>
  );
}

function useMine() {
  const { ledger } = useLedger();
  return useMemo(() => {
    const degrees = ledger.degrees.filter((d) => d.studentId === ME);
    const ids = new Set(degrees.map((d) => d.id));
    const checks = ledger.verifications.filter((v) => ids.has(v.degreeId));
    const logs = ledger.auditLogs.filter((l) => ids.has(l.target));
    return { degrees, checks, logs };
  }, [ledger]);
}

function RequestButton() {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [program, setProgram] = useState("BSCS");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  return (
    <>
      <Button icon={FilePlus2} onClick={() => setOpen(true)}>Request degree</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Request a degree attestation">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setOpen(false);
            toast("info", "Request sent to the registrar", `Tx ${randHex(16)} · pending university signature`);
          }}
        >
          <Field label="Program">
            <Select value={program} onChange={(e) => setProgram(e.target.value)}>
              {PROGRAMS.map((p) => <option key={p}>{p}</option>)}
            </Select>
          </Field>
          <Field label="Graduation year">
            <Input type="number" min={1990} max={2100} value={year} onChange={(e) => setYear(e.target.value)} required />
          </Field>
          <p className="rounded-xl bg-surface-2 p-3 text-xs text-mute">The university registrar reviews the request and signs the issuance transaction. It appears under My Degrees once it's mined.</p>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" icon={Send}>Submit request</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

function Overview() {
  const { ledger } = useLedger();
  const me = lookup.student(ledger, ME)!;
  const { degrees, checks, logs } = useMine();
  return (
    <>
      <PageHeader title={`Welcome back, ${me.name.split(" ").slice(-2, -1)[0] ?? me.name}`} sub="Your credentials, secured on the BlockDegree private chain." actions={<RequestButton />} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Degrees on chain" value={degrees.length} icon={Award} />
        <Stat label="Valid credentials" value={degrees.filter((d) => d.status === "valid").length} icon={ShieldCheck} tone="ok" />
        <Stat label="Times verified" value={checks.length} icon={History} tone="violet" />
        <Stat label="Chain events" value={logs.length} icon={Activity} tone="warn" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="grid content-start items-start gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {degrees.map((d) => <DegreeCard key={d.id} d={d} compact />)}
        </div>
        <div className="space-y-6">
          <Panel title="Wallet" icon={Wallet}>
            <div className="space-y-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-mute">Address</span><HashChip value={me.wallet} label="Wallet address" /></div>
              <div className="flex justify-between"><span className="text-mute">Email</span><span className="truncate pl-4">{me.email}</span></div>
              <div className="flex justify-between"><span className="text-mute">Enrolled</span><span>{me.enrolled}</span></div>
            </div>
          </Panel>
          <Panel title="Recent activity" icon={Bell}>
            <ol className="space-y-4">
              {[...logs].reverse().slice(0, 5).map((l) => (
                <li key={l.id} className="flex gap-3">
                  <span className={`mt-1.5 size-2 shrink-0 rounded-full ${l.status === "success" ? "bg-ok" : l.status === "warning" ? "bg-warn" : "bg-bad"}`} />
                  <div className="min-w-0 text-sm">
                    <div className="font-medium">{l.action.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase())}</div>
                    <div className="text-xs text-mute">{l.target} · {lookup.actor(ledger, l.actor)} · {l.timestamp}</div>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </>
  );
}

function Degrees() {
  const { degrees } = useMine();
  return (
    <>
      <PageHeader title="My Degrees" sub="Every credential issued to your wallet, with its on-chain fingerprint." actions={<RequestButton />} />
      <div className="grid gap-5 md:grid-cols-2">
        {degrees.map((d) => (
          <DegreeCard key={d.id} d={d} actions={d.status === "valid" && <a href={`#/student/share?d=${d.id}`}><Button size="sm" variant="outline" icon={Link2}>Share</Button></a>} />
        ))}
      </div>
    </>
  );
}

function Share() {
  const toast = useToast();
  const { ledger } = useLedger();
  const { degrees } = useMine();
  const valid = degrees.filter((d) => d.status === "valid");
  const preset = new URLSearchParams(location.hash.split("?")[1] ?? "").get("d");
  const [sel, setSel] = useState(valid.find((d) => d.id === preset)?.id ?? valid[0]?.id ?? "");
  const [email, setEmail] = useState("");
  const d = ledger.degrees.find((x) => x.id === sel);
  const link = `${location.origin}${location.pathname}#/employer/verify?q=${sel}`;
  const me = lookup.student(ledger, ME)!;

  const subject = `Degree verification — ${me.name} (${d?.program ?? ""})`;
  const body = `Hello,\n\nYou can verify my ${d?.program} degree from ${d ? lookup.uni(ledger, d.uniId) : ""} on the BlockDegree chain:\n${link}\n\nDegree ID: ${sel}\nSHA-256: ${d?.hash}\n\nRegards,\n${me.name}`;

  return (
    <>
      <PageHeader title="Share a credential" sub="Send an employer a link that verifies your degree against the chain in one click." />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <Panel title="Share details" icon={Send}>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!/^\S+@\S+\.\S+$/.test(email)) return toast("warn", "Enter a valid employer email");
              location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
              toast("ok", "Opening your email app", `Verification link for ${sel} → ${email}`);
            }}
          >
            <Field label="Degree">
              <Select value={sel} onChange={(e) => setSel(e.target.value)}>
                {valid.map((x) => <option key={x.id} value={x.id}>{x.id} — {x.program} ({x.year})</option>)}
              </Select>
            </Field>
            <Field label="Employer email">
              <Input type="email" placeholder="hr@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Button type="submit" icon={Mail} className="w-full">Email verification link</Button>
          </form>
        </Panel>
        <Panel title="Verification link" icon={Link2}>
          {d ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-dashed border-cyan/40 bg-cyan/5 p-4">
                <div className="text-[11px] uppercase tracking-wider text-mute">Anyone with this link can verify</div>
                <div className="mt-2"><HashChip value={link} full label="Link" /></div>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-mute">Degree hash <HashChip value={d.hash} label="Degree hash" /></div>
              <a href={`#/employer/verify?q=${sel}`} className="inline-flex text-sm font-medium text-cyan hover:underline">Preview what the employer sees →</a>
            </div>
          ) : (
            <p className="text-sm text-mute">You have no valid degree to share.</p>
          )}
        </Panel>
      </div>
    </>
  );
}

function HistoryPage() {
  const { ledger } = useLedger();
  const { checks } = useMine();
  return (
    <>
      <PageHeader title="Verification history" sub="Every time an employer checked one of your degrees." />
      <Panel pad={false}>
        <Table
          rows={[...checks].reverse()}
          rowKey={(v) => v.id}
          empty="No employer has verified your degrees yet."
          cols={[
            { key: "id", head: "Request", cell: (v) => <span className="font-mono text-xs">{v.id}</span> },
            { key: "deg", head: "Degree", cell: (v) => <span className="font-mono text-xs">{v.degreeId}</span> },
            { key: "emp", head: "Employer", cell: (v) => lookup.emp(ledger, v.empId) },
            { key: "res", head: "Result", cell: (v) => <StatusBadge s={v.result} /> },
            { key: "t", head: "When", cell: (v) => <span className="text-mute">{v.timestamp}</span> },
            { key: "tx", head: "Tx", cell: (v) => <HashChip value={v.txHash} label="Tx hash" /> },
          ]}
        />
      </Panel>
    </>
  );
}

function ActivityPage() {
  const { ledger } = useLedger();
  const { logs } = useMine();
  return (
    <>
      <PageHeader title="Transactions" sub={`On-chain events touching your degrees · last refreshed ${stamp()}`} />
      <Panel pad={false}>
        <Table
          rows={[...logs].reverse()}
          rowKey={(l) => l.id}
          cols={[
            { key: "id", head: "Log", cell: (l) => <span className="font-mono text-xs">{l.id}</span> },
            { key: "a", head: "Event", cell: (l) => <Badge tone={l.status === "success" ? "cyan" : l.status === "warning" ? "warn" : "bad"}>{l.action.replace(/_/g, " ")}</Badge> },
            { key: "t", head: "Degree", cell: (l) => <span className="font-mono text-xs">{l.target}</span> },
            { key: "by", head: "By", cell: (l) => lookup.actor(ledger, l.actor) },
            { key: "ts", head: "When", cell: (l) => <span className="text-mute">{l.timestamp}</span> },
            { key: "tt", head: "Confirm", cell: (l) => <span className="font-mono text-xs">{l.txTime}</span> },
          ]}
        />
      </Panel>
    </>
  );
}
