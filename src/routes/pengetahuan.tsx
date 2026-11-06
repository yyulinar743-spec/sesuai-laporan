import { createFileRoute } from '@tanstack/react-router';
import { Shell } from '@/components/vk/Shell';
import { KnowledgeTables } from '@/components/vk/Education';
import { pageHead } from '@/lib/vk/content';
export const Route=createFileRoute('/pengetahuan')({head:()=>pageHead('Pengetahuan lokal','Tabel indikator verifikasi dan penanggung jawab bukti.'),component:Page});
function Page(){return <Shell><h1 className="text-3xl">Pengetahuan lokal</h1><KnowledgeTables/></Shell>}
