import type { ReactNode } from "react";
import { motion } from "motion/react";
import { GraduationCap, ShieldCheck, ShieldOff } from "lucide-react";
import type { Degree } from "./data";
import { cx, lookup } from "./lib";
import { useLedger } from "./store";
import { HashChip, StatusBadge } from "./ui";

export function DegreeCard({ d, actions, compact }: { d: Degree; actions?: ReactNode; compact?: boolean }) {
  const { ledger } = useLedger();
  const student = lookup.student(ledger, d.studentId);
  const valid = d.status === "valid";
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cx(
        "theme-fade relative overflow-hidden rounded-2xl border bg-surface p-5",
        valid ? "border-line" : "border-warn/30",
      )}
    >
      <div className={cx("pointer-events-none absolute -right-16 -top-16 size-44 rounded-full blur-3xl", valid ? "bg-cyan/10" : "bg-warn/10")} />
      <div className="relative flex items-start gap-4">
        <div className={cx("grid size-12 shrink-0 place-items-center rounded-xl", valid ? "bg-gradient-to-br from-cyan/20 to-violet/20 text-cyan" : "bg-warn/10 text-warn")}>
          <GraduationCap className="size-6" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-lg font-bold tracking-tight">{d.program}</h4>
            <StatusBadge s={d.status} />
          </div>
          <p className="text-sm text-ink-2">{lookup.uni(ledger, d.uniId)}</p>
          {!compact && student && <p className="mt-0.5 text-xs text-mute">{student.name} · Reg. {student.regNo}</p>}
        </div>
        <span className="font-mono text-xs text-mute">{d.id}</span>
      </div>

      <dl className="relative mt-5 grid grid-cols-3 gap-3 text-sm">
        {[
          ["Year", d.year],
          ["CGPA", d.cgpa],
          ["Block", `#${d.block}`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl bg-surface-2/70 px-3 py-2">
            <dt className="text-[10.5px] uppercase tracking-wider text-mute">{k}</dt>
            <dd className="font-mono font-semibold">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="relative mt-4 space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-mute">
          <span className="w-16">SHA-256</span>
          <HashChip value={d.hash} label="Degree hash" />
        </div>
        {!compact && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-mute">
            <span className="w-16">Tx</span>
            <HashChip value={d.txHash} label="Transaction hash" />
            <span className="ml-auto">{d.timestamp}</span>
          </div>
        )}
      </div>

      <div className="relative mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4 text-xs">
        {valid ? (
          <span className="flex items-center gap-1.5 text-ok"><ShieldCheck className="size-4" /> Anchored & verifiable</span>
        ) : (
          <span className="flex items-center gap-1.5 text-warn"><ShieldOff className="size-4" /> Revoked by issuer</span>
        )}
        <div className="ml-auto flex flex-wrap gap-2">{actions}</div>
      </div>
    </motion.article>
  );
}
