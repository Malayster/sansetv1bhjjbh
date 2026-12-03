-- Pulihkan drift produksi: jadual langganan_items (dijanjikan 0013) tidak wujud
-- di D1 remote — hanya langganan_item (lama, 0009, kosong) ada.
-- CREATE TABLE IF NOT EXISTS menjadikan migrasi ini selamat di semua alam.
CREATE TABLE IF NOT EXISTS langganan_items (
    id TEXT PRIMARY KEY,
    langgananId TEXT NOT NULL,
    urunId TEXT NOT NULL,
    kuantiti INTEGER DEFAULT 1,
    harga REAL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS langganan_items_langgananId_idx ON langganan_items(langgananId);