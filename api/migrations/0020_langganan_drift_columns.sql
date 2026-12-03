-- NO-OP (dokumentasi sahaja).
-- 2026-12-03: DB produksi drifted — lajur `nota` & `guncellenmeTarihi` pada langganan
-- tidak wujud walaupun 0009/0013 ditanda applied. Pembaikan dilakukan sebagai
-- ALTER sekali-tera HANYA di remote (kedua-dua lajur kini wujud di semua alam).
-- Dibiarkan kosong supaya rantaian fresh-install tidak gagal (duplikasi lajur).
SELECT 1;