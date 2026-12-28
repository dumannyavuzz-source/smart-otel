# 030 — Ziyaretçi sayacı şimdilik kaldırıldı

**Tarih:** 2026-12-28 · **Karar:** Genel Müdür · Karar 013'ün yerine geçer

- **Neden:** Sayaç hiç çalışmadı: site kimliği yer tutucuydu ve sağlayıcı her olayı "Invalid website ID" ile
  reddediyordu. Gizlilik ve çerez sayfaları ise sayacın çalıştığını yazıyordu.
- **Ne yapıldı:** Sayaç etiketi on sayfadan, `olcum.js` dosyası ve `vercel.json` içindeki yönlendirme kaldırıldı;
  gizlilik ve çerez metinleri gerçeğe uyduruldu.
- **Geri gelirse:** Tanıtım başlayınca gerçek bir hesap açılır, dosyalar git geçmişinden alınır ve
  **önce** gizlilik ve çerez sayfaları güncellenir.
