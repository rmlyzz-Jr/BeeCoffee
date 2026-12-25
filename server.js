// Pengganti google.script.run: mengirim perintah ke Code.gs (doPost) di Google Apps Script.
// Alamat server disimpan di perangkat ini saja, tidak ditulis di repositori.
(function () {
  const KUNCI = 'pos_server', BATAS = 60000;
  const POLA = /^https:\/\/script\.google\.com\/(?:a\/macros\/[\w.-]+|macros)\/s\/[\w-]+\/exec$/;
  const baca = () => { try { return localStorage.getItem(KUNCI) || ''; } catch (e) { return ''; } };

  async function panggil(alamat, fn, args) {
    const c = new AbortController(), tm = setTimeout(() => c.abort(), BATAS);
    let j;
    try {
      // text/plain supaya browser tidak mengirim permintaan OPTIONS, yang tidak dilayani Apps Script.
      // Tidak ada pengiriman ulang otomatis, jadi satu ketukan paling banyak menjadi satu perintah.
      const r = await fetch(alamat, { method: 'POST', body: JSON.stringify({ fn, args }), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', signal: c.signal });
      j = await r.json();
    } catch (e) {
      if (e.name === 'AbortError') throw new Error('Belum ada jawaban dari server. Cek dulu apakah datanya sudah tersimpan sebelum mengulang.');
      throw new Error(navigator.onLine ? 'Server tidak bisa dihubungi. Periksa internet Anda.' : 'Tidak ada internet.');
    } finally { clearTimeout(tm); }
    if (!j.ok) throw new Error(j.error);
    return j.data;
  }

  function pelari(ok, gagal) {
    return new Proxy({}, {
      get(_, fn) {
        if (fn === 'withSuccessHandler') return f => pelari(f, gagal);
        if (fn === 'withFailureHandler') return f => pelari(ok, f);
        return (...args) => {
          const alamat = baca();
          if (!alamat) return; // layar penyambungan sedang tampil
          panggil(alamat, fn, args).then(d => { if (ok) ok(d); }, e => { if (gagal) gagal(e); else console.warn(fn, e.message); });
        };
      }
    });
  }
  window.google = { script: { run: pelari() } };
  window.SERVER = { KUNCI, POLA, baca, panggil };
})();
