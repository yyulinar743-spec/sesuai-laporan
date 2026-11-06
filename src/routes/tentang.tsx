import { createFileRoute } from '@tanstack/react-router';
import { Shell } from '@/components/vk/Shell';
import { AboutContent } from '@/components/vk/Education';
import { pageHead } from '@/lib/vk/content';
export const Route=createFileRoute('/tentang')({head:()=>pageHead('Mengapa blockchain?','Perbandingan, batasan dan etika integritas catatan.'),component:Page});
function Page(){return <Shell><h1 className="text-3xl">Mengapa blockchain?</h1><AboutContent/></Shell>}
