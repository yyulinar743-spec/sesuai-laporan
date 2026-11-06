import { createFileRoute, Link } from '@tanstack/react-router';
import { Shell } from '@/components/vk/Shell';
import { Button } from '@/components/ui/button';
import { FlowDiagram, Notice } from '@/components/vk/Education';
import { pageHead } from '@/lib/vk/content';
export const Route = createFileRoute('/')({head:()=>pageHead('Beranda','Pengetahuan lokal, pemeriksaan manusia dan integritas catatan gula kelapa.'),component:Home});
function Home(){return <Shell><div className="border-b border-border py-8"><p className="text-sm font-semibold text-leaf">GULA KELAPA · PENGETAHUAN LOKAL</p><h1 className="mt-3 text-4xl sm:text-5xl">VerifiKelapa</h1><p className="mt-4 max-w-2xl text-lg text-muted-foreground">Dari pengetahuan komunitas menuju catatan pemeriksaan yang dapat ditelusuri. Penilaian manusia, indikasi AI, dan ledger simulasi dalam satu alur.</p><Button asChild className="mt-6"><Link to="/batches">Buka daftar batch →</Link></Button></div><h2 className="mt-8 text-2xl">Alur verifikasi</h2><FlowDiagram/><Notice>AI hanya memberi indikasi; keputusan oleh pemeriksa dan pengesah.</Notice><p className="text-sm text-muted-foreground">Prototipe akademik, bukan sertifikat resmi. Klaim bebas campuran membutuhkan laporan laboratorium.</p></Shell>}
