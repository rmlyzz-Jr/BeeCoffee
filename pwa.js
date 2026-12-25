// Tambahan khusus versi PWA: sambungan server, status internet, tombol pasang, dan cetak tanpa pop-up.
// Dimuat setelah kode utama di index.html, jadi fungsi di sini menggantikan fungsi bernama sama.
(function () {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

  /* ---------- Logo ---------- */
  const merekLama = window.brand, loginLama = window.loginBrand;
  window.loginBrand = function () { loginLama(); if (!(S.pub && S.pub.logo)) $('llogo').innerHTML = '<img src="logo.png" alt="">'; };
  window.brand = function () { merekLama(); if (!S.set.logo) $('logo').innerHTML = '<img src="icon-192.png" alt="">'; };
  loginBrand();
  $('logo').innerHTML = '<img src="icon-192.png" alt="">';

  /* ---------- Status internet ---------- */
  function status() {
    const o = document.querySelector('.online'), on = navigator.onLine;
    o.textContent = on ? '● Online' : '● Offline';
    o.style.color = on ? '' : 'var(--r)';
    $('offl').style.display = on ? 'none' : 'block';
    document.body.classList.toggle('off', !on);
  }
  addEventListener('online', status);
  addEventListener('offline', status);
  status();

  /* ---------- Sambungan ke Google Sheets ---------- */
  function sambung() {
    $('srv').style.display = 'flex';
    $('srvu').value = SERVER.baca();
    $('srvb').style.display = SERVER.baca() ? '' : 'none';
  }
  $('srvf').onsubmit = async e => {
    e.preventDefault();
    const u = $('srvu').value.trim().replace(/[?#].*$/, ''), er = $('srve'), b = $('srvs');
    if (!SERVER.POLA.test(u)) { er.textContent = 'Alamat harus diawali https://script.google.com/macros/s/ dan diakhiri /exec'; return; }
    b.disabled = true; b.textContent = 'Memeriksa…'; er.textContent = '';
    try {
      await SERVER.panggil(u, 'getPublic', []);
      if (u !== SERVER.baca()) { sessionStorage.removeItem('pos_tok'); localStorage.removeItem('pos_menu'); }
      localStorage.setItem(SERVER.KUNCI, u);
      location.reload();
    } catch (x) {
      er.textContent = navigator.onLine ? 'Belum tersambung. Pastikan Code.gs terbaru sudah di-deploy sebagai versi baru, dengan "Who has access" diisi "Anyone".' : 'Tidak ada internet.';
      b.disabled = false; b.textContent = 'Sambungkan';
    }
  };
  $('srvb').onclick = () => { $('srv').style.display = 'none'; };
  $('gsrv').onclick = sambung;
  if (!SERVER.baca()) sambung();

  /* ---------- Pasang aplikasi ---------- */
  let ajakan = null;
  const terpasang = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ajakan = e; $('pasang').style.display = ''; });
  addEventListener('appinstalled', () => { ajakan = null; $('pasang').style.display = 'none'; });
  $('pasang').onclick = () => { if (ajakan) { ajakan.prompt(); ajakan = null; $('pasang').style.display = 'none'; } };
  if (ios && !terpasang) $('iosp').style.display = '';

  /* ---------- Cetak nota ---------- */
  // Aplikasi yang terpasang tidak selalu bisa membuka jendela pop-up, jadi nota dicetak dari halaman ini sendiri.
  window.bukaNota = () => null;
  window.nota = function (o) {
    const c = pcfg();
    let k = $('cetak');
    if (k) k.remove();
    k = document.createElement('div');
    k.id = 'cetak';
    k.style.cssText = `padding:${c.mg}mm;width:${c.w}mm;font:${c.fs}px 'Courier New',monospace`;
    k.innerHTML = notaBody(o, c);
    document.body.appendChild(k);
    const gambar = [...k.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(r => { i.addEventListener('load', r); i.addEventListener('error', r); }));
    Promise.race([Promise.all(gambar), new Promise(r => setTimeout(r, 2500))]).then(() => {
      if (!k.isConnected) return; // sudah diganti nota berikutnya
      // Tinggi kertas mengikuti isi nota, supaya semua menu muat dalam satu halaman
      const isi = Math.ceil(k.getBoundingClientRect().height * 25.4 / 96) + 4;
      $('kertas').textContent = `@page{size:${c.w}mm ${Math.max(isi, c.w + 1)}mm;margin:0}`;
      window.print();
    });
  };
})();
