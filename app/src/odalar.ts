// QR'daki koddan odayı bulmak.
// Önce telefon (offline çalışır), oda telefonda yoksa ve internet varsa Ortak Beyin'e sorulur.
// Ortak telefonda önceki kişinin odaları depoda kalabilir: oda ancak aktif kişinin bilinen üyeliği olan
// oteldeyse verilir. Veri silinmez, yalnızca erişim engellenir.
import { telefonDeposu, type KontrolListesi, type Oda, type Urun } from './telefonDeposu';
import { ortakBeyin } from './ortakBeyin';
import { cevrimici } from './olaylar';
import { kimlikliKart } from './kimlik';
import { aktifBaglam, ayniBaglamMi } from './kullanici';
import { telefondakiUyelikler } from './oturum';

export type UzaktanOdaGetirici = (kod: string, kisi: string) => Promise<Oda | null>;

const ortakBeyindenOda: UzaktanOdaGetirici = async (kod, kisi) => {
  const kart = await kimlikliKart(kisi);
  if (!kart) return null;                        // kimliksiz soru gönderilmez (karar 029)
  const { data } = await ortakBeyin()
    .from('rooms')
    .select('id, hotel_id, number, floor, staff_code')
    .eq('staff_code', kod)
    .eq('is_active', true)
    .setHeader('Authorization', kart.yetki)
    .maybeSingle();
  return (data as Oda | null) ?? null;
};

// Aynı kişinin son bilinen üyeliği; kart süresi dolmuş olsa da çevrimdışı çalışma sürer.
// Çok otelli kişi için ölçü aktif otel değil, üye olunan otellerdir.
// Telefondaki kayıt bozulmuş olabilir: geçersiz öğe izin vermez, hata da üretmez.
function otelYetkiliMi(kisi: string, otelId: string): boolean {
  if (!otelId) return false;
  const uyelikler: unknown[] = telefondakiUyelikler(kisi) ?? [];
  return uyelikler.some((uyelik) => (uyelik as { hotel_id?: unknown } | null)?.hotel_id === otelId);
}

export async function odayiBul(kod: string, uzaktanGetir: UzaktanOdaGetirici = ortakBeyindenOda): Promise<Oda | null> {
  const baglam = aktifBaglam();
  const kisi = baglam.kullanici;
  if (!kisi) return null;
  const kullanilabilir = (oda: Oda) => ayniBaglamMi(baglam) && otelYetkiliMi(kisi, oda.hotel_id);

  const telefondaki = await telefonDeposu.odalar.where('staff_code').equals(kod).first();
  if (!ayniBaglamMi(baglam)) return null;        // okuma sürerken kişi ya da otel değişti
  if (telefondaki && kullanilabilir(telefondaki)) return telefondaki;

  if (!cevrimici()) return null;
  const uzaktaki = await uzaktanGetir(kod, kisi).catch(() => null);
  if (!uzaktaki || !kullanilabilir(uzaktaki)) return null;

  // Son yazma anı denetimi: geç gelen cevap yeni kişinin telefonuna yazılmaz (paketiIndir ile aynı kural).
  // Yazma beklerken kişi ya da yetki değişirse işlem hata ile bitirilir, Dexie yazmayı geri alır.
  let gecersizKaldi = false;
  try {
    await telefonDeposu.transaction('rw', telefonDeposu.odalar, async () => {
      if (!kullanilabilir(uzaktaki)) gecersizKaldi = true;
      else {
        await telefonDeposu.odalar.put(uzaktaki);
        gecersizKaldi = !kullanilabilir(uzaktaki);
      }
      if (gecersizKaldi) throw new Error('Oda yazımı geri alındı.');
    });
  } catch (hata) {
    if (!gecersizKaldi) throw hata;              // gerçek depo hatası saklanmaz
    return null;
  }
  return kullanilabilir(uzaktaki) ? uzaktaki : null;
}

// Otelin temizlik kontrol listesi (telefondaki paketten). Yoksa boş liste: yine de "Oda Hazır" denebilir.
export async function kontrolListesiniGetir(otelId: string): Promise<KontrolListesi | undefined> {
  return telefonDeposu.kontrolListeleri.where('hotel_id').equals(otelId).first();
}

// Otelin depo ürünleri (telefondaki paketten), ada göre sıralı
export async function urunleriGetir(otelId: string): Promise<Urun[]> {
  const urunler = await telefonDeposu.urunler.where('hotel_id').equals(otelId).toArray();
  return urunler.sort((a, b) => a.name.localeCompare(b.name, 'tr'));
}
