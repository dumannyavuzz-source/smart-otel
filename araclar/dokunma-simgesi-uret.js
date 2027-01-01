// dokunma-simgesi.png: 180×180, koyu yeşil zemin üstünde altın anahtar (simge.svg ile aynı çizim).
// Kütüphane yok; PNG elle yazılır (zlib Node'un içinde).
const zlib = require('zlib'), fs = require('fs');
const N = 180, zemin = [0x14, 0x39, 0x2b], altin = [0xc3, 0x93, 0x36], krem = [0xf9, 0xf7, 0xf3];
const OLCEK = 0.95, ALT = 4;                                  // ALT: kenar yumuşatma örneği (eksen başına)
const KARELER = [[257, 330], [257, 388], [315, 388]];         // anahtarın dişleri: 46 birimlik kareler
// Logonun 512 birimlik çizimindeki noktanın rengi
const renk = (x, y) => {
  const halka = Math.hypot(x - 224, y - 176);
  if (halka >= 63 && halka <= 105) return altin;
  if (Math.abs(x - 224) <= 21 && y >= 268 && y <= 419) return altin;
  if (Math.hypot(x - 224, y - 419) <= 21) return altin;
  for (const [sol, ust] of KARELER) {
    const dx = Math.max(sol + 6 - x, 0, x - (sol + 40)), dy = Math.max(ust + 6 - y, 0, y - (ust + 40));
    if (Math.hypot(dx, dy) <= 6) return krem;
  }
  return zemin;
};
const ham = Buffer.alloc((N * 3 + 1) * N);
for (let y = 0; y < N; y++) {
  ham[y * (N * 3 + 1)] = 0;                                   // filtre: yok
  for (let x = 0; x < N; x++) {
    const t = [0, 0, 0];
    for (let i = 0; i < ALT * ALT; i++) {
      const bx = (x + (i % ALT + 0.5) / ALT) / N, by = (y + (Math.floor(i / ALT) + 0.5) / ALT) / N;
      const r = renk(240 + (bx - 0.5) * 512 / OLCEK, 255.5 + (by - 0.5) * 512 / OLCEK);
      for (let c = 0; c < 3; c++) t[c] += r[c];
    }
    ham.set(t.map((v) => Math.round(v / (ALT * ALT))), y * (N * 3 + 1) + 1 + x * 3);
  }
}
const crcTablo = [...Array(256)].map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcTablo[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const parca = (tip, veri) => { const u = Buffer.alloc(4); u.writeUInt32BE(veri.length); const tv = Buffer.concat([Buffer.from(tip), veri]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(tv)); return Buffer.concat([u, tv, c]); };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(N, 0); ihdr.writeUInt32BE(N, 4); ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), parca('IHDR', ihdr), parca('IDAT', zlib.deflateSync(ham)), parca('IEND', Buffer.alloc(0))]);
fs.writeFileSync(process.argv[2], png);
console.log('yazıldı:', process.argv[2], png.length, 'bayt');
