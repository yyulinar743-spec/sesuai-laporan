# Tahapan pengembangan VerifiKelapa

## Hasil yang akan dibangun
- Halaman masuk/daftar dan dashboard berbasis sesi Cloud, dengan tampilan User dan Admin terpisah. Hak akses ditentukan dari peran tersimpan, bukan pemilih peran demo.
- Catatan pengujian Cloud: User dapat melihat riwayatnya sendiri; Admin dapat melihat dan mengelola hasil seluruh User. Data lama tetap dipertahankan dan sesi demo tetap terpisah.
- Live chat tersimpan dua arah antara User dan Admin, dengan riwayat percakapan dan pembaruan pesan realtime.
- QR unik yang dapat dipindai kamera dan membuka hasil pengujian yang tepat, aman, serta tersedia lintas perangkat; halaman publik hanya menampilkan data yang disetujui untuk dibagikan.
- Seluruh fitur baru diuji lewat interaksi nyata, dan fitur lama diperiksa regresinya agar tidak dihapus atau rusak.

## Tahapan
1. Tambahkan tabel Cloud yang bersifat aditif untuk catatan pengujian, percakapan/pesan, dan ringkasan QR publik; tetapkan GRANT, RLS, fungsi pemeriksaan peran, serta langganan realtime yang terbatas.
2. Bangun masuk/daftar, profil sesi, bootstrap Admin yang dibatasi ke akun yang telah dikonfirmasi, navigasi sesuai peran, serta dashboard, riwayat User, dan pengelolaan hasil oleh Admin.
3. Bangun percakapan dua arah dan balasan Admin, pembuatan QR, pemindaian kamera, serta halaman publik yang menampilkan catatan tepat berdasarkan QR.
4. Pertahankan fitur demo lama, uji aturan akses/data baru, lalu verifikasi build, tes, dan alur utama—termasuk chat, riwayat, QR kamera, dan fitur lama—di browser.

## Catatan teknis
- Cloud saat ini hanya memiliki `profiles`, `user_roles`, dan `vk_workspace_states`; belum ada akun atau catatan tersimpan. Peran `producer` diperlakukan sebagai User, sedangkan Admin hanya diperoleh melalui role database.
- Role Admin awal hanya untuk `anjarianisafira@gmail.com` setelah akun dibuat dan konfirmasi email selesai; tidak ada akses Admin umum atau pemilih peran yang mengubah keamanan.
- Snapshot demo lama tidak akan dihapus atau otomatis dipindahkan ke akun Cloud. Ledger tetap disebut simulasi lokal kecuali ada perubahan terpisah yang benar-benar menghubungkannya ke backend.