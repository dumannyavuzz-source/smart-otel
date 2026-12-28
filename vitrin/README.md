> **8 Aralık 2026 — site yeni uygulamaya bağlandı:** Site artık panel.oteldijital.com'daki uygulamayı (otel-backend) tanıtır. "Giriş Yap" düğmeleri `https://panel.oteldijital.com/login` adresine, "Ücretsiz Deneme İsteyin" düğmeleri `/iletisim` sayfasına gider (kendi kendine kayıt gelene kadar deneme davet koduyla elle açılır). app.oteldijital.com eski bir uygulamadır; siteden ona bağlantı verilmez. Fiyatlar henüz açıklanmadığı için fiyat sayfasında rakam ve paket yoktur. İletişim formu kaldırıldı; yerine Ara / WhatsApp / E-posta düğmeleri kondu (0530 451 58 16 · info@oteldijital.com). Ekran görüntüleri yeni uygulamadan alındı (gorseller/uygulama/README.md). Uygulamada olmayan özellik anlatılmaz.
>
> **31 Ekim 2026 — tek ürün düzenlemesi:** Tanıtım sitesi yalnız OtelDijital operasyon yazılımını sunar. Dijital Vitrin ve Teknolojik Altyapı hizmet sayfaları, menüleri ve teklif metinleri kaldırıldı. Eski adresler /ic-operasyon sayfasına yönlendirilir.
>
> Dört boş blok yerine mevcut uygulama bileşenlerinden, yalnız yerel örnek verilerle alınan JPEG ekran görüntüleri kullanılır. Görseller /gorseller/uygulama altında; paylaşım kartı /paylasim.jpg adresindedir. HTML artık eski boş AVIF/WebP dosyalarını seçmez. Ayrıntılar ilgili görsel klasörünün README dosyasında.
>
> İletişim formunda hizmet seçimi kaldırıldı; mevcut sunucu kuralıyla uyum için konu alanı Diğer olarak gönderilir. Veritabanı ve onay şartı değiştirilmedi. Aşağıdaki eski ekran alma araçları bu düzenlemede çalıştırılmadı; gerçek hesap veya profil kullanılmadı.
>
> Mevcut yayın altyapısı ve uygulama projesi korunur. Site değişikliği 97ade25 tabanlı ayrı dalda hazırlanmıştır; main dalında bekleyen Aşama 1 kayıtlarıyla birlikte gönderilmemelidir.

# vitrin/ — OtelDijital Tanıtım Sayfaları

Dışarıya bakan **altı sayfa**: ürünü ve hizmetleri anlatır. Birincil çağrı sitenin her yerinde aynı cümledir:
**"Ücretsiz Deneme İsteyin"** (2026-12-08; önceki "30 Gün Ücretsiz Dene" · `docs/decisions/015-cta-birligi.md`).
Görsel dili "Sakin Lüks — Aydınlık Premium"dur (`DESIGN_SYSTEM.md`).
Personel yazılımı (`app/`) ile **hiçbir ortak kodu yoktur**; bilerek böyledir.

## Altı sayfa, altı konu

Ana kural (Genel Müdür, 2026-09-21 · karar `docs/decisions/008-vitrin-sayfa-mimarisi.md`):
**her sayfa yalnızca kendi konusunun uzmanıdır.** Bir sayfa diğer hizmetleri yeniden anlatmaz.

| Sayfa | Ne anlatır |
|---|---|
| `index.html` — **Ana Sayfa** (adres `/`) | Şirket vitrini, **yedi bölüm**: hero · nedir (üç alanın özeti) · hangi sorunları çözer · nasıl çalışır (özet) · ne kazandırır · sık sorulanlar · üç hizmet eşit. Ayrıntı isteyen içerik buraya değil, `/ic-operasyon` sayfasına gider (`docs/decisions/017`) |
| `ic-operasyon.html` (adres `/ic-operasyon`) | Ana ürünün ayrıntılı tanıtımı: operasyonun üç alanı (zikzak) · döngü hikâyesi · kim ne yapar · ekranlar · raporlama · şifre yönetimi · ne kazandırır (tam) |
| `fiyatlandirma.html` (adres `/fiyatlandirma`) | Dört paket (personel yazılımındaki ödeme duvarıyla aynı) ve fiyatla ilgili dört soru |
| `iletisim.html` (adres `/iletisim`) | Sitedeki **tek** form. Bütün "Bilgi Al" / "Teknik Destek Al" düğmeleri buraya gelir |

Menüde beş sözcük vardır ve **hiçbiri kök adrese gitmez** (denetim · Madde 15): İç Operasyon → `/ic-operasyon`.
Ana sayfaya logodan ve alt bölümdeki "Ana Sayfa" bağlantısından ulaşılır.

Bunların dışında dört **yasal sayfa** vardır (`/kvkk`, `/gizlilik-politikasi`, `/cerez-politikasi`,
`/kullanim-sartlari`). Menüde görünmezler; yalnızca alt bölümden ve iletişim formundan bağlanırlar.
**Dördünün de metni yazılıdır** (2026-09-22 · `docs/decisions/025`).

Ana sayfadaki Dijital Vitrin ve Teknolojik Altyapı "kapıları" birer cümle ve birer düğmedir; hizmetin
kendisi orada anlatılmaz. Aynı kural her sayfanın sonundaki iki kapı için de geçerlidir.

## Neden ayrı duruyor?

- Vitrin herkese açıktır, personel yazılımı ise otelin içidir. İkisini aynı pakete koymak, ziyaretçiye
  personel yazılımını da indirtirdi.
- Vitrinde çerçeve, paket **yok**: birkaç dosya, sıfır bağımlılık. Telefonda anında açılır.
  Tek "derleme" adımı, dağıtımda ayar dosyasını üreten bir satırlık kabuk betiğidir (aşağıda).
- Personel yazılımının servis çalışanı (PWA) tanıtım sayfalarını önbelleğe almaz; tanıtım sayfaları da onun
  oturumuna dokunmaz.

## Dosyalar

| Dosya | Ne yapar |
|---|---|
| `index.html` | Ana sayfa (şirket vitrini): hero (kodla çizilmiş telefon), "nedir" + üç alanın özeti, "hangi sorunları çözer" (iki sütunlu karşılaştırma), "nasıl çalışır" özeti, değerler, sık sorulanlar, üç kapı, kapanış. **Yedi bölüm sınırı vardır** |
| `ic-operasyon.html` | Ana ürünün detay sayfası: üç zikzak blok, döngü hikâyesi (ekran kesitleriyle), "kim ne yapar", keşif alanı, raporlama, şifre notu, değerlerin tam hâli |
| `fiyatlandirma.html` | Sayfa başı, tarife (dört plan), sık sorulanlar, kapanış |
| `iletisim.html` | Sayfa başı, adaçayı blok içinde form, "hangi konu hangi sayfada" listesi. **KVKK onayı açık eylemle alınır** (denetim · Madde 13 · `docs/decisions/021`): kutu işaretlenmeden form gönderilmez, veritabanı da onaysız satırı kabul etmez |
| `kvkk.html` · `gizlilik-politikasi.html` · `cerez-politikasi.html` · `kullanim-sartlari.html` | **Dört yasal metin** (2026-09-22 · `docs/decisions/024` ve `025`). Ortak düzen: `.yasal--metin` — sola yaslı, satır uzunluğu 68 karakterle sınırlı. Dördü de `index, follow` ve sitemap içindedir. **Metinler siteyle uyumlu olmak zorundadır:** KVKK sayfası formda alınan altı alanı, adres özetini ve **12 aylık saklama süresini** sayar; Gizlilik ve Çerez sayfaları "çerez yok, üçüncü taraf yok" der; Kullanım Şartları'ndaki para birimi, KDV ve iptal cümleleri `/fiyatlandirma` sayfasıyla birebir aynıdır. Biri değişirse diğeri de değişir |
| `hesap-silme.html` | **Hesap silme rehberi** (2026-12-28). Google Play'e verilecek adres. Uygulamadaki "Hesabımı sil" bölümü ve KVKK'nın saklama süresi bölümüyle aynı şeyi söyler; biri değişirse üçü de değişir |
| `gorseller/uygulama/` | Uygulama ekran görüntüleri (denetim · Madde 1): dört ekran × iki uzantı = sekiz dosya. Bugün hepsi **geçici yer tutucudur** (`araclar/gecici-gorsel-uret.js` üretir; grafit zemin, şampanya blok, 780 × 1688). Gerçek görüntüler **aynı adlarla üzerine yazılır** — HTML'in değişmesi gerekmez. Klasördeki `README.md` ayrıntıyı anlatır |
| `stil.css` | Beş sayfanın ortak görünümü: "Sakin Lüks — Aydınlık Premium" — uçuk krem zemin (#f9f8f6), antrasit yazı (#1c1c1a), adaçayı iletişim bloğu, şampanya yalnızca ana düğmenin zemininde, bronz yazı vurgusunda; serif başlık (Cormorant Garamond) + Inter — ikisi de `yazilar/` altından, kendi alan adımızdan. Tek kaynak `DESIGN_SYSTEM.md`, kararlar `docs/decisions/007`, `008` ve `009` |
| `hareket.js` | Canlı akış animasyonu (yalnızca ana sayfada iş görür). Liste HTML'de zaten doludur; bu dosya yalnızca üstüne yeni satır ekler |
| `etkilesim.js` | Altı etkileşim: kaydırdıkça beliren döngü hikâyesi, keşif alanındaki ekran değiştirme, görününce dolan check-up panosu, Ortak Beyin'e yazan iletişim formu ve kaydırınca üst çubuğa gelen ince çizgi. Her biri kendi öğesini bulamazsa sessizce durur; bu yüzden aynı üç betik bütün sayfalarda durabilir. **İçerik hiçbir koşulda betiğe emanet edilmez** (denetim · Madde 11 · `docs/decisions/019`): gizlemeyi betik yapar, ekranda olan hiç gizlenmez, kurulum hata verirse gizleme geri alınır ve gözcü çalışmazsa üç saniye sonra her şey açılır |
| `ayarlar.ornek.js` | Ayar dosyasının örneği: Supabase adresi ve ziyaretçi anahtarı. Gerçeği (`ayarlar.js`) git'e girmez |
| `../ayarlar-uret.sh` (depo kökünde) | Vercel derleme komutu: ortam değişkenlerinden `vitrin/ayarlar.js` üretir; değişken eksik ya da anahtar gizliyse dağıtımı durdurur |
| `yazilar/*.woff2` | İki yazı ailesinin kendi kopyası (denetim · Madde 12): Cormorant Garamond (düz + italik) ve Inter, her biri latin ve latin-ext alt kümesiyle — altı dosya, 242 KB. Dışarıdan yazı çekilmez. Bu dosyalar bir yıl önbelleğe alınır (`vercel.json`), bu yüzden **içeriği değişen dosyanın adı da değişmelidir**; yenilemek için `araclar/font-indir.js` çalıştırılır ve `stil.css` başındaki `@font-face` blokları güncellenir |
| `simge.svg` · `dokunma-simgesi.png` | Sekme simgesi ve telefon ana ekranı simgesi: koyu plaka üstünde şampanya kare. Sayfa aydınlık ama simge koyu kalır: krem bir simge açık renkli sekme çubuğunda kaybolurdu (`docs/decisions/009`). PNG, kütüphanesiz küçük bir Node betiğiyle üretildi (aşağıda) |
| `paylasim.html` → `paylasim.png` | Bağlantı paylaşılınca görünen 1200×630 kart. HTML kaynaktır, PNG ondan üretilir (aşağıda). Beş sayfa da aynı kartı kullanır. **Tema değişirse bu dosya da değişir ve PNG yeniden üretilir** |
| `404.html` · `500.html` | Markalı hata sayfaları (denetim · Madde 3). Varlık yolları **kök adreslidir** (`/stil.css`): bu sayfalar herhangi bir adreste açılabilir, göreli yol biçimsiz sayfa üretirdi. `noindex` ve sitemap dışı |
| `robots.txt` · `sitemap.xml` | Arama motoru yönlendirmesi. **Kanonik host `www.oteldijital.com`** (denetim · Madde 8 · `docs/decisions/016`): canonical, og:url, sitemap ve robots aynı hostu gösterir. Sitemap dosyasında **on** adres listelidir: altı tanıtım sayfası ve dört yasal sayfa. `paylasim`, `404` ve `500` dışarıdadır |
| `../vercel.json` (depo kökünde) | Uzantısız adresler (`cleanUrls`) ve yayın başlıkları: içerik güvenlik politikası (CSP) ile diğer koruyucu başlıklar. Vercel bu dosyayı yalnızca Root Directory içinde arar; o yüzden kökte durur. **Bu dosyaya yorum satırı yazılmaz** — aşağıdaki nota bakın. HSTS başlığı buradadır: `max-age=63072000; includeSubDomains; preload` (denetim · Madde 14 · `docs/decisions/022`); preload listesine **başvuru yapılmadı**, o ayrı ve geri alınması zor bir adımdır |

## Bakmak için

Derleme gerekmez, küçük yerel sunucuyla açılır (Node yeterlidir, paket yok):

```bash
node araclar/sunucu.js "$(pwd)/vitrin"     # sonra tarayıcıda http://localhost:5180
```

İletişim formunun bilgisayarda da çalışması için `ayarlar.ornek.js` dosyasını `ayarlar.js` adıyla
kopyalayıp iki değeri doldurun (`app/.env` içindekilerle aynı). Dosya yoksa sayfa yine açılır;
yalnızca form "gönderilemedi" der ve e-posta adresini gösterir.

> **Not:** Sayfalar artık `file://` ile açılmaz. Bağlantılar uzantısız ve kök adresli olduğu için (`/dijital-vitrin`)
> yalnızca sunucu üzerinden gezilebilir. Bu, yayındaki davranışla birebir aynı olması içindir.

## Paylaşım görseli (Open Graph)

Fotoğraf yok; kart da sitenin kendisi gibi kodla çizilir. `paylasim.html` kaynağı değişirse PNG yeniden üretilir
(Edge/Chrome ile, kurulum gerekmez):

```bash
"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless=new --hide-scrollbars   --window-size=1200,630 --screenshot="$(pwd)/vitrin/paylasim.png" "file:///$(pwd)/vitrin/paylasim.html"
```

## Araçlar (depo kökündeki `araclar/`)

Üçü de kütüphanesizdir ve depo kökünde durur: `vitrin/` Vercel'in yayın klasörü olduğu için içine geliştirme aracı konmaz.

| Dosya | Ne yapar |
|---|---|
| `sunucu.js` | Verilen klasörü `http://localhost:5180` adresinde açar. Yayındaki gibi **uzantısız adresleri** anlar (`/fiyatlandirma` bulunamazsa `fiyatlandirma.html` denenir) ve bulunamayan adreste **404.html dosyasını HTTP 404 ile** döndürür |
| `tasma-denetimi.html` | Sayfayı 320–1400 px arası yedi genişlikte iframe içinde açar, sayfa dışına taşan öğeleri listeler. Geçici olarak `vitrin/` içine kopyalayıp sunucuyla açın (`http://localhost:5180/tasma-denetimi.html`); sonuç sayfanın altına yazılır. İşi bitince kopyayı silin. **Not:** dosyanın içindeki `index.html` adı elle değiştirilerek diğer sekiz sayfa da ölçülür |
| `dokunma-simgesi-uret.js` | `dokunma-simgesi.png` üretir (180×180, koyu plaka üstünde şampanya kare): `node araclar/dokunma-simgesi-uret.js vitrin/dokunma-simgesi.png` |
| `ekran-goruntusu-al.js` | **Gerçek uygulamadan** telefon ölçüsünde (390×844, 2x) ekran görüntüsü alır ve WebP'ye çevirir. Aşağıdaki "Ürün ekran görüntüleri" bölümüne bakın |
| `kaynak-notu-taramasi.js` | **Vitrin taraması — iki denetim** (karar 024–027): `node araclar/kaynak-notu-taramasi.js`. (1) Sayfaların GÖRÜNEN metninde dosya adı, karar numarası, "Genel Müdür kararı" gibi iç izleri arar ve her `<!--` için bir `-->` olduğunu sayar. (2) Sayfada adı geçen her görsel, stil ve betik dosyası gerçekten yerinde mi ve **gerçekten o biçimde mi** bakar (WebP'nin adını `.avif` yapmak kırık görsel demektir). Temizse 0, sorun varsa 1 döner. HTML ya da görsel değişen her işten sonra çalıştırılır |
| `gecici-gorsel-uret.js` | **Geçici yer tutucu görselleri** yazar: `node araclar/gecici-gorsel-uret.js`. Sekiz dosya (dört ekran × avif + webp), 780 × 1688. **Gerçek görsellerin üzerine yazmaz:** klasördeki dosya yer tutucudan farklıysa dokunmaz. Baytlar betiğin içinde gömülüdür — bu bilgisayarda AVIF kodlayıcı yok, tarayıcı da AVIF yazamıyor |

> **Uyarı:** Telefon genişliğini ölçmek için tarayıcıyı `--window-size=390,844` ile açmak **yanıltır**:
> Windows pencereyi en az ~500 px yapar, sayfa 500 px'e göre dizilir, ekran görüntüsü 390 px'e kırpılır.
> Doğru ölçüm iframe içinde yapılır — `tasma-denetimi.html` bu yüzden iframe kullanır.

## Ürün ekran görüntüleri (denetim · Madde 1)

Sitedeki bütün "ekranlar" bugün CSS ile çizilmiş **temsillerdir**; tek bir `<img>` yoktur. Dış denetim
bunu yayın engeli saydı: ziyaretçi ürünün gerçekten var olduğunu göremiyor. Karar, temsilleri
kaldırmak değil, **yanlarına gerçeğini koymaktır.**

Görseller `vitrin/gorseller/` klasöründe durur ve şu kurallara uyar:

| Kural | Değer |
|---|---|
| Biçim | WebP, 2x (780×1688 piksel = 390×844 telefon ölçüsü) |
| Ağırlık | Her biri **≤ 250 KB**; toplam sayfa ağırlığı ≤ 1,5 MB |
| Sunum | Kendi alan adımızdan. CSP `img-src 'self' data:` — üçüncü parti barındırma çalışmaz |
| İlk görsel | `fetchpriority="high"`, `loading` **yok** (LCP görseli) |
| Diğerleri | `loading="lazy"` + `decoding="async"` |
| Boyut | `width`/`height` her zaman yazılır (CLS olmasın) |
| `alt` | Bilgi taşır: "Kat görevlisinin telefonu: Oda 204, üç büyük buton" — "ekran görüntüsü" demez |
| Veri | Gerçek otel/kişi bilgisi görünmemeli. Örnek veriyle çekilir; görselin altında "örnek veri" yazar |

### Nasıl alınır?

Ekranlar giriş ister; başsız tarayıcı kendi başına giriş yapamaz. Araç bu yüzden **sizin bir kez giriş
yaptığınız tarayıcı profilini** ödünç alır. Şifre hiçbir yere yazılmaz, hiçbir yere gönderilmez.

```bash
# 1) Uygulamayı çalıştırın
cd app && npm run dev

# 2) Yalnızca bu iş için ayrı bir profille tarayıcı açıp GİRİŞ YAPIN
"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --user-data-dir=C:/tmp/od-profil http://localhost:5173

# 3) Aynı profili vererek aracı çalıştırın
node araclar/ekran-goruntusu-al.js C:/tmp/od-profil
```

Araç dört ekranı çeker: kat görevlisi üç buton · müdür kumandası · iş emri · teslimat uyuşmazlığı.
Oda ve iş kodlarını `araclar/ekran-goruntusu-al.js` içindeki `EKRANLAR` listesine yazmanız gerekir;
kodları `docs/test-listesi.md` sonundaki SQL sorgusu döker.

Aracın iki küçük numarası var, ikisi de bir sebebe dayanıyor: uygulama 390 px'lik bir **iframe** içinde
açılır (Windows pencereyi en az ~500 px yaptığı için doğrudan ölçmek yanıltır) ve WebP çevirisi
**tarayıcının kendi kodlayıcısıyla** yapılır (bilgisayarda cwebp/ImageMagick yok, yeni bağımlılık da
eklenmedi). Boru hattı vitrin sayfasıyla denendi: 780×1688, 62 KB.

## Mobil ve performans notları

- Sayfalarda artık **altı `<img>`** vardır: `/` sayfasında iki, `/ic-operasyon` sayfasında dört ekran görüntüsü
  (karar 024 ve 027). Her biri `<picture>` içinde avif + webp olarak verilir, `width`/`height` her zaman
  yazılıdır (780 × 1688) ve CSS `height: auto` der — oran bu ikisinden hesaplandığı için görsel inmeden
  yeri ayrılır, indiğinde sayfa **zıplamaz**. İlk ikisi `fetchpriority="high"`, diğerleri `loading="lazy"`.
  Bunların dışındaki her "ekran" hâlâ kodla çizilmiş temsildir.
- Yazı: başlıklar Cormorant Garamond (400–500 + italik), gövde Inter (400–500), telefon maketindeki sayılar
  cihazın kendi monospace yazısı. Kalın (600+) yazı yoktur.
- **Yazı dosyaları depodadır** (denetim · Madde 12 · `docs/decisions/020-font-self-host.md`): `yazilar/` altında
  altı woff2, toplam 242 KB. Google Fonts bağlantısı **hiçbir sayfada yoktur**; sayfalar **sıfır üçüncü taraf
  isteği** yapar. İlk görünen iki Cormorant dosyası `<link rel="preload">` ile öne alınır, hepsinde
  `font-display: swap` vardır. Ölçüldü: ilk boya (FCP) **460–536 ms → 208–272 ms**.
- **Erişilebilirlik tabanları** (denetim · Madde 10 · `docs/decisions/018-erisilebilirlik.md`):
  sayfa metni en az **13 piksel**, kontrast en az **4,5:1** (dört zeminde de ölçüldü), mobilde
  dokunma alanı en az **44 piksel**. Telefon maketinin içi bu kuralların dışındadır: orası bir
  ürün ekranının küçültülmüş resmidir. Yeni renk ya da boyut eklenirken bu tabanlar korunur.
- Betikler `defer` ile yüklenir; sayfa metni betikleri beklemez.
- **Menü telefonda açılır kutudur** (denetim · Madde 6 · `docs/decisions/014-mobil-menu.md`).
  Üst çubuk tek satır: marka · menü düğmesi · "Ücretsiz Deneme İsteyin". Düğmeye dokununca beş sayfa listelenir.
  Yapı `<details>`/`<summary>` üzerine kuruludur: klavye ve ekran okuyucu desteği tarayıcıdan gelir.
  **Betik yüklenmezse liste açık gelir** (HTML'de `open` yazar), yani hiçbir sayfa erişilmez kalmaz.
  Bütün sayfalar alt bölümde de listelenir.
- **Sayfada adı geçen her dosya yerinde mi?** (karar 027) Aynı betik ikinci bir denetim yapar: `<picture>`
  seçtiği dosyayı bulamazsa bir alttakine **düşmez**, ziyaretçi kırık görsel görür. Bu yüzden her `src`,
  `srcset` ve `href` hedefi diskte aranır, uzantısıyla içeriği karşılaştırılır. Dağıtımda üretilen
  `ayarlar.js` bu denetimin dışındadır.
- **Kaynak notu sızıntısı taranır** (karar 024–025): bir HTML yorumunun açılış satırı silinirse iç notumuz
  ziyaretçiye düz metin olarak görünür — bu bir kez canlıda yaşandı. Tarama artık elle değil betikle yapılır:
  `node araclar/kaynak-notu-taramasi.js`. Sayfaların GÖRÜNEN metninde `-->`, `<!--`, `etkilesim.js`,
  `stil.css`, `docs/decisions`, "Genel Müdür kararı" gibi izleri arar. **13 sayfa temiz.**
- Yatay taşma denetimi 320–1400 px arası yedi genişlikte yapıldı; **beş sayfada da hiçbir öğe sayfa dışına çıkmıyor**.
  Hero'daki telefonun kenardan taşması yalnızca yanlarda boşluk varken (≥ 1240 px) açıktır.

## Yayınlamak

Vercel'de **ikinci bir proje** olarak yayınlanır. Derleme depo kökünden başlar (betik ve `vercel.json` bu yüzden köktedir):
**Root Directory boş** (depo kökü) · Build Command `sh ayarlar-uret.sh` · **Output Directory `vitrin`** ·
ortam değişkenleri `SUPABASE_URL` ve `SUPABASE_ANON_KEY` (`docs/deployment-checklist.md` · 6.1 ve 6.7).

| Adres | Ne çalışır |
|---|---|
| `oteldijital.com` | Ana sayfa (iç operasyon) |
| `oteldijital.com/dijital-vitrin` · `/teknolojik-altyapi` · `/fiyatlandirma` · `/iletisim` | Diğer dört sayfa |
| `panel.oteldijital.com` | Personel uygulaması (otel-backend, ayrı depo). Vitrindeki "Giriş Yap" düğmeleri `/login` sayfasına gider |
| `app.oteldijital.com` | Eski uygulama (`app/`). Siteden bağlantı verilmez (2026-12-08) |

> **`vercel.json` dosyasına ASLA yorum yazılmaz.** JSON'da yorum yoktur; yaygın `"//": "..."` hilesi de burada
> çalışmaz. Vercel dosyayı katı bir şemaya göre doğrular ve tanımadığı her anahtarda dağıtımı durdurur:
> *"Invalid request: should NOT have additional property '//'."* Bu, 2026-09-21'de bir kez yaşandı.
> Ayarların gerekçesi bu dosyaya (README) ya da `docs/decisions/` altına yazılır, `vercel.json` içine değil.
>
> Değişiklikten sonra dosyanın hâlâ geçerli olduğu tek satırla denetlenir:
> ```bash
> node -e "require('./vercel.json'); console.log('geçerli')"
> ```

**Adresler uzantısızdır.** Yayında bunu depo kökündeki `vercel.json` içindeki `"cleanUrls": true` sağlar;
`.html` ile gelen istek kalıcı olarak uzantısız adrese yönlenir. `"trailingSlash": false` ile adres sonuna
eğik çizgi konmaz, böylece aynı sayfanın iki adresi olmaz. Bilgisayarda
`araclar/sunucu.js` aynı davranışı taklit eder. Dosya adları diskte `.html` kalır, sayfalardaki bağlantılar uzantısız yazılır
(Genel Müdür kararı, 2026-09-21 · `docs/decisions/008`).

Alan adları Genel Müdür tarafından onaylandı (2026-09-16). Sayfalardaki bağlantılar:
2026-12-08'den beri: "Giriş Yap" (üst çubuk ve alt bölüm) `https://panel.oteldijital.com/login` adresine, "Ücretsiz Deneme İsteyin" ve "Teklif/Bilgi" düğmeleri `/iletisim` sayfasına gider. E-posta adresi `info@oteldijital.com`'dur.

**İletişim artık tek kanal değil** (denetim · Madde 2 · `docs/decisions/010`): on iki sayfanın alt
bölümünde kurumsal künye (marka · telefon · şehir) görünür; şirket henüz kurulmadığı için ticari unvan yazılmaz (2026-12-09); `/iletisim` sayfasında Ara, WhatsApp ve
E-posta düğmeleri vardır. Telefon bağlantısı boşluksuz yazılır (`tel:+905304515816`), WhatsApp
adresinde `+` ve boşluk yoktur (`wa.me/905304515816`). Vergi dairesi satırı yer tutucuydu, kaldırıldı.
Künye bloğu on iki dosyada birebir aynıdır: biri değişirse hepsi değişmelidir.

**Ziyaretçi ölçümü yoktur** (`docs/decisions/030`): sayaç 2026-12-28'de kaldırıldı. Geri gelirse önce
gizlilik ve çerez sayfaları güncellenir.

**KVKK ya da kullanım şartları değişirse** uygulamadaki sürüm tarihi de aynı gün değişir
(otel-backend · `src/lib/legal.ts`); kaydolan kişi hangi metni onayladıysa o tarih saklanır.

**İletişim formu Ortak Beyin'e yazar.** Form yalnızca İletişim sayfasındadır (`/iletisim`) — ikinci bir kopyası yoktur.
"Gönder" mesajı Supabase'deki `iletisim_formu` tablosuna bırakır; sayfa yenilenmez, alanların yerini onay ekranı alır.
Ziyaretçi anahtarı bu tabloya yalnızca yazabilir, okuyamaz; kimse silemez. Aynı adresten saatte 5, toplamda
300 mesajdan fazlası reddedilir. Mesajlar Supabase panelinden okunur. Sayfalar depo kökündeki `vercel.json` ile
içerik güvenlik politikası (CSP) altında yayınlanır: betik yalnızca kendi alanından, bağlantı yalnızca
`*.supabase.co`. Ayrıntı ve canlı doğrulama: `docs/security/007-iletisim-formu.md`.

Alt bölümdeki yasal bağlantılar ve formun altındaki KVKK bağlantısı **dört yasal sayfaya** gider:
`/kvkk` · `/gizlilik-politikasi` · `/cerez-politikasi` · `/kullanim-sartlari`. **Dördünün de metni
yazılıdır** (2026-09-22): hepsi `index, follow` etiketlidir ve `sitemap.xml` içindedir.

Yeni bir yasal sayfa açılırsa metin girilene kadar `noindex` durur; metin girilince iki şey yapılır:

1. O sayfanın `<meta name="robots">` etiketi `noindex, follow` → `index, follow` olur.
2. Sayfa `sitemap.xml` dosyasına eklenir.

**Yasal metinler ürünle aynı şeyi söylemek zorundadır.** İletişim formu kayıtları **en fazla 12 ay**
saklanır (Genel Müdür kararı, 2026-09-22); bu süre KVKK metninde yazılıdır ve silme işi bugün
elle yapılır (`docs/deployment-checklist.md` · 6.23). Kullanım Şartları'ndaki ücret ve iptal
cümleleri `/fiyatlandirma` sayfasının şeffaflık bloğuyla aynıdır; biri değişirse diğeri de değişir.

Hizmet sayfalarındaki **"Bilgi Al"** ve **"Teknik Destek Al"** düğmeleri kayıt sayfasına değil,
İletişim sayfasına (`/iletisim`) gider. Bu sayfalar deneme kaydına yönlendirmez; bu, Genel Müdür'ün açık kararıdır
(denetim · Madde 7 · `docs/decisions/015-cta-birligi.md`).

Adımlar `docs/deployment-checklist.md` · Bölüm 6'da.

## Metin ile ürün aynı mı? Evet.

Ana sayfada **"Personel şifreleri doğrudan Müdür Paneli üzerinden 5 saniyede güncellenir"** yazıyor.
Bu vaat **Aşama 19.1'de karşılandı**: Müdür Paneli → Personel → kartın üstündeki "🔑 Şifre" düğmesi.
Kutu hazır bir öneriyle açılır, müdür kaydeder ve ekranda gördüğü şifreyi kişiye söyler. Mail gitmez.

Ana sayfadaki "Müdür neleri görebilir?" listesi ve "Raporlama" bölümü, müdür panelinde gerçekten duran
şeyleri sayar (`PROJECT_BLUEPRINT.md` · 3.5): geciken işler, bekleyen onaylar, uyuşmazlıklar,
misafir alarmları, personel ve süre ortalamaları. Yeni bir vaat eklenmemiştir.

Geriye kalan açık, sayfanın vaat etmediği bir şeydir ve kayıtlıdır: personelin **kendi** şifresini değiştirme yolu
henüz yoktur (`docs/security/002-personel-kapisi-ve-panel.md` · Açık 1). Vitrin metni bunu iddia etmiyor.
