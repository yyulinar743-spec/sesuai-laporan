import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ACTORS, ROLE_LABEL, STATUS, type Status } from "@/lib/vk/engine";
import { useStore } from "@/lib/vk/store";

export function DemoBanner() {
  return (
    <div className="print:hidden bg-demo text-demo-foreground px-4 py-2 text-center text-xs font-semibold tracking-wide sm:text-sm">
      MODE DEMO — bukan sertifikat keaslian. Seluruh data fiktif.
    </div>
  );
}

export function RolePicker() {
  const { actor, setActorId } = useStore();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="hidden text-muted-foreground sm:inline">Peran:</span>
      <select
        value={actor.id}
        onChange={(e) => setActorId(e.target.value)}
        className="rounded-md border border-input bg-card px-2 py-1.5 text-sm text-foreground"
      >
        {ACTORS.map((a) => (
          <option key={a.id} value={a.id}>
            {ROLE_LABEL[a.role]} — {a.name} ({a.id})
          </option>
        ))}
      </select>
    </label>
  );
}

const nav = [
  { to: "/", label: "Beranda" },
  { to: "/batches", label: "Batch" },
  { to: "/ledger", label: "Ledger" },
  { to: "/uji", label: "Uji" },
  { to: "/pengetahuan", label: "Pengetahuan" },
  { to: "/tentang", label: "Tentang" },
  { to: "/laporan", label: "Laporan" },
  { to: "/presentasi", label: "Presentasi" },
  { to: "/demo", label: "Demo" },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <DemoBanner />
      <header data-print-hide className="border-b border-border bg-card/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-primary font-display text-lg text-primary-foreground">V</span>
            <span className="font-display text-xl text-foreground">VerifiKelapa</span>
          </Link>
          <nav className="order-3 flex w-full flex-wrap gap-1" aria-label="Menu utama">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
                activeProps={{ className: "bg-secondary text-foreground font-semibold" }}
                activeOptions={{ exact: true }}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex flex-wrap items-center gap-3"><Link to="/pengaturan" className="text-xs text-muted-foreground underline">Pengaturan</Link><RolePicker /></div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      <footer data-print-hide className="mx-auto max-w-6xl px-4 pb-8 text-xs text-muted-foreground">
        Prototipe tugas UTS Praktikum — AI berbasis aturan dan ledger simulasi. Hasil AI hanya indikasi, bukan keputusan final.
      </footer>
    </div>
  );
}

const tone: Record<Status, string> = {
  [STATUS.INCOMPLETE]: "bg-muted text-muted-foreground",
  [STATUS.REVIEW]: "bg-destructive/15 text-destructive",
  [STATUS.WAITING]: "bg-caramel/20 text-caramel-deep",
  [STATUS.UNVERIFIED]: "bg-secondary text-secondary-foreground",
  [STATUS.VERIFIED]: "bg-leaf/15 text-leaf",
};

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${tone[status]}`}>{status}</span>;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-xl border border-border bg-card p-4 shadow-warm sm:p-5 ${className}`}>{children}</section>;
}

export function short(h: string, n = 12) {
  return h.slice(0, n) + "…";
}
