-- ====================================================================================
-- 1. TABEL ADMIN
-- ====================================================================================

CREATE TABLE IF NOT EXISTS admin (
    id SERIAL PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ====================================================================================
-- 2. TABEL PELANGGAN
-- ====================================================================================

CREATE TABLE IF NOT EXISTS pelanggan (
    id SERIAL PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE,
    no_telepon VARCHAR(20),
    alamat TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ====================================================================================
-- 3. TABEL PAKET
-- ====================================================================================

CREATE TABLE IF NOT EXISTS paket (
    id SERIAL PRIMARY KEY,
    nama_paket VARCHAR(50) NOT NULL UNIQUE,
    harga NUMERIC(15,2) NOT NULL CHECK (harga > 0),
    kapasitas_tamu INTEGER NOT NULL CHECK (kapasitas_tamu > 0),
    deskripsi TEXT,
    fasilitas JSONB DEFAULT '[]',
    aktif BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ====================================================================================
-- 4. TABEL LAYANAN
-- ====================================================================================

CREATE TABLE IF NOT EXISTS layanan (
    id SERIAL PRIMARY KEY,
    nama_layanan VARCHAR(100) NOT NULL,
    deskripsi TEXT,
    kategori VARCHAR(50) NOT NULL DEFAULT 'Jenis Acara'
        CHECK (kategori IN ('Jenis Acara', 'Layanan Pendukung')),
    harga NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (harga >= 0),
    aktif BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ====================================================================================
-- 5. TABEL BOOKING
-- ====================================================================================

CREATE TABLE IF NOT EXISTS booking (
    id SERIAL PRIMARY KEY,
    kode_booking VARCHAR(30) UNIQUE NOT NULL,
    pelanggan_id INTEGER NOT NULL REFERENCES pelanggan(id),
    paket_id INTEGER NOT NULL REFERENCES paket(id),
    nama_event VARCHAR(150) NOT NULL,
    kategori_event VARCHAR(50) NOT NULL,
    tanggal_event DATE NOT NULL,
    lokasi TEXT NOT NULL,
    jumlah_tamu INTEGER NOT NULL CHECK (jumlah_tamu > 0),

    total_harga NUMERIC(15,2) NOT NULL CHECK (total_harga >= 0),
    jumlah_dibayar NUMERIC(15,2) NOT NULL DEFAULT 0
        CHECK (jumlah_dibayar >= 0),
    sisa_pembayaran NUMERIC(15,2) NOT NULL DEFAULT 0
        CHECK (sisa_pembayaran >= 0),

    metode_pembayaran VARCHAR(30),
    status_pembayaran VARCHAR(20) NOT NULL DEFAULT 'Belum Dibayar'
        CHECK (status_pembayaran IN ('Belum Dibayar', 'DP', 'Lunas')),

    status_booking VARCHAR(20) NOT NULL DEFAULT 'Menunggu'
        CHECK (status_booking IN (
            'Menunggu', 'Dikonfirmasi', 'Berlangsung',
            'Selesai', 'Dibatalkan'
        )),

    catatan TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CHECK (jumlah_dibayar <= total_harga),
    CHECK (sisa_pembayaran = total_harga - jumlah_dibayar)
);

-- ====================================================================================
-- 6. TABEL DETAIL BOOKING
-- ====================================================================================

CREATE TABLE IF NOT EXISTS detail_booking (
    id SERIAL PRIMARY KEY,
    booking_id INTEGER NOT NULL
        REFERENCES booking(id) ON DELETE CASCADE,
    layanan_id INTEGER NOT NULL REFERENCES layanan(id),
    jumlah INTEGER NOT NULL DEFAULT 1 CHECK (jumlah > 0),
    harga_satuan NUMERIC(15,2) NOT NULL CHECK (harga_satuan >= 0),
    subtotal NUMERIC(15,2) NOT NULL CHECK (subtotal >= 0)
);

-- ====================================================================================
-- 7. TABEL JADWAL
-- ====================================================================================

CREATE TABLE IF NOT EXISTS jadwal (
    id SERIAL PRIMARY KEY,

    -- Boleh kosong: slot manual (diblokir atau ditandai kosong oleh admin)
    -- yang tidak terikat pada satu booking tertentu.
    booking_id INTEGER REFERENCES booking(id) ON DELETE CASCADE,

    tanggal DATE NOT NULL,
    waktu_mulai TIME,
    waktu_selesai TIME,
    lokasi TEXT,

    -- Status operasional event, dipakai untuk laporan.
    status VARCHAR(20) DEFAULT 'Terjadwal'
        CHECK (status IN ('Terjadwal', 'Berlangsung', 'Selesai', 'Dibatalkan')),

    -- Ketersediaan slot seperti yang ditampilkan kalender admin.
    slot_status VARCHAR(20) NOT NULL DEFAULT 'booked'
        CHECK (slot_status IN ('booked', 'blocked', 'available')),

    judul_event VARCHAR(150),
    klien VARCHAR(100),
    paket VARCHAR(50),
    catatan TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ====================================================================================
-- 8. TABEL PORTFOLIO
-- ====================================================================================

CREATE TABLE IF NOT EXISTS portfolio (
    id SERIAL PRIMARY KEY,
    judul VARCHAR(150) NOT NULL,
    kategori VARCHAR(50) NOT NULL,
    tanggal_event DATE,
    lokasi VARCHAR(150),
    jumlah_tamu INTEGER DEFAULT 0 CHECK (jumlah_tamu >= 0),
    nama_paket VARCHAR(50),
    deskripsi TEXT,
    cover_image TEXT,
    tampil BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ====================================================================================
-- 9. TABEL GALLERY
-- ====================================================================================

CREATE TABLE IF NOT EXISTS gallery (
    id SERIAL PRIMARY KEY,
    portfolio_id INTEGER NOT NULL
        REFERENCES portfolio(id) ON DELETE CASCADE,
    image_path TEXT NOT NULL,
    caption VARCHAR(255),
    urutan INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ====================================================================================
-- 10. INDEX DATABASE
-- ====================================================================================

CREATE INDEX IF NOT EXISTS idx_booking_pelanggan
ON booking(pelanggan_id);

CREATE INDEX IF NOT EXISTS idx_booking_tanggal
ON booking(tanggal_event);

CREATE INDEX IF NOT EXISTS idx_booking_status
ON booking(status_booking);

CREATE INDEX IF NOT EXISTS idx_portfolio_kategori
ON portfolio(kategori);

CREATE INDEX IF NOT EXISTS idx_gallery_portfolio
ON gallery(portfolio_id);

CREATE INDEX IF NOT EXISTS idx_jadwal_tanggal
ON jadwal(tanggal);

-- Satu booking hanya boleh memiliki satu baris jadwal.
CREATE UNIQUE INDEX IF NOT EXISTS uq_jadwal_booking
ON jadwal(booking_id)
WHERE booking_id IS NOT NULL;