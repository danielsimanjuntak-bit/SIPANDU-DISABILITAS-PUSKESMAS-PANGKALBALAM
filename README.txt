SIPANDU DISABILITAS — Paket Frontend
====================================

ISI FOLDER
- index.html                 Struktur halaman website
- style.css                  Seluruh gaya visual dan responsive layout
- script.js                  Interaksi, aksesibilitas, GPS, validasi formulir
- assets/hero-pelayanan.webp  Potongan foto hero dari gambar referensi yang diberikan
- assets/peta-contoh.webp    Potongan visual peta dari gambar referensi
- assets/referensi-desain.webp Gambar referensi lengkap
- README.txt                 Panduan ini

CARA MENJALANKAN
1. Ekstrak ZIP ke satu folder.
2. Buka index.html di browser.
3. Untuk pengujian GPS, gunakan localhost atau HTTPS dan izinkan akses lokasi.
   Sebagian browser membatasi geolocation pada file://.
4. Bisa juga buka folder dengan VS Code lalu jalankan Live Server.

PENTING TENTANG KESESUAIAN GAMBAR
- Layout, warna, tipografi, struktur form, tombol, dan komposisi dibuat mengikuti
  screenshot referensi yang diberikan.
- Foto hero dan visual peta dipotong dari screenshot referensi yang sama karena
  foto sumber terpisah tidak disertakan. Jadi aset gambar yang ada di folder
  adalah bagian gambar yang diekstrak dari screenshot, bukan file foto asli
  beresolusi penuh.
- Website tidak dapat dijamin identik piksel demi piksel pada semua ukuran layar,
  karena screenshot merupakan satu ukuran tampilan dan desain ini responsif.

STATUS FITUR
- Formulir: validasi frontend dan pratinjau.
- GPS: meminta izin lokasi dan membuat tautan Google Maps.
- Aksesibilitas: pembesaran/perkecilan teks dan kontras tinggi.
- Login petugas: placeholder, belum terhubung autentikasi.
- Pengiriman laporan: BELUM terhubung ke Google Apps Script / database.
  Mode demo tidak mengirim atau menyimpan data pelaporan.
- WhatsApp dan nomor hotline pada halaman adalah contoh dari rancangan.
  Periksa dan ganti nomor resmi sebelum dipublikasikan.

SEBELUM PRODUKSI
- Integrasikan form dengan backend Google Apps Script/API resmi.
- Validasi semua data ulang di server.
- Atur otorisasi dan hak akses petugas.
- Lindungi spreadsheet/database dan batasi akses.
- Jangan mengumpulkan data kesehatan yang tidak diperlukan.
- Uji aksesibilitas, keamanan, dan alur tindak lanjut dengan data dummy.
