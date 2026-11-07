// Oda erişimi: üyelik bilgisi aktif kişiye ait olmalı, oda sorgusu beklerken kişi değişirse eski sonuç
// gösterilmez ve telefona yazılmaz. Çevrimiçi yol bu kontrolü aşamaz.
// Supabase istemcisi sahteBeyin ile taklit edilir; ağa dokunulmaz. Bütün veriler deneme verisidir.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bellekDeposu, sahteBeyin, type SahteBeyin, type Satir } from './testYardimcilari/sahteBeyin';
import { telefonDeposu, type Oda } from './telefonDeposu';
import { aktifKullaniciyiAyarla } from './kullanici';

const tutucu = vi.hoisted(() => ({ beyin: null as unknown as SahteBeyin }));
vi.mock('./ortakBeyin', () => ({ ortakBeyin: () => tutucu.beyin.istemci, ayarlarTamamMi: () => true }));

const { odayiBul } = await import('./odalar');

const A = 'otel-a';
const B = 'otel-b';
const ODA_A: Oda = { id: 'a101', hotel_id: A, number: '101', floor: '1', staff_code: 'kod-a101' };
const ODA_B: Oda = { id: 'b201', hotel_id: B, number: '201', floor: '2', staff_code: 'kod-b201' };

const UYELIK_ANAHTARI = 'smartotel.uyelikler';
const uyelikYaz = (kisi: string, oteller: string[]) =>
  localStorage.setItem(UYELIK_ANAHTARI, JSON.stringify({ id: kisi, uyelikler: oteller.map((hotel_id) => ({ hotel_id })) }));
const sunucuOdasi = (oda: Oda): Satir => ({ ...oda, is_active: true });
const odaSorgulari = () => tutucu.beyin.istekler.filter((i) => i.tablo === 'rooms');
const beklet = () => {
  let birak!: () => void;
  tutucu.beyin.bekle.rooms = new Promise<void>((r) => (birak = r));
  return birak;
};

beforeEach(async () => {
  tutucu.beyin = sahteBeyin();
  tutucu.beyin.uyelikler = [{ user_id: 'kat1', hotel_id: A }, { user_id: 'kat1', hotel_id: B }, { user_id: 'kat2', hotel_id: A }];
  tutucu.beyin.tablolar = { rooms: [sunucuOdasi(ODA_A), sunucuOdasi(ODA_B)] };
  tutucu.beyin.oturum = { kisi: 'kat2', kart: 'gecerli' };
  vi.stubGlobal('localStorage', bellekDeposu());
  aktifKullaniciyiAyarla('kat2', A);
  await telefonDeposu.odalar.clear();
  await telefonDeposu.odalar.bulkPut([ODA_A, ODA_B]);
});
afterEach(() => {
  aktifKullaniciyiAyarla(null);
  vi.unstubAllGlobals();
});

describe('Üyelik bilgisi aktif kişiye ait olmalı', () => {
  beforeEach(() => vi.stubGlobal('navigator', { onLine: false }));

  it('üyelik önbelleği başka kişiye aitse telefondaki oda açılmaz', async () => {
    uyelikYaz('kat1', [A, B]);
    expect(await odayiBul(ODA_A.staff_code)).toBeNull();
    expect(await odayiBul(ODA_B.staff_code)).toBeNull();
  });

  it('üyelik önbelleği yoksa telefondaki oda açılmaz', async () => {
    expect(await odayiBul(ODA_A.staff_code)).toBeNull();
  });

  it('üyelik önbelleği bozuksa telefondaki oda açılmaz', async () => {
    localStorage.setItem(UYELIK_ANAHTARI, '{bozuk');
    expect(await odayiBul(ODA_A.staff_code)).toBeNull();
  });

  it('üyelik listesi diziyse ama kişi belirsizse telefondaki oda açılmaz', async () => {
    localStorage.setItem(UYELIK_ANAHTARI, JSON.stringify({ uyelikler: [{ hotel_id: A }] }));
    expect(await odayiBul(ODA_A.staff_code)).toBeNull();
  });

  it('kişinin bilinen üyeliği boşsa telefondaki oda açılmaz', async () => {
    uyelikYaz('kat2', []);
    expect(await odayiBul(ODA_A.staff_code)).toBeNull();
  });

  it('giriş yapmış kimse yoksa (çıkış sonrası) telefondaki oda açılmaz', async () => {
    uyelikYaz('kat1', [A, B]);
    aktifKullaniciyiAyarla(null);
    expect(await odayiBul(ODA_A.staff_code)).toBeNull();
  });

  it('kart süresi dolmuş olsa da aynı kişinin bilinen oteli çevrimdışı açılır', async () => {
    uyelikYaz('kat2', [A]);
    tutucu.beyin.oturum = { kisi: 'kat2', kart: 'dolmus' };
    tutucu.beyin.yenilemeBeklemesi = true;
    expect((await odayiBul(ODA_A.staff_code))?.id).toBe(ODA_A.id);
  });

  it('eski veri silinmez: yetkisiz oda açılmasa da telefonda durur', async () => {
    uyelikYaz('kat2', [A]);
    expect(await odayiBul(ODA_B.staff_code)).toBeNull();
    expect(await telefonDeposu.odalar.get(ODA_B.id)).toBeDefined();
  });
});

describe('Çevrimiçi yol kontrolü aşamaz', () => {
  beforeEach(async () => {
    await telefonDeposu.odalar.clear();
  });

  it('yetkili oda telefonda yoksa kişinin kartıyla sorulur ve telefona yazılır', async () => {
    uyelikYaz('kat2', [A]);
    expect((await odayiBul(ODA_A.staff_code))?.id).toBe(ODA_A.id);
    expect(odaSorgulari()).toEqual([expect.objectContaining({ kimlik: 'kat2', acikKart: true })]);
    expect(await telefonDeposu.odalar.get(ODA_A.id)).toBeDefined();
  });

  it('sunucu yetkisiz oda dönse bile gösterilmez ve telefona yazılmaz', async () => {
    uyelikYaz('kat2', [A]);
    expect(await odayiBul(ODA_B.staff_code, async () => ODA_B)).toBeNull();
    expect(await telefonDeposu.odalar.get(ODA_B.id)).toBeUndefined();
  });

  it('üyelik önbelleği başka kişiye aitse sunucu cevabı da kabul edilmez', async () => {
    uyelikYaz('kat1', [A, B]);
    expect(await odayiBul(ODA_A.staff_code, async () => ODA_A)).toBeNull();
    expect(await telefonDeposu.odalar.get(ODA_A.id)).toBeUndefined();
  });

  it('kart yoksa sorgu hiç gönderilmez, kimliksiz cevap kullanılmaz', async () => {
    uyelikYaz('kat2', [A]);
    tutucu.beyin.yenilemeBeklemesi = true;
    expect(await odayiBul(ODA_A.staff_code)).toBeNull();
    expect(odaSorgulari()).toHaveLength(0);
  });

  it('kart başka kişiye aitse sorgu gönderilmez', async () => {
    uyelikYaz('kat2', [A]);
    tutucu.beyin.oturum = { kisi: 'kat1', kart: 'gecerli' };
    expect(await odayiBul(ODA_A.staff_code)).toBeNull();
    expect(odaSorgulari()).toHaveLength(0);
  });

  it('giriş yoksa sunucuya sorulmaz', async () => {
    aktifKullaniciyiAyarla(null);
    tutucu.beyin.oturum = null;
    expect(await odayiBul(ODA_A.staff_code)).toBeNull();
    expect(odaSorgulari()).toHaveLength(0);
  });
});

describe('Sorgu beklerken kişi değişirse', () => {
  beforeEach(async () => {
    await telefonDeposu.odalar.clear();
    uyelikYaz('kat2', [A]);
  });

  it('A → B: eski kişinin geç gelen oda cevabı gösterilmez, telefona yazılmaz', async () => {
    const birak = beklet();
    const sorgu = odayiBul(ODA_A.staff_code);
    await vi.waitFor(() => expect(odaSorgulari()).toHaveLength(1));

    aktifKullaniciyiAyarla('kat1', A);
    uyelikYaz('kat1', [A, B]);
    birak();

    expect(await sorgu).toBeNull();
    expect(await telefonDeposu.odalar.count()).toBe(0);
  });

  it('A → çıkış: geç gelen cevap girişsiz telefona yazılmaz', async () => {
    const birak = beklet();
    const sorgu = odayiBul(ODA_A.staff_code);
    await vi.waitFor(() => expect(odaSorgulari()).toHaveLength(1));

    aktifKullaniciyiAyarla(null);
    birak();

    expect(await sorgu).toBeNull();
    expect(await telefonDeposu.odalar.count()).toBe(0);
  });

  it('A → B → A: aynı kişi dönse de eski sorgunun cevabı kullanılmaz', async () => {
    const birak = beklet();
    const sorgu = odayiBul(ODA_A.staff_code);
    await vi.waitFor(() => expect(odaSorgulari()).toHaveLength(1));

    aktifKullaniciyiAyarla('kat1', A);
    aktifKullaniciyiAyarla('kat2', A);
    birak();

    expect(await sorgu).toBeNull();
    expect(await telefonDeposu.odalar.count()).toBe(0);
  });

  it('telefon deposu okunurken kişi değişirse yerel oda da dönmez', async () => {
    await telefonDeposu.odalar.put(ODA_A);
    const sorgu = odayiBul(ODA_A.staff_code);

    aktifKullaniciyiAyarla('kat1', A);
    uyelikYaz('kat1', [A, B]);

    expect(await sorgu).toBeNull();
  });
});

describe('Üyelik dizisindeki bozuk öğeler', () => {
  beforeEach(() => vi.stubGlobal('navigator', { onLine: false }));
  const dizi = (uyelikler: unknown[]) =>
    localStorage.setItem(UYELIK_ANAHTARI, JSON.stringify({ id: 'kat2', uyelikler }));

  it.each([
    ['null öğe', [null]],
    ['boş nesne', [{}]],
    ['metin öğe', [A]],
    ['sayı öğe', [7]],
    ['dizi öğe', [[A]]],
    ['otel kimliği null', [{ hotel_id: null }]],
    ['otel kimliği sayı', [{ hotel_id: 7 }]],
    ['otel kimliği boş', [{ hotel_id: '' }]],
    ['otel kimliği nesne', [{ hotel_id: { id: A } }]],
  ])('%s: hata atmaz, izin vermez', async (_ad, uyelikler) => {
    dizi(uyelikler);
    await expect(odayiBul(ODA_A.staff_code)).resolves.toBeNull();
  });

  it('bozuk öğenin yanındaki geçerli üyelik çalışır, diğer otel kapalı kalır', async () => {
    dizi([null, { hotel_id: A }, {}]);
    expect((await odayiBul(ODA_A.staff_code))?.id).toBe(ODA_A.id);
    expect(await odayiBul(ODA_B.staff_code)).toBeNull();
  });

  it('otel kimliği olmayan bozuk oda, otel kimliği olmayan bozuk üyelikle açılmaz', async () => {
    const bozukOda = { ...ODA_A, id: 'bozuk', staff_code: 'kod-bozuk', hotel_id: undefined } as unknown as Oda;
    await telefonDeposu.odalar.put(bozukOda);
    dizi([{}]);
    await expect(odayiBul(bozukOda.staff_code)).resolves.toBeNull();
  });

  it('çevrimiçi yolda da bozuk üyelik izin vermez, oda telefona yazılmaz', async () => {
    vi.stubGlobal('navigator', { onLine: true });
    await telefonDeposu.odalar.clear();
    dizi([null]);
    await expect(odayiBul(ODA_A.staff_code, async () => ODA_A)).resolves.toBeNull();
    expect(await telefonDeposu.odalar.count()).toBe(0);
  });
});

describe('Telefona yazma beklerken kişi ya da yetki değişirse', () => {
  // Gerçek put başlar, tamamlanmadan durum değişir: yazma penceresi tam olarak budur.
  function yazarkenDegistir(degisim: () => void) {
    const gercek = telefonDeposu.odalar.put.bind(telefonDeposu.odalar);
    return vi.spyOn(telefonDeposu.odalar, 'put').mockImplementation(((...arg: Parameters<typeof gercek>) => {
      const yazma = gercek(...arg);
      degisim();
      return yazma;
    }) as typeof telefonDeposu.odalar.put);
  }

  beforeEach(async () => {
    await telefonDeposu.odalar.clear();
    aktifKullaniciyiAyarla('kat1', A);
    uyelikYaz('kat1', [A, B]);
  });
  afterEach(() => vi.restoreAllMocks());

  it('kişi değişirse oda dönmez, yazma geri alınır', async () => {
    const put = yazarkenDegistir(() => {
      aktifKullaniciyiAyarla('kat2', A);
      uyelikYaz('kat2', [A]);
    });
    expect(await odayiBul(ODA_B.staff_code, async () => ODA_B)).toBeNull();
    expect(put).toHaveBeenCalledTimes(1);
    expect(await telefonDeposu.odalar.count()).toBe(0);
  });

  it('kişi çıkış yaparsa oda dönmez, yazma geri alınır', async () => {
    yazarkenDegistir(() => aktifKullaniciyiAyarla(null));
    expect(await odayiBul(ODA_B.staff_code, async () => ODA_B)).toBeNull();
    expect(await telefonDeposu.odalar.count()).toBe(0);
  });

  it('kişi aynı kalıp üyeliği kalkarsa oda dönmez, yazma geri alınır', async () => {
    yazarkenDegistir(() => uyelikYaz('kat1', [A]));
    expect(await odayiBul(ODA_B.staff_code, async () => ODA_B)).toBeNull();
    expect(await telefonDeposu.odalar.count()).toBe(0);
  });

  it('geri alma mevcut satırı bozmaz: aynı kimlikli eski satır olduğu gibi kalır', async () => {
    const eski: Oda = { ...ODA_B, number: 'eski', staff_code: 'eski-kod' };
    await telefonDeposu.odalar.put(eski);
    yazarkenDegistir(() => aktifKullaniciyiAyarla('kat2', A));
    expect(await odayiBul(ODA_B.staff_code, async () => ODA_B)).toBeNull();
    expect(await telefonDeposu.odalar.get(ODA_B.id)).toEqual(eski);
  });

  it('yazma bittikten hemen sonra kişi değişirse oda yine döndürülmez', async () => {
    const gercek = telefonDeposu.transaction.bind(telefonDeposu);
    vi.spyOn(telefonDeposu, 'transaction').mockImplementation((async (...arg: unknown[]) => {
      const sonuc = await (gercek as (...a: unknown[]) => Promise<unknown>)(...arg);
      aktifKullaniciyiAyarla('kat2', A);
      return sonuc;
    }) as typeof telefonDeposu.transaction);
    expect(await odayiBul(ODA_B.staff_code, async () => ODA_B)).toBeNull();
  });

  it('yazma hatası saklanmaz: kişi aynıyken depo hatası çağırana iletilir', async () => {
    vi.spyOn(telefonDeposu.odalar, 'put').mockImplementation((() => {
      throw new Error('depo dolu');
    }) as typeof telefonDeposu.odalar.put);
    await expect(odayiBul(ODA_B.staff_code, async () => ODA_B)).rejects.toThrow('depo dolu');
  });

  it('durum değişmezse yazma tamamlanır ve oda döner', async () => {
    expect((await odayiBul(ODA_B.staff_code, async () => ODA_B))?.id).toBe(ODA_B.id);
    expect(await telefonDeposu.odalar.get(ODA_B.id)).toBeDefined();
  });
});
