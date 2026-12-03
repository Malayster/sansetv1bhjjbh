-- Pulihkan drift produksi: lajur nota & guncellenmeTarihi (model Prisma Langganan,
-- diwujudkan 0009/0013 di alam lokal) tiada dalam DB remote → query Prisma gagal.
-- Nota: alam LOKAL sudah mempunyai lajur ini — tanda sebagai applied tanpa laksana.
ALTER TABLE langganan ADD COLUMN nota TEXT;
ALTER TABLE langganan ADD COLUMN guncellenmeTarihi DATETIME;