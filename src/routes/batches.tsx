import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Card, Shell, StatusBadge } from "@/components/vk/Shell";
import {
  addDistribution,
  approveBatch,
  COLOR_THRESHOLD,
  hashText,
  REFERENCE_RGB,
  registerBatch,
  reviewBatch,
  submitLabReport,
  type Batch,
  type BatchInput,
} from "@/lib/vk/engine";
import { useStore } from "@/lib/vk/store";

export const Route = createFileRoute("/batches")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Daftar Batch — VerifiKelapa" },
      { name: "description", content: "Daftarkan dan periksa batch gula kelapa: AI berbasis aturan, pengesahan komunitas, dan laporan laboratorium." },
      { property: "og:title", content: "Daftar Batch — VerifiKelapa" },
      { property: "og:description", content: "Pendaftaran dan pemeriksaan batch gula kelapa (mode demo)." },
    ],
  }),
  component: Index,
});

const btn = "rounded-md px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-50";
const btnPrimary = `${btn} bg-primary text-primary-foreground hover:bg-primary/90`;
const btnSoft = `${btn} border border-input bg-card text-foreground hover:bg-secondary`;
const field = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm";

function Index() {
  const { state } = useStore();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const batches = Object.values(state.batches).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <Shell>
      <div className="mb-6">
        <h1 className="text-3xl text-foreground sm:text-4xl">Verifikasi gula kelapa</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Pilih peran di kanan atas. AI hanya memberi indikasi; keputusan diambil pemeriksa, pengesah komunitas, dan laboratorium.
        </p>
      </div>
      {msg && (
        <div className={`mb-4 rounded-md border px-4 py-3 text-sm ${msg.ok ? "border-leaf/40 bg-leaf/10 text-leaf" : "border-destructive/40 bg-destructive/10 text-destructive"}`}>
          {msg.text}
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
        <RegisterForm onResult={setMsg} />
        <div className="space-y-4">
          <h2 className="text-xl">Batch tercatat ({batches.length})</h2>
          {batches.map((b) => (
            <BatchCard key={b.batchId} b={b} onResult={setMsg} />
          ))}
          {state.rejected.length > 0 && (
            <Card>
              <h3 className="text-base">Ditolak (tidak masuk ledger)</h3>
              <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                {state.rejected.slice(0, 5).map((r, i) => (
                  <li key={i}>
                    {r.input.batchId || "(tanpa ID)"} — {r.reason} — oleh {r.by}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </Shell>
  );
}

async function averageColor(file: File): Promise<[number, number, number]> {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
   if (!ctx) { URL.revokeObjectURL(url); throw new Error("Canvas nedostupné"); }
  ctx.drawImage(img, 0, 0, 64, 64);
  const d = ctx.getImageData(0, 0, 64, 64).data;
  let r = 0, g = 0, b = 0;
  for (let i = 0; i < d.length; i += 4) {
    r += (d[i] ?? 0); g += (d[i + 1] ?? 0); b += (d[i + 2] ?? 0);
  }
  const n = d.length / 4;
  URL.revokeObjectURL(url);
  return [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
}

const toHex = (c: [number, number, number]) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
const fromHex = (h: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];

function RegisterForm({ onResult }: { onResult: (m: { ok: boolean; text: string }) => void }) {
  const { run, actor, colorConfig } = useStore();
  const empty = {
    batchId: "", product: "Gula kelapa cetak", producerName: actor.role === "PRODUSEN" ? actor.name : "", producerId: actor.role === "PRODUSEN" ? actor.id : "",
    productionDate: "", distributionDate: "", origin: "", ingredients: "Nira kelapa", compositionClaim: false, docProducerName: "",
  };
  const [f, setF] = useState(empty);
  const [rgb, setRgb] = useState<[number, number, number] | null>(null);
  const [file, setFile] = useState<{ name: string; hash: string } | null>(null);
  const [photoName, setPhotoName] = useState("");
  const set = (k: keyof typeof f, v: string | boolean) => setF((p) => ({ ...p, [k]: v }));

  const onPhoto = async (fl?: File) => {
    if (!fl) return;
    setPhotoName(fl.name);
    try { setRgb(await averageColor(fl)); } catch { setRgb(null); }
  };
  const onDoc = async (fl?: File) => {
    if (!fl) return;
    const buf = await fl.arrayBuffer();
    const { sha256 } = await import("js-sha256");
    setFile({ name: fl.name, hash: sha256(buf) });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const input: BatchInput = {
      ...f,
      distributionDate: f.distributionDate || undefined,
      docProducerName: f.docProducerName || undefined,
      photoRgb: rgb,
      fileName: file?.name,
      fileHash: file?.hash ?? (f.batchId ? hashText(`metadata:${f.batchId}`) : undefined),
    };
    const r = run((s, a) => registerBatch(s, a, input, undefined, colorConfig));
    onResult({ ok: r.ok, text: r.message });
    if (r.ok) { setF(empty); setRgb(null); setFile(null); setPhotoName(""); }
  };

  const disabled = actor.role !== "PRODUSEN";

  return (
    <Card>
      <h2 className="text-xl">Daftarkan batch</h2>
      {disabled && <p className="mt-1 text-xs text-destructive">Hanya peran Produsen yang boleh mendaftarkan batch. Anda tetap bisa mencoba untuk melihat penolakan.</p>}
      <form onSubmit={submit} className="mt-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <L label="ID batch"><input className={field} value={f.batchId} onChange={(e) => set("batchId", e.target.value)} placeholder="GK-2026-002" /></L>
          <L label="Produk"><input className={field} value={f.product} onChange={(e) => set("product", e.target.value)} /></L>
          <L label="Nama produsen"><input className={field} value={f.producerName} onChange={(e) => set("producerName", e.target.value)} /></L>
          <L label="ID produsen"><input className={field} value={f.producerId} onChange={(e) => set("producerId", e.target.value)} /></L>
          <L label="Tanggal produksi"><input type="date" className={field} value={f.productionDate} onChange={(e) => set("productionDate", e.target.value)} /></L>
          <L label="Tanggal distribusi (opsional)"><input type="date" className={field} value={f.distributionDate} onChange={(e) => set("distributionDate", e.target.value)} /></L>
        </div>
        <L label="Asal produksi"><input className={field} value={f.origin} onChange={(e) => set("origin", e.target.value)} placeholder="Desa, Kabupaten" /></L>
        <L label="Bahan"><input className={field} value={f.ingredients} onChange={(e) => set("ingredients", e.target.value)} /></L>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={f.compositionClaim} onChange={(e) => set("compositionClaim", e.target.checked)} />
          Klaim bebas campuran (butuh laporan lab)
        </label>
        <L label="Nama produsen pada dokumen asal-usul"><input className={field} value={f.docProducerName} onChange={(e) => set("docProducerName", e.target.value)} placeholder="Kosongkan jika sama" /></L>
        <L label="Foto produk (untuk analisis warna)">
          <input type="file" accept="image/*" className="text-sm" onChange={(e) => onPhoto(e.target.files?.[0])} />
        </L>
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span>Warna rata-rata:</span>
          <input type="color" value={rgb ? toHex(rgb) : toHex(REFERENCE_RGB)} onChange={(e) => setRgb(fromHex(e.target.value))} className="h-7 w-10 rounded border border-input" />
          <span>{rgb ? `RGB(${rgb.join(", ")})${photoName ? " dari " + photoName : " (manual)"}` : "belum ada"}</span>
          <span className="flex items-center gap-1">rujukan <span className="inline-block h-4 w-4 rounded-full border border-border" style={{ background: toHex(REFERENCE_RGB) }} /> ambang {COLOR_THRESHOLD}</span>
        </div>
        <L label="Dokumen asal-usul (di-hash SHA-256)">
          <input type="file" className="text-sm" onChange={(e) => onDoc(e.target.files?.[0])} />
        </L>
        {file && <p className="break-all font-mono text-[11px] text-muted-foreground">{file.name}: {file.hash}</p>}
        <Button type="submit" className={`${btnPrimary} w-full py-2`}>Daftarkan & analisis AI</Button>
      </form>
    </Card>
  );
}

function L({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function BatchCard({ b, onResult }: { b: Batch; onResult: (m: { ok: boolean; text: string }) => void }) {
  const { run, actor } = useStore();
  const [note, setNote] = useState("");
  const act = (fn: Parameters<typeof run>[0]) => {
    const r = run(fn);
    onResult({ ok: r.ok, text: r.message });
    if (r.ok) setNote("");
  };
  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <Link to="/batches/$id" params={{ id: b.batchId }} className="font-display text-lg text-foreground hover:underline">{b.batchId}</Link>
          <p className="text-sm text-muted-foreground">{b.product} · {b.producerName} ({b.producerId}) · {b.productionDate}</p>
        </div>
        <StatusBadge status={b.status} />
      </div>
      <div className="mt-3 rounded-md bg-muted p-3 text-sm">
        <p className="font-medium">AI ({b.ai.version}): {b.ai.indication}</p>
        <ul className="mt-1 list-disc pl-5 text-xs text-muted-foreground">
          {b.ai.reasons.map((r, i) => <li key={i}>{r}</li>)}
        </ul>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Pengesah: {b.approvals.length ? b.approvals.join(", ") : "belum ada"} ({b.approvals.length}/2)
        {b.compositionClaim && <> · Lab: {b.labReport ? "tersedia" : "belum ada"}</>}
        {b.reviewed && <> · Sudah ditinjau pemeriksa</>}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button className={btnPrimary} onClick={() => act((s, a) => approveBatch(s, a, b.batchId))}>Sahkan</Button>
        <Button className={btnSoft} onClick={() => act((s, a) => reviewBatch(s, a, b.batchId, note || "Sampel dan dokumen ditinjau, tidak ditemukan masalah"))}>Kirim hasil pemeriksaan</Button>
        <Button className={btnSoft} onClick={() => act((s, a) => submitLabReport(s, a, b.batchId, note || "Tidak terdeteksi campuran gula lain (simulasi)"))}>Kirim laporan lab</Button>
        <Button className={btnSoft} onClick={() => act((s, a) => addDistribution(s, a, b.batchId, note || "Pedagang pengumpul"))}>Catat distribusi</Button>
      </div>
      <input className={`${field} mt-2`} value={note} onChange={(e) => setNote(e.target.value)} placeholder={`Catatan (opsional) — bertindak sebagai ${actor.id}`} />
    </Card>
  );
}
