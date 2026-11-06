export const flow = ['Produsen daftar batch','Isi data & unggah bukti','AI periksa','Petugas periksa','Pengesah tinjau','Catat ke ledger','QR dibuat','Konsumen pindai'];
export const layers = ['Validasi otomatis','Indikasi AI','Pencocokan batch fisik','Verifikasi lapangan acak','Pengesahan independen','Uji lab','Sanksi & reputasi'];
export const limits = ['Akurasi AI pada produk nyata','Kebenaran data awal','Ketahanan terhadap kolusi pengesah','Kinerja jaringan blockchain terdistribusi'];
export const levels = ['Indikasi awal','Pengesahan komunitas','Bukti ilmiah'];
export const knowledge = [
['Warna','Warna cokelat kekuningan–tua merata; pucat/bercak putih dicurigai campuran','warna dalam rentang kartu rujukan, tanpa bercak putih','visual dengan pencahayaan konsisten + kartu warna','AI: jarak warna rata-rata','hash foto, waktu, hasil, ID pemeriksa','petugas + pedagang/penderes senior','2 pengesah komunitas'],
['Aroma','Aroma khas karamel/manis alami; asam/apek tidak wajar','skor 3 kategori oleh ≥2 pemeriksa','penilaian aroma terlatih','AI tidak bisa menilai aroma','formulir aroma, ID, waktu','2 pemeriksa terpisah','2 pengesah (beda nilai → pemeriksa ketiga)'],
['Tekstur/kadar air','Gula cetak keras & patah bersih; lembek/lengket dicurigai kadar air tinggi','kekerasan + kadar air (alat)','uji sentuh/patah + alat terkalibrasi','analisis citra pendukung','foto, nilai ukur, alat, status kalibrasi','petugas + alat terkalibrasi','2 pengesah, hasil alat dilampirkan'],
['Bentuk & keseragaman','Cetakan seragam per produsen','dimensi & berat dalam rentang acuan','timbang/ukur sampel','computer vision bentuk/ukuran','jumlah sampel, hasil ukur, foto batch','petugas','ketua kelompok + 1 pengesah lain'],
['Proses & bahan baku','Mutu dipengaruhi cara menyadap/memasak nira & bahan tambahan','catatan produksi lengkap','observasi/cek catatan','AI menandai catatan tidak lengkap/tidak konsisten','catatan bahan baku, tanggal, lokasi, hash bukti','pendamping UMKM (kunjungan)','ketua kelompok + pengesah independen'],
['Asal & lokasi','Pedagang mengenali gula dari desa/produsen tertentu','ID produsen, lokasi, dokumen cocok','pencocokan identitas + kunjungan acak','AI cek kelengkapan antardokumen','ID produsen, lokasi umum, hash dokumen','petugas','ketua kelompok + pihak desa/pendamping'],
['Klaim komposisi','“Asli” = tidak dicampur gula lain','hanya sah dengan laporan uji lab','perlu uji lab','AI hanya menandai anomali','no. laporan uji, penerbit, tanggal, hash laporan','laboratorium','lab menerbitkan, komunitas hanya mencatat'],
];
export const comparison = [
['Pengubahan catatan lama','Dapat diubah pihak berwenang; append-only bisa membatasi','Perubahan terdeteksi oleh hash; konsensus diperlukan pada jaringan nyata'],
['Kepercayaan antarpihak','Bergantung pada pengelola tunggal','Dibagi antarpeserta konsorsium'],
['Pembuktian waktu & urutan','Log dan cap waktu pihak ketiga','Urutan blok dan hash berantai; waktu tetap perlu sumber tepercaya'],
['Biaya & kerumitan','Lebih murah dan sederhana','Lebih kompleks; perlu tata kelola jaringan'],
['Kebenaran data awal','Tidak menjamin kebenaran input','Tidak menjamin kebenaran input'],
];
export const cover = 'Laporan Tugas UTS Praktikum — Pengembangan Sistem Verifikasi Keaslian Produk Lokal Menggunakan Pengetahuan Lokal, Artificial Intelligence, dan Blockchain. Studi kasus: Gula Kelapa.';
export const authors = 'Disusun oleh Safira Anjariani (G.231.24.0021) dan Yulinar Shelomita C. (G.231.24.0024). Dosen pengampu: Dr. Astrid Novita Putri, S.Kom., M.Kom. Fakultas Teknologi Informasi, Universitas Semarang.';
export function pageHead(title: string, description: string) { return { meta: [{title: `${title} — VerifiKelapa`},{name:'description',content:description},{property:'og:title',content:`${title} — VerifiKelapa`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}] }; }
export function downloadJson(name: string, data: unknown) { const url = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})); const a=document.createElement('a'); a.href=url; a.download=name; a.click(); URL.revokeObjectURL(url); }
