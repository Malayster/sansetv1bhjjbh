-- Kunci integrasi (ToyyibPay/EasyParcel) diurus dari dashboard admin.
-- Nilai disimpan sebagai JSON terenkripsi AES-256-GCM (derivasi BETTER_AUTH_SECRET).
ALTER TABLE sistem_ayarlari ADD COLUMN kunci_integrasi TEXT;