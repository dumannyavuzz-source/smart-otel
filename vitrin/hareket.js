// OtelDijital vitrin — canlı akış animasyonu.
//
// Tek işi var: otelde o an olan biteni gösteren örnek bildirimleri akıtmak.
// Sayfa ilk açıldığında liste ZATEN DOLUDUR (index.html içinde dört satır durur);
// bu dosya yalnızca üstüne yenilerini ekler. Böylece hareket engelliyse de sayfa eksik görünmez.
//
// Kural: her yeni satır önce "işleniyor" rozetiyle düşer, ~1,6 saniye sonra sonucuna döner.
// Gerçek üründeki akış da budur: beyan önce telefona yazılır, sonra sunucuya gider.

(function () {
  'use strict';

  var liste = document.getElementById('akisListesi');
  if (!liste) return;

  // Hareket istemeyen kullanıcı: liste olduğu gibi kalır, hiçbir şey kıpırdamaz.
  var sakinIstek = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  if (sakinIstek && sakinIstek.matches) return;

  var EN_FAZLA_SATIR = 4;
  var ARALIK_MS = 3400;
  var SONUC_GECIKMESI_MS = 1600;

  // kalin: satırın kalın yazılan başı · kuyruk: devamı
  // Her satır uygulamada gerçekten olan bir akıştır (otel-backend README). Uygulamada olmayan
  // bir şey (ör. misafir puanı, kilo farkı) buraya yazılmaz.
  var olaylar = [
    { ikon: 'supurge', kalin: 'Oda 204', kuyruk: ' temizlendi', kim: 'Ayşe · kat görevlisi', rozet: 'Satışa hazır', tur: 'tamam' },
    { ikon: 'anahtar', kalin: 'Klima arızası', kuyruk: ' bildirildi', kim: 'Oda 118 · acil', rozet: 'Resepsiyona düştü', tur: 'atandi' },
    { ikon: 'istek', kalin: 'Ek havlu', kuyruk: ' istendi', kim: 'Oda 212 · misafir isteği', rozet: 'Kat hizmetlerine düştü', tur: 'atandi' },
    { ikon: 'saat', kalin: 'Musluk arızası', kuyruk: ' süresini aştı', kim: 'Oda 305 · 2 saat geçti', rozet: 'Yönetime bildirildi', tur: 'uyari' },
    { ikon: 'anahtar', kalin: 'Klima arızası', kuyruk: ' iletildi', kim: 'Oda 118 · acil · 30 dk', rozet: 'Teknik serviste', tur: 'atandi' },
    { ikon: 'arac', kalin: 'Havalimanı transferi', kuyruk: ': misafir alındı', kim: 'Oda 402 · şoför Ali', rozet: 'Yolda', tur: 'tamam' },
    { ikon: 'uyari', kalin: 'Oda 307', kuyruk: ' temizlenemedi', kim: 'Misafir odada', rozet: 'Yönetime bildirildi', tur: 'uyari' },
    { ikon: 'kisi', kalin: 'Yeni personel', kuyruk: ' eklendi', kim: 'Zeynep · resepsiyon', rozet: 'Tanımlandı', tur: 'tamam' },
    { ikon: 'anahtar', kalin: 'Duş arızası', kuyruk: ' temizlikte bulundu', kim: 'Oda 210 · Ayşe', rozet: 'Teknik servise iletildi', tur: 'atandi' },
    { ikon: 'yatak', kalin: 'Oda 105', kuyruk: ' misafir girişi yapıldı', kim: 'Resepsiyon · 14:05', rozet: 'Dolu', tur: 'tamam' }
  ];

  var sira = 0;
  var sayac = null;

  function satirYap(olay) {
    var li = document.createElement('li');
    li.className = 'olay olay--yeni';

    var ikon = document.createElement('span');
    ikon.className = 'olay-ikon';
    ikon.setAttribute('aria-hidden', 'true');
    // Simge dosyadan gelir (simgeler.svg); uygulamadaki çizimin aynısıdır.
    var SVG = 'http://www.w3.org/2000/svg';
    var cizim = document.createElementNS(SVG, 'svg');
    cizim.setAttribute('class', 'simge');
    var kullan = document.createElementNS(SVG, 'use');
    kullan.setAttribute('href', '/simgeler.svg#' + olay.ikon);
    cizim.appendChild(kullan);
    ikon.appendChild(cizim);

    var metin = document.createElement('span');
    metin.className = 'olay-metin';

    var ustSatir = document.createElement('span');
    var kalin = document.createElement('b');
    kalin.textContent = olay.kalin;
    ustSatir.appendChild(kalin);
    ustSatir.appendChild(document.createTextNode(olay.kuyruk));

    var kim = document.createElement('span');
    kim.className = 'olay-kim';
    kim.textContent = olay.kim;

    metin.appendChild(ustSatir);
    metin.appendChild(kim);

    // Önce "işleniyor", sonra sonucu. Beklemeden sonuç yazmak gerçeği anlatmazdı.
    var rozet = document.createElement('span');
    rozet.className = 'rozet';
    rozet.textContent = 'işleniyor…';

    li.appendChild(ikon);
    li.appendChild(metin);
    li.appendChild(rozet);

    window.setTimeout(function () {
      rozet.textContent = olay.rozet;
      rozet.className = 'rozet rozet--' + olay.tur;
    }, SONUC_GECIKMESI_MS);

    return li;
  }

  function akit() {
    var olay = olaylar[sira % olaylar.length];
    sira += 1;

    liste.insertBefore(satirYap(olay), liste.firstChild);

    while (liste.children.length > EN_FAZLA_SATIR) {
      liste.removeChild(liste.lastElementChild);
    }
  }

  function basla() {
    if (sayac === null) sayac = window.setInterval(akit, ARALIK_MS);
  }

  function dur() {
    if (sayac !== null) {
      window.clearInterval(sayac);
      sayac = null;
    }
  }

  // Sekme arka plandayken boşuna çalışmaz; geri dönünce kaldığı yerden devam eder.
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) dur();
    else basla();
  });

  basla();
})();
