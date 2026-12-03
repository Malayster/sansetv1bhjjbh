-- Profil pelanggan (dashboard akaun): telefon/alamat boleh disunting pelanggan;
-- rujukanKod + dirujukOleh diurus pelayan (kod HMAC unik, siapa menjana siapa dapat).
ALTER TABLE user ADD COLUMN phone TEXT;
ALTER TABLE user ADD COLUMN alamat TEXT;
ALTER TABLE user ADD COLUMN rujukanKod TEXT;
ALTER TABLE user ADD COLUMN dirujukOleh TEXT;