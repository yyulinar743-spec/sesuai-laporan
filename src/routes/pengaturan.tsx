import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { Shell } from '@/components/vk/Shell';
import { Notice } from '@/components/vk/Education';
import { Button } from '@/components/ui/button';
import { useStore } from '@/lib/vk/store';
import { DEFAULT_COLOR_CONFIG } from '@/lib/vk/engine';
import { pageHead } from '@/lib/vk/content';
export const Route=createFileRoute('/pengaturan')({head:()=>pageHead('Pengaturan warna','Kalibrasi warna rujukan dan ambang contoh analisis batch baru.'),component:Settings});
function Settings(){const {colorConfig,setColorConfig}=useStore();const [msg,setMsg]=useState('');return <Shell><h1 className="text-3xl">Pengaturan warna</h1><Notice>ambang contoh, harus dikalibrasi bersama komunitas</Notice><form className="max-w-md space-y-4" onSubmit={e=>{e.preventDefault();setMsg('Pengaturan disimpan untuk analisis batch baru; catatan lama tidak diubah.');}}>{['R','G','B'].map((v,i)=><label className="block" key={v}>{v}<input className="vk-field" type="number" min="0" max="255" required value={colorConfig.reference[i]} onChange={e=>{const reference:[number,number,number]=[...colorConfig.reference];reference[i]=Math.min(255,Math.max(0,Number(e.target.value)));setColorConfig({...colorConfig,reference});}}/></label>)}<label className="block">Ambang jarak<input className="vk-field" type="number" min="0" max="442" step="any" required value={colorConfig.threshold} onChange={e=>setColorConfig({...colorConfig,threshold:Math.min(442,Math.max(0,Number(e.target.value)))})}/></label><Button type="submit">Simpan pengaturan</Button> <Button variant="outline" type="button" onClick={()=>{setColorConfig(DEFAULT_COLOR_CONFIG);setMsg('Default dipulihkan: RGB (140,85,40), ambang 60.');}}>Pulihkan default</Button></form>{msg&&<p role="status" className="mt-4">{msg}</p>}</Shell>}
