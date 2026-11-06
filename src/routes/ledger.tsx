import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { downloadJson, limits } from "@/lib/vk/content";
import { Notice } from "@/components/vk/Education";
import { useState } from "react";
import { Card, Shell, short } from "@/components/vk/Shell";
import { validateChain } from "@/lib/vk/engine";
import { useStore } from "@/lib/vk/store";

export const Route = createFileRoute("/ledger")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Ledger Blockchain Simulasi — VerifiKelapa" },
      { name: "description", content: "Rantai blok SHA-256 yang hanya bisa ditambah, dengan validasi rantai dan Mode Peretas." },
      { property: "og:title", content: "Ledger Blockchain Simulasi — VerifiKelapa" },
      { property: "og:description", content: "Lihat bagaimana perubahan data terdeteksi oleh hash berantai." },
    ],
  }),
  component: LedgerPage,
});

function LedgerPage() {
  const { state, setState, reset } = useStore();
  const [check, setCheck] = useState<{ valid: boolean; badBlocks: number[] } | null>(null);
  const [hacker, setHacker] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [draft, setDraft] = useState("");

  const validate = () => setCheck(validateChain(state.ledger));

  const saveHack = (i: number) => {
    try {
      const data = JSON.parse(draft);
      const ledger = state.ledger.map((b, j) => (j === i ? { ...b, data } : b));
      setState({ ...state, ledger });
      setEditing(null);
      setCheck(validateChain(ledger));
    } catch {
      alert("JSON tidak valid");
    }
  };

  return (
    <Shell>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl">Ledger simulasi</h1>
          <p className="text-sm text-muted-foreground">Setiap blok memuat hash blok sebelumnya. Hanya bisa ditambah, tidak bisa diedit.</p>
        </div>
        <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={()=>downloadJson("verifikelapa-ledger.json",state.ledger)}>Unduh JSON ledger</Button>
          <Button onClick={validate} className="rounded-md bg-leaf px-4 py-2 text-sm font-semibold text-leaf-foreground">Validasi rantai</Button>
          <Button
            onClick={() => setHacker((h) => !h)}
            className={`rounded-md px-4 py-2 text-sm font-semibold ${hacker ? "bg-destructive text-destructive-foreground" : "border border-destructive text-destructive"}`}
          >
            Mode Peretas: {hacker ? "AKTIF" : "mati"}
          </Button>
          <Button onClick={() => { reset(); setCheck(null); }} className="rounded-md border border-input bg-card px-4 py-2 text-sm">Reset data demo</Button>
        </div>
      </div>

      {check && (
        <div className={`mb-4 rounded-md border px-4 py-3 text-sm font-medium ${check.valid ? "border-leaf/40 bg-leaf/10 text-leaf" : "border-destructive/40 bg-destructive/10 text-destructive"}`}>
          {check.valid ? `Rantai VALID — ${state.ledger.length} blok, semua hash cocok.` : `Rantai RUSAK — blok bermasalah: ${check.badBlocks.join(", ")}. Perlu audit.`}
        </div>
      )}
      {hacker && <p className="mb-4 text-sm text-destructive">Mode Peretas: ubah isi data blok tanpa menghitung ulang hash, lalu lihat rantai rusak.</p>}

      <div className="space-y-3">
        {state.ledger.map((b, i) => {
          const bad = check?.badBlocks.includes(i);
          return (
            <Card key={i} className={bad ? "border-destructive ring-2 ring-destructive/40" : ""}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-display text-lg">
                  Blok #{b.index} <span className="font-sans text-sm text-muted-foreground">· {b.type}</span>
                </p>
                <span className="text-xs text-muted-foreground">{b.sender} · {new Date(b.timestamp).toLocaleString("id-ID")}</span>
              </div>
              <div className="mt-2 grid gap-1 font-mono text-[11px] sm:grid-cols-2">
                <span>hash: <span className="text-foreground">{short(b.hash, 24)}</span></span>
                <span>prev: <span className="text-muted-foreground">{short(b.prevHash, 24)}</span></span>
              </div>
              {editing === i ? (
                <div className="mt-2 space-y-2">
                  <textarea className="h-40 w-full rounded-md border border-destructive bg-background p-2 font-mono text-xs" value={draft} onChange={(e) => setDraft(e.target.value)} />
                  <div className="flex gap-2">
                    <Button onClick={() => saveHack(i)} className="rounded-md bg-destructive px-3 py-1.5 text-sm text-destructive-foreground">Simpan ubahan (tanpa hash baru)</Button>
                    <Button onClick={() => setEditing(null)} className="rounded-md border border-input px-3 py-1.5 text-sm">Batal</Button>
                  </div>
                </div>
              ) : (
                <pre className="mt-2 overflow-x-auto rounded-md bg-muted p-2 text-[11px]">{JSON.stringify(b.data, null, 2)}</pre>
              )}
              {hacker && editing !== i && (
                <Button onClick={() => { setEditing(i); setDraft(JSON.stringify(b.data, null, 2)); }} className="mt-2 text-sm font-medium text-destructive underline">
                  Ubah blok ini
                </Button>
              )}
            </Card>
          );
        })}
      </div>
    </Shell>
  );
}
