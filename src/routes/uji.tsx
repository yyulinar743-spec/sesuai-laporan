import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { downloadJson, limits } from "@/lib/vk/content";
import { Notice } from "@/components/vk/Education";
import { useState } from "react";
import { Card, Shell } from "@/components/vk/Shell";
import { runAllTests, type TestCase } from "@/lib/vk/scenarios";

export const Route = createFileRoute("/uji")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Halaman Uji Skenario — VerifiKelapa" },
      { name: "description", content: "Menjalankan 7 skenario utama dan 5 uji hak akses secara otomatis, dengan perbandingan harapan dan hasil." },
      { property: "og:title", content: "Halaman Uji Skenario — VerifiKelapa" },
      { property: "og:description", content: "7 skenario dan 5 uji tambahan dijalankan otomatis." },
    ],
  }),
  component: UjiPage,
});

function UjiPage() {
  const [res, setRes] = useState<TestCase[] | null>(null);
  const passed = res?.filter((r) => r.pass).length ?? 0;
  return (
    <Shell>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl">Pengujian simulasi</h1>
          <p className="text-sm text-muted-foreground">Dijalankan pada data uji terpisah; tidak mengubah data Anda. Menguji logika aturan, bukan akurasi AI.</p>
        </div>
        <Button onClick={() => setRes(runAllTests())} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Jalankan semua uji</Button>
      </div>
      <Notice><strong>Yang tidak dibuktikan pengujian ini</strong><ol className="mt-2 list-decimal pl-5">{limits.map(v=><li key={v}>{v}</li>)}</ol></Notice>
      {res && (
        <>
          <Button variant="outline" className="mb-4" onClick={()=>downloadJson("verifikelapa-hasil-uji.json",res)}>Unduh hasil uji (JSON)</Button>
          <p className="mb-3 text-sm font-medium">
            {res.filter((r) => r.id.startsWith("S") && r.pass).length} dari 7 skenario utama dan {res.filter((r) => r.id.startsWith("T") && r.pass).length} dari {res.filter(r=>r.id.startsWith("T")).length} uji tambahan sesuai harapan ({passed}/{res.length}).
          </p>
          <Card className="overflow-x-auto p-0 sm:p-0">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary text-xs uppercase text-secondary-foreground">
                <tr><th className="p-3">No</th><th className="p-3">Skenario</th><th className="p-3">Harapan</th><th className="p-3">Hasil</th><th className="p-3">Status</th></tr>
              </thead>
              <tbody>
                {res.map((r) => (
                  <tr key={r.id} className="border-t border-border align-top">
                    <td className="p-3 font-mono">{r.id}</td>
                    <td className="p-3">{r.name}</td>
                    <td className="p-3 text-xs">{r.expected}</td>
                    <td className="p-3 text-xs">{r.actual}</td>
                    <td className={`p-3 font-semibold ${r.pass ? "text-leaf" : "text-destructive"}`}>{r.pass ? "Sesuai" : "Tidak sesuai"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </Shell>
  );
}
