# Bee Coffee POS

Aplikasi kasir Bee Coffee yang bisa dipasang di HP, tablet, dan komputer. Tampilannya ada di sini, sedangkan datanya tetap di Google Sheets.

## Menyalakan aplikasi

1. Buka **Settings > Pages**, pilih **Deploy from a branch**, branch **main**, folder **/ (root)**, lalu **Save**.
2. Tunggu sekitar satu menit, lalu buka alamat yang muncul di halaman itu.
3. Isi alamat Web App sekali saja untuk semua perangkat: tekan **Add file > Create new file**, beri nama `alamat.js`, isi dengan baris di bawah, lalu **Commit changes**.

   ```js
   window.ALAMAT = 'https://script.google.com/macros/s/ID_ANDA/exec';
   ```

4. Setiap perangkat baru cukup mengisi kunci sambungan 6 angka dan nama perangkat, sekali saja. Kunci bisa diganti admin lewat tombol pengaturan, menu **Perangkat tersambung**.

## Memasang di perangkat

- **Android dan komputer (Chrome atau Edge):** tekan **Pasang aplikasi** di halaman login.
- **iPhone dan iPad (Safari):** tekan **Bagikan**, lalu **Tambah ke Layar Utama**.

## Keamanan

Repositori ini bisa dilihat siapa saja. Jangan menaruh PIN, kunci sambungan, atau `Code.gs` di sini.
