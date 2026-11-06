import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Card, DemoBanner, StatusBadge, short } from "@/components/vk/Shell";
import { validateChain } from "@/lib/vk/engine";
import { levels } from "@/lib/vk/content";
import { useStore } from "@/lib/vk/store";

export const Route = createFileRoute("/batch/$id")({
  head: ({ params }) => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: `Batch ${params.id} — VerifiKelapa (Demo)` },
      { name: "description", content: `Informasi publik batch gula kelapa ${params.id}: produsen, status pemeriksaan, hasil AI, dan riwayat.` },
      { property: "og:title", content: `Batch ${params.id} — VerifiKelapa` },
      { property: "og:description", content: "Halaman publik hasil pemindaian kode QR (data demonstrasi)." },
    ],
  }),
  component: BatchPage,
});

function BatchPage() {
  const { id } = Route.useParams();
  const { state, ready } = useStore();
  const [qr, setQr] = useState("");
  const b = state.batches[id];
  const blocks = state.ledger.filter((x) => x.data["batchId"] === id);

  useEffect(() => {
    QRCode.toDataURL(`${window.location.origin}/batch/${id}`, { margin: 1, width: 240 }).then(setQr).catch(() => setQr(""));
  }, [id]);

  return (
    <div className="min-h-screen bg-background">
      <DemoBanner />
      <main className="mx-auto max-w-3xl px-4 py-6">
        <p className="text-xs font-semibold tracking-widest text-muted-foreground">VERIFIKASI PRODUK LOKAL (DEMO)</p>
        {!ready ? (
          <p className="mt-6 text-muted-foreground">Memuat…</p>
        ) : !b ? (
          <Card className="mt-4">
            <h1 className="text-2xl">Batch {id} tidak ditemukan</h1>
            <p className="mt-2 text-sm text-muted-foreground">Kode QR ini tidak merujuk catatan yang tercatat di ledger demo.</p>
            <Link to="/" className="mt-3 inline-block text-sm text-primary underline">Kembali</Link>
          </Card>
        ) : (
          <>
            <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h1 className="text-3xl sm:text-4xl">{b.product}</h1>
                <p className="mt-1 text-sm text-muted-foreground">ID Batch {b.batchId}</p>
                <div className="mt-3"><StatusBadge status={b.status} /></div>
              </div>
              {qr && (
                <figure className="text-center">
                  <img src={qr} alt={`Kode QR batch ${b.batchId}`} className="h-36 w-36 rounded-lg border border-border" />
                  <figcaption className="mt-1 text-[10px] text-muted-foreground">QR demo, bukan sertifikat resmi</figcaption>
                </figure>
              )}
            </div>

            <p className="mt-5 text-sm font-semibold">Integritas ledger: {validateChain(state.ledger).valid ? "valid" : "terdeteksi perubahan"}</p>
            <div className="my-4 grid gap-2 sm:grid-cols-3">{levels.map((v,i)=><div key={v} className="border-t border-border pt-2 text-sm"><strong>{v}</strong><p>{["Indikasi aturan, bukan keaslian final",`${b.approvals.length}/2 pengesah`,b.labReport?"Laporan simulasi tersedia — bukan uji lab nyata":"Belum ada laporan lab"][i]}</p></div>)}</div>
            <h2 className="mt-4 text-xl">Riwayat distribusi</h2>
            {blocks.filter(x=>x.type==="Riwayat distribusi").map(x=><p key={x.index} className="text-sm">{String(x.data['distribution'])} · {x.timestamp}</p>)}
            {!blocks.some(x=>x.type==="Riwayat distribusi")&&<p className="text-sm text-muted-foreground">Belum ada distribusi tercatat.</p>}
            <Card className="mt-5">
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                <dt className="text-muted-foreground">Produsen</dt><dd>{b.producerName} (simulasi)</dd>
                <dt className="text-muted-foreground">Tanggal produksi</dt><dd>{new Date(b.productionDate).toLocaleDateString("id-ID", { dateStyle: "long" })}</dd>
                <dt className="text-muted-foreground">Asal</dt><dd>{b.origin}</dd>
                <dt className="text-muted-foreground">Bahan</dt><dd>{b.ingredients}</dd>
                <dt className="text-muted-foreground">Klaim komposisi</dt><dd>{b.compositionClaim ? `Bebas campuran — laporan lab ${b.labReport ? "tersedia" : "belum ada"}` : "Tidak ada"}</dd>
                <dt className="text-muted-foreground">Pengesahan</dt><dd>{b.approvals.length}/2 pengesah komunitas</dd>
                <dt className="text-muted-foreground">AI</dt><dd>{b.ai.indication}</dd>
                <dt className="text-muted-foreground">Hash dokumen</dt><dd className="font-mono text-xs">{b.fileHash ? short(b.fileHash, 20) : "—"}</dd>
              </dl>
            </Card>

            <Card className="mt-4">
              <h2 className="text-xl">Riwayat</h2>
              <ol className="mt-3 space-y-2 border-l-2 border-caramel pl-4 text-sm">
                {b.history.map((h, i) => (
                  <li key={i}>
                    <p>{h.event}</p>
                    <p className="text-xs text-muted-foreground">{new Date(h.time).toLocaleString("id-ID")} · {h.by}</p>
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-xs text-muted-foreground">{blocks.length} catatan ledger untuk batch ini.</p>
            </Card>
            <p className="mt-4 text-xs text-muted-foreground">
              Catatan: data demonstrasi, bukan sertifikat keaslian. Status “terverifikasi” hanya berlaku untuk ruang lingkup pemeriksaan.
            </p>
          </>
        )}
      </main>
    </div>
  );
}
