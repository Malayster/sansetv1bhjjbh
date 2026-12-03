-- Wishlist "Kegemaran" pelanggan (login diperlukan)
CREATE TABLE IF NOT EXISTS wishlist (
    id TEXT PRIMARY KEY,
    eposta TEXT NOT NULL,
    urunId TEXT NOT NULL,
    olusturulmaTarihi TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (eposta, urunId)
);
CREATE INDEX IF NOT EXISTS wishlist_eposta_idx ON wishlist(eposta);