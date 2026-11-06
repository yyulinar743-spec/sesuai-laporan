import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { submitInspection, type InspectionInput, type Score } from '@/lib/vk/engine';
import { useStore } from '@/lib/vk/store';
import { Notice } from './Education';
export function InspectionForm({id}: {id:string}) {
 const {run,actor}=useStore(); const [msg,setMsg]=useState('');
 const [f,setF]=useState<InspectionInput>({color:'sesuai',aroma:'sesuai',texture:'sesuai',moisture:{value:0,unit:'%',tool:'',calibrated:false},shape:{samples:1,weight:0,dimensions:''},productionComplete:false});
 return <><Notice>Produk tidak boleh dinyatakan palsu berdasarkan satu ciri atau pendapat satu orang.</Notice><form className="grid gap-4 sm:grid-cols-2" onSubmit={e=>{e.preventDefault();const r=run((s,a)=>submitInspection(s,a,id,f));setMsg(r.message);}}>
 {(['color','aroma','texture'] as const).map((k,i)=><label key={k} className="space-y-2"><span className="block text-sm">{['Skor warna','Skor aroma','Skor tekstur'][i]} <small className="text-leaf">· Diamati langsung</small></span><select className="vk-field" value={f[k]} onChange={e=>setF({...f,[k]:e.target.value as Score})}>{['sesuai','meragukan','tidak sesuai'].map(v=><option key={v}>{v}</option>)}</select></label>)}
 <label className="space-y-2"><span className="block text-sm">Kadar air · Alat ukur</span><input aria-label="Nilai kadar air" className="vk-field" type="number" min="0" step="any" required value={f.moisture.value} onChange={e=>setF({...f,moisture:{...f.moisture,value:Number(e.target.value)}})}/></label>
 <label>Satuan<input className="vk-field" required value={f.moisture.unit} onChange={e=>setF({...f,moisture:{...f.moisture,unit:e.target.value}})}/></label>
 <label>Alat ukur<input className="vk-field" required value={f.moisture.tool} onChange={e=>setF({...f,moisture:{...f.moisture,tool:e.target.value}})}/></label>
 <label className="flex items-center gap-2"><input type="checkbox" checked={f.moisture.calibrated} onChange={e=>setF({...f,moisture:{...f.moisture,calibrated:e.target.checked}})}/>Alat terkalibrasi</label>
 <label>Jumlah sampel · Alat ukur<input className="vk-field" type="number" min="1" required value={f.shape.samples} onChange={e=>setF({...f,shape:{...f.shape,samples:Number(e.target.value)}})}/></label>
 <label>Berat sampel (gram)<input className="vk-field" type="number" min="0.01" step="any" required value={f.shape.weight} onChange={e=>setF({...f,shape:{...f.shape,weight:Number(e.target.value)}})}/></label>
 <label>Dimensi sampel (cm)<input className="vk-field" required value={f.shape.dimensions} onChange={e=>setF({...f,shape:{...f.shape,dimensions:e.target.value}})} placeholder="panjang × lebar × tinggi"/></label>
 <label className="flex items-center gap-2"><input type="checkbox" checked={f.productionComplete} onChange={e=>setF({...f,productionComplete:e.target.checked})}/>Catatan produksi lengkap · Dokumen+pengesahan</label>
 <p className="text-sm text-muted-foreground">Klaim komposisi · Uji laboratorium (tab Pengesahan & Lab).</p>
 <Button type="submit" disabled={actor.role!=='PEMERIKSA'}>Catat pemeriksaan</Button>{actor.role!=='PEMERIKSA'&&<p className="text-sm">Pilih peran Pemeriksa.</p>}
 </form>{msg&&<p role="status" className="my-4 text-sm">{msg}</p>}</>;
}
