# 031 — Site, uygulamayla aynı renkleri ve simgeleri kullanır

**Tarih:** 2027-01-01 · **Karar:** Proje sahibi

Uygulama (panel.oteldijital.com) zümrüt yeşili ve altın renklere, Phosphor simgelerine ve anahtar logosuna geçti.
Site eski renklerde ve eski ekran görüntülerinde kalmıştı.

| Değişken (stil.css) | Yeni değer | Uygulamadaki adı |
|---|---|---|
| `--kasmir-50` zemin | `#efebe2` | `--paper` |
| `--kasmir-0` kart, üst çubuk | `#f9f7f3` | `--surface` |
| `--kasmir-100` koyu bölüm | `#ebe6db` | `--surface-2` |
| `--kasmir-200` çizgi | `#ddd6c7` | `--line` |
| `--antrasit` / `--gri` yazı | `#1c1917` / `#5c554b` | `--ink` / `--ink-soft` |
| `--sampanya` dolgu | `#c39336` | `--altin` |
| `--bronz` altın yazı ve çizgi | `#85601a` | `--brass` |
| `--marka`, `--cihaz`, `--durum-iyi` | `#14392b` | `--marka`, `--sage` |
| `--durum-sorun` | `#7a2e35` | `--terracotta` |

- Ana düğme altın dolgu ve yeşil yazıdır. Üst çubuğun düğmesi yeşildir: çubuk hep ekranda durduğu için altın yalnız sayfanın ana düğmesinde kalır.
- Köşeler: kart 12, düğme ve yazı alanı 8 piksel.
- Emoji kullanılmaz; simgeler `vitrin/simgeler.svg` dosyasından gelir ve uygulamadaki çizimlerin aynısıdır.
- Yazı tipleri değişmedi. Sitede gece görünümü yoktur.
- Uygulamada renk değişirse burası ve `vitrin/paylasim.html` birlikte değişir.
