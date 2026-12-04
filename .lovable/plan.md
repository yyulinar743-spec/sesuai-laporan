# Tahapan pengembangan VerifiKelapa

## Hasil yang akan dibangun
- Halaman masuk/daftar dan dashboard berbasis sesi Cloud, dengan tampilan User dan Admin terpisah. Hak akses ditentukan dari peran tersimpan, bukan pemilih peran demo.
- Catatan pengujian Cloud yang dapat dibuat User dan dipantau/dikelola Admin; data lama tetap dipertahankan dan sesi demo tetap terpisah.
- Live chat tersimpan antara User dan Admin, dengan riwayat dan pembaruan pesan realtime.
- QR unik yang membuka ringkasan hasil aman lintas perangkat, serta pemindai kamera; halaman publik hanya menampilkan data yang disetujui untuk dibagikan.

## Tahapan
1. Tambahkan tabel Cloud yang bersifat aditif untuk catatan pengujian, percakapan/pesan, dan ringkasan QR publik; tetapkan GRANT, RLS, fungsi pemeriksaan peran, serta langganan realtime yang terbatas.
2. Bangun masuk/daftar, profil sesi, bootstrap Admin yang dibatasi ke akun yang telah dikonfirmasi, navigasi sesuai peran, serta dashboard dan catatan uji tersimpan.
3. Bangun percakapan dan balasan Admin, pembuatan QR, pemindaian kamera, dan halaman ringkasan publik lintas perangkat.
4. Pertahankan fitur demo lama, tambahkan tes pada aturan akses/data baru, lalu verifikasi build, tes, dan alur utama di browser.

## Catatan teknis
- Cloud saat ini hanya memiliki `profiles`, `user_roles`, dan `vk_workspace_states`; belum ada akun atau catatan tersimpan. Peran `producer` diperlakukan sebagai User, sedangkan Admin hanya diperoleh melalui role database.
- Role Admin awal hanya untuk `anjarianisafira@gmail.com` setelah akun dibuat dan konfirmasi email selesai; tidak ada akses Admin umum atau pemilih peran yang mengubah keamanan.
- Snapshot demo lama tidak akan dihapus atau otomatis dipindahkan ke akun Cloud. Ledger tetap disebut simulasi lokal kecuali ada perubahan terpisah yang benar-benar menghubungkannya ke backend.