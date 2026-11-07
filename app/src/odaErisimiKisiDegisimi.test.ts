// K2 · Ortak telefonda kişi değişimi: telefonda kat1'den kalmış oda verisi olsa bile kat2, yetkisi olmayan
// otelin odasını açamaz; kendi otelinin odasını çevrimdışı açmaya devam eder.
//
// Gerçek olan: telefon deposu (IndexedDB taklidi üstünde gerçek şema), paketiIndir, cikisYap, oturumuIzle,
// odayiBul, kontrolListesiniGetir, odaHazirBeyani. Oda, QR ve adres yolu aynı noktadan geçer: OdaEkrani,
// SorunBildirEkrani ve EksikVarEkrani odayı `odayiBul(kod)` ile alır.
// Taklit olan: yalnız Supabase istemcisi (sahteBeyin, otel üyeliğine göre süzer). Ağa dokunulmaz.
// Sınır: projede tarayıcı taklidi yok, ekranın kendisi çizilmez. Test, ekranın çağırdığı erişim yolunu kapsar.
// Bütün veriler deneme verisidir.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bellekDeposu, sahteBeyin, type SahteBeyin, type Satir } from './testYardimcilari/sahteBeyin';
import { telefonDeposu } from './telefonDeposu';
import { kayitDeposu } from './kayitDeposu';
import { aktifKullaniciyiAyarla, aktifProfil } from './kullanici';

const tutucu = vi.hoisted(() => ({ beyin: null as unknown as SahteBeyin }));
vi.mock('./ortakBeyin', () => ({ ortakBeyin: () => tutucu.beyin.istemci, ayarlarTamamMi: () => true }));

const { oturumuIzle, cikisYap } = await import('./oturum');
const { paketiIndir } = await import('./postaci');
const { kontrolListesiniGetir, odayiBul } = await import('./odalar');
const { odaHazirBeyani } = await import('./beyanlar');
type Hal = Parameters<Parameters<typeof oturumuIzle>[0]>[0];

const A = 'otel-a';
const B = 'otel-b';
const KOD_A101 = 'kod-a101';
const KOD_B201 = 'kod-b201';
const B_LISTESI = ['B otelinin gizli maddesi'];

function uyelik(kisi: string, otel: string): Satir {
  return { user_id: kisi, hotel_id: otel, role: 'staff', name: `Prova ${kisi}`, job: 'housekeeping', hotels: { name: `Otel ${otel}`, demo_bitis: null } };
}
const sunucuOdasi = (id: string, otel: string, kod: string): Satir => ({ id, hotel_id: otel, number: id, floor: '1', staff_code: kod, is_active: true });

let dur: (() => void) | null = null;
let haller: Hal[] = [];
const sonHal = () => haller.at(-1);

// Kat1 gerçek paketi indirir, gerçek çıkış yapar, kat2 gerçek oturum akışıyla girer. Bayat depo böyle oluşur;
// test kurulumunda elle yazılmaz.
async function kat1denKat2yeGec() {
  const beyin = tutucu.beyin;
  beyin.oturum = { kisi: 'kat1', kart: 'gecerli' };
  localStorage.setItem('smartotel.otel', A);
  dur = oturumuIzle((h) => haller.push(h));
  await vi.waitFor(() => expect(sonHal()?.durum).toBe('var'));
  await paketiIndir();
  expect((await telefonDeposu.odalar.toArray()).map((o) => o.staff_code).sort()).toEqual([KOD_A101, KOD_B201]);

  await cikisYap();
  beyin.oturum = null;
  beyin.olayYay('SIGNED_OUT');
  await vi.waitFor(() => expect(sonHal()?.durum).toBe('yok'));
  expect(aktifProfil()).toBeNull();

  beyin.oturum = { kisi: 'kat2', kart: 'gecerli' };
  beyin.olayYay('SIGNED_IN');
  await vi.waitFor(() => expect(sonHal()?.durum).toBe('var'));
  expect(aktifProfil()?.id).toBe('kat2');
  expect(aktifProfil()?.otelId).toBe(A);
}

// Kat2'nin paketi inemez: giriş olmuş, hemen ardından bağlantı kesilmiş. Depo bayat kalır.
async function paketInemedi() {
  tutucu.beyin.agYok = true;
  await paketiIndir();
  expect(await telefonDeposu.odalar.count()).toBe(2);
}

beforeEach(async () => {
  tutucu.beyin = sahteBeyin();
  tutucu.beyin.uyelikler = [uyelik('kat1', A), uyelik('kat1', B), uyelik('kat2', A)];
  tutucu.beyin.tablolar = {
    rooms: [sunucuOdasi('a101', A, KOD_A101), sunucuOdasi('b201', B, KOD_B201)],
    checklist_templates: [
      { id: 'liste-a', hotel_id: A, name: 'A', items: ['Yatak yapıldı'], is_active: true },
      { id: 'liste-b', hotel_id: B, name: 'B', items: B_LISTESI, is_active: true },
    ],
    products: [],
  };
  haller = [];
  vi.stubGlobal('localStorage', bellekDeposu());
  vi.stubGlobal('window', new EventTarget());
  aktifKullaniciyiAyarla(null);
  await Promise.all([
    telefonDeposu.odalar.clear(),
    telefonDeposu.kontrolListeleri.clear(),
    telefonDeposu.urunler.clear(),
    kayitDeposu.kayitlar.clear(),
    kayitDeposu.fotograflar.clear(),
  ]);
});
afterEach(() => {
  dur?.();
  dur = null;
  vi.unstubAllGlobals();
});

describe('K2 · yetkisiz oda açılmaz', () => {
  it('kat2 çevrimiçi, paketi inmedi: telefonda kalan B/201 açılmaz', async () => {
    await kat1denKat2yeGec();
    await paketInemedi();
    expect(await odayiBul(KOD_B201)).toBeNull();
  });

  it('kat2 çevrimdışı, paketi inmedi: telefonda kalan B/201 açılmaz', async () => {
    await kat1denKat2yeGec();
    await paketInemedi();
    vi.stubGlobal('navigator', { onLine: false });
    expect(await odayiBul(KOD_B201)).toBeNull();
  });

  it('ekran zinciri: kat2 B listesini göremez, B için telefonda kayıt oluşmaz', async () => {
    await kat1denKat2yeGec();
    await paketInemedi();
    vi.stubGlobal('navigator', { onLine: false });

    // OdaEkrani'nin sırası: oda bulunursa listeyi getirir, "Oda Hazır" kaydı yazar.
    const oda = await odayiBul(KOD_B201);
    const liste = oda ? await kontrolListesiniGetir(oda.hotel_id) : undefined;
    if (oda) await odaHazirBeyani(oda, liste?.items ?? []);

    expect(liste?.items ?? []).not.toEqual(B_LISTESI);
    expect((await kayitDeposu.kayitlar.toArray()).filter((k) => k.otelId === B)).toHaveLength(0);
  });
});

describe('K2 · yetkili erişim korunur', () => {
  it('kat2 çevrimdışı: kendi otelinin A/101 odası açılır, kayıt kendi adına bekler', async () => {
    await kat1denKat2yeGec();
    await paketInemedi();
    vi.stubGlobal('navigator', { onLine: false });

    const oda = await odayiBul(KOD_A101);
    expect(oda?.hotel_id).toBe(A);
    await odaHazirBeyani(oda!, ['Yatak yapıldı']);

    const kayitlar = await kayitDeposu.kayitlar.toArray();
    expect(kayitlar).toHaveLength(1);
    expect(kayitlar[0]).toMatchObject({ yazanId: 'kat2', otelId: A, durum: 'bekliyor', tablo: 'room_cleanings' });
  });

  it('kat1 çevrimdışı: üyesi olduğu ikinci otelin B/201 odası açılır (aktif otel A olsa bile)', async () => {
    tutucu.beyin.oturum = { kisi: 'kat1', kart: 'gecerli' };
    localStorage.setItem('smartotel.otel', A);
    dur = oturumuIzle((h) => haller.push(h));
    await vi.waitFor(() => expect(sonHal()?.durum).toBe('var'));
    await paketiIndir();
    vi.stubGlobal('navigator', { onLine: false });

    expect((await odayiBul(KOD_B201))?.hotel_id).toBe(B);
  });
});

describe('K2 · kontrol: paket inince', () => {
  it('kat2 paketi inerse B/201 depodan kalkar; sunucu da göstermez, depoya yazılmaz', async () => {
    await kat1denKat2yeGec();
    await paketiIndir();
    expect((await telefonDeposu.odalar.toArray()).map((o) => o.staff_code)).toEqual([KOD_A101]);
    expect(await odayiBul(KOD_B201)).toBeNull();
    expect(await telefonDeposu.odalar.count()).toBe(1);
  });
});
