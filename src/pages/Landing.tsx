import { motion } from "motion/react";
import { ArrowRight, Building2, FileCheck2, Fingerprint, GraduationCap, Landmark, Search, ShieldCheck, UserCog, type LucideIcon } from "lucide-react";
import { Logo, ThemeToggle } from "../Shell";
import { useLedger } from "../store";
import { short } from "../lib";

const roles: { href: string; icon: LucideIcon; title: string; body: string; tag: string; tone: string }[] = [
  { href: "#/student", icon: GraduationCap, title: "Student Portal", body: "See your on-chain degrees and share a verifiable credential with any employer.", tag: "Student", tone: "from-cyan/25 to-cyan/0 text-cyan" },
  { href: "#/employer", icon: Building2, title: "Employer Portal", body: "Verify a degree in about a second, run batch checks and catch forgeries.", tag: "Employer", tone: "from-violet/25 to-violet/0 text-violet" },
  { href: "#/admin", icon: UserCog, title: "Super Admin", body: "Issue and revoke degrees, watch audit trails, fraud alerts and contracts.", tag: "Password protected", tone: "from-warn/25 to-warn/0 text-warn" },
];

const steps: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: Landmark, title: "University issues", body: "The registrar issues a degree through DegreeContract." },
  { icon: Fingerprint, title: "Hash is anchored", body: "A SHA-256 fingerprint of the record is written to a new block." },
  { icon: Search, title: "Employer verifies", body: "VerifyContract recomputes the hash and checks the revocation registry." },
  { icon: ShieldCheck, title: "Fraud is flagged", body: "Mismatches emit FraudDetected and land in the audit log." },
];

function ChainVisual() {
  const { ledger } = useLedger();
  const last = ledger.degrees.slice(-4);
  return (
    <div className="relative mx-auto mt-14 max-w-4xl">
      <svg className="absolute left-0 top-1/2 hidden h-2 w-full -translate-y-1/2 md:block" preserveAspectRatio="none" viewBox="0 0 100 2">
        <line x1="0" y1="1" x2="100" y2="1" stroke="var(--cyan)" strokeWidth="0.4" className="chain-flow" opacity="0.6" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="relative grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-6">
        {last.map((d, i) => (
          <motion.div
            key={d.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.12 }}
            className="theme-fade rounded-2xl border border-line bg-surface/90 p-4 text-left shadow-xl shadow-black/5 backdrop-blur"
          >
            <div className="flex items-center justify-between font-mono text-[10px] text-mute">
              <span>BLOCK #{d.block}</span>
              <span className={d.status === "valid" ? "text-ok" : "text-warn"}>●</span>
            </div>
            <div className="mt-2 font-semibold">{d.program}</div>
            <div className="text-xs text-mute">{d.id}</div>
            <div className="mt-3 truncate font-mono text-[10px] text-cyan">{short(d.hash, 8, 4)}</div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default function Landing() {
  const { ledger } = useLedger();
  const stats = [
    { k: "Degrees on chain", v: ledger.degrees.length },
    { k: "Verifications", v: ledger.verifications.length },
    { k: "Fraud caught", v: ledger.verifications.filter((v) => v.result === "fraud").length },
    { k: "Avg. response", v: "1.0s" },
    { k: "Block height", v: ledger.height.toLocaleString() },
  ];
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -left-40 top-20 size-[480px] rounded-full bg-cyan/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 top-0 size-[480px] rounded-full bg-violet/10 blur-[120px]" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <ThemeToggle />
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 pb-16 pt-10 text-center sm:pt-16">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan/25 bg-cyan/5 px-3 py-1 font-mono text-[11px] font-medium tracking-wider text-cyan">
            <FileCheck2 className="size-3.5" /> PRIVATE BLOCKCHAIN · DEGREE ATTESTATION
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
            Degrees that <span className="glow-text">can't be faked.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ink-2 sm:text-lg">
            Universities issue tamper-proof credentials. Employers verify them instantly against the chain, with no phone calls,
            no paperwork and no middlemen.
          </p>
        </motion.div>

        <ChainVisual />

        <div className="mx-auto mt-14 grid max-w-5xl gap-4 text-left md:grid-cols-3">
          {roles.map((r, i) => (
            <motion.a
              key={r.title}
              href={r.href}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.08 }}
              whileHover={{ y: -4 }}
              className="theme-fade group relative overflow-hidden rounded-2xl border border-line bg-surface p-6 transition hover:border-cyan/50 hover:shadow-2xl hover:shadow-cyan/10"
            >
              <div className={`absolute inset-x-0 top-0 h-28 bg-gradient-to-b ${r.tone.split(" ").slice(0, 2).join(" ")}`} />
              <div className={`relative grid size-12 place-items-center rounded-xl border border-line bg-surface ${r.tone.split(" ")[2]}`}>
                <r.icon className="size-6" />
              </div>
              <h3 className="relative mt-5 text-lg font-bold">{r.title}</h3>
              <p className="relative mt-1.5 text-sm leading-relaxed text-mute">{r.body}</p>
              <div className="relative mt-5 flex items-center justify-between">
                <span className="font-mono text-[10.5px] uppercase tracking-wider text-mute">{r.tag}</span>
                <ArrowRight className="size-4 text-mute transition group-hover:translate-x-1 group-hover:text-cyan" />
              </div>
            </motion.a>
          ))}
        </div>

        <div className="theme-fade mx-auto mt-6 grid max-w-5xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-5">
          {stats.map((s) => (
            <div key={s.k} className="bg-surface px-4 py-4">
              <div className="font-mono text-xl font-bold text-cyan">{s.v}</div>
              <div className="mt-0.5 text-[11px] text-mute">{s.k}</div>
            </div>
          ))}
        </div>

        <section className="mx-auto mt-24 max-w-5xl">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">How it works</h2>
          <p className="mt-2 text-sm text-mute">Three smart contracts and one SHA-256 fingerprint per degree.</p>
          <div className="mt-10 grid gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <div key={s.title} className="theme-fade relative rounded-2xl border border-line bg-surface p-5">
                <span className="absolute right-4 top-4 font-mono text-xs text-mute">0{i + 1}</span>
                <s.icon className="size-6 text-cyan" />
                <h3 className="mt-4 font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-mute">{s.body}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-line py-6 text-center text-xs text-mute">
        Iqra University · Blockchain Security CCP · Built by{" "}
        <a className="text-ink-2 underline-offset-4 hover:text-cyan hover:underline" href="https://github.com/Hassan-Shahzad2" target="_blank" rel="noreferrer">
          Muhammad Hassan Shahzad
        </a>
      </footer>
    </div>
  );
}
