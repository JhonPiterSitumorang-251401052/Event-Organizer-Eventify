-- ------------------------------------------------------------------------------------
-- 1. DATA PAKET
-- ------------------------------------------------------------------------------------

INSERT INTO paket
(nama_paket, harga, kapasitas_tamu, deskripsi, fasilitas)
VALUES
(
    'Basic',
    15000000,
    100,
    'Paket acara dengan fasilitas dasar dan dekorasi standar.',
    '[
        "Dekorasi standar",
        "Sound system basic",
        "Konsultasi dan perencanaan konsep",
        "1 MC",
        "3 crew",
        "Tanpa dokumentasi foto dan video",
        "Tanpa entertainment atau live music"
    ]'::jsonb
),
(
    'Premium',
    35000000,
    250,
    'Paket acara dengan dekorasi tematik dan fasilitas profesional.',
    '[
        "Dekorasi tematik custom",
        "Sound system dan lighting profesional",
        "Dokumentasi foto dan video",
        "Live music dan entertainment",
        "8 crew",
        "Day-of coordinator"
    ]'::jsonb
),
(
    'Exclusive',
    75000000,
    500,
    'Paket acara eksklusif dengan fasilitas dan layanan premium.',
    '[
        "Dekorasi mewah dan panggung 3D",
        "Sound system premium",
        "Dokumentasi foto, video, drone, dan highlight",
        "Artis dan entertainer pilihan",
        "Premium catering dan menu tasting",
        "15 crew",
        "Dedicated event planner"
    ]'::jsonb
)
ON CONFLICT (nama_paket) DO NOTHING;


-- ------------------------------------------------------------------------------------
-- 2. DATA LAYANAN
-- ------------------------------------------------------------------------------------

INSERT INTO layanan
(nama_layanan, deskripsi, harga, kategori)
SELECT data.nama, data.deskripsi, 0, 'Jenis Acara'
FROM (
    VALUES
    (
        'Wedding',
        'Pernikahan impian dengan dekorasi, katering, dan rundown yang tertata rapi.'
    ),
    (
        'Birthday',
        'Pesta ulang tahun anak sampai dewasa dengan tema kreatif dan hiburan seru.'
    ),
    (
        'Seminar',
        'Seminar dan workshop lengkap dengan registrasi, sound system, dan moderator.'
    ),
    (
        'Corporate Event',
        'Gathering, product launching, dan annual dinner.'
    )
) AS data(nama, deskripsi)
WHERE NOT EXISTS (
    SELECT 1
    FROM layanan
    WHERE nama_layanan = data.nama
);

SELECT * FROM paket ORDER BY id;
SELECT * FROM layanan ORDER BY id;

-- ------------------------------------------------------------------------------------
-- 3. DATA PELANGGAN EVENTIFY
-- ------------------------------------------------------------------------------------

INSERT INTO pelanggan (nama, email, no_telepon, alamat)
VALUES
('Carlos', 'carlos@gmail.com', '081234567801', 'Medan'),
('Jhon', 'jhon@gmail.com', '081234567802', 'Medan'),
('Alfandy', 'alfandy@gmail.com', '081234567803', 'Medan'),
('Azka', 'azka@gmail.com', '081234567804', 'Medan'),
('Humairo', 'humairo@gmail.com', '081234567805', 'Medan')
ON CONFLICT (email) DO NOTHING;

SELECT * FROM pelanggan ORDER BY id;

-- ------------------------------------------------------------------------------------
-- 4. DATA DUMMY BOOKING EVENTIFY
-- ------------------------------------------------------------------------------------
INSERT INTO booking (
    kode_booking,
    pelanggan_id,
    paket_id,
    nama_event,
    kategori_event,
    tanggal_event,
    lokasi,
    jumlah_tamu,
    total_harga,
    jumlah_dibayar,
    sisa_pembayaran,
    metode_pembayaran,
    status_pembayaran,
    status_booking,
    catatan,
    created_at
)
SELECT
    v.kode_booking,
    p.id,
    pk.id,
    v.nama_event,
    v.kategori_event,
    v.tanggal_event,
    v.lokasi,
    v.jumlah_tamu,
    v.total_harga,
    v.jumlah_dibayar,
    v.sisa_pembayaran,
    v.metode_pembayaran,
    v.status_pembayaran,
    v.status_booking,
    v.catatan,
    v.created_at
FROM (
    VALUES
    ('EVT-001', 'Carlos', 'Basic', 'Pernikahan Andi', 'Wedding', DATE '2026-02-14', 'Medan', 80, 15000000, 15000000, 0, 'Transfer Bank', 'Lunas', 'Selesai', 'Acara pernikahan sederhana', TIMESTAMP '2026-01-10 10:00:00'),
    ('EVT-002', 'Jhon', 'Premium', 'Seminar Teknologi', 'Seminar', DATE '2026-03-20', 'Deli Serdang', 200, 35000000, 35000000, 0, 'Transfer Bank', 'Lunas', 'Selesai', 'Seminar teknologi kampus', TIMESTAMP '2026-02-05 09:00:00'),
    ('EVT-003', 'Alfandy', 'Exclusive', 'Corporate Gathering', 'Corporate Event', DATE '2026-04-10', 'Medan', 450, 75000000, 75000000, 0, 'Transfer Bank', 'Lunas', 'Selesai', 'Gathering perusahaan', TIMESTAMP '2026-02-20 13:00:00'),
    ('EVT-004', 'Azka', 'Basic', 'Ulang Tahun Putri', 'Birthday', DATE '2026-12-20', 'Medan', 70, 15000000, 5000000, 10000000, 'Transfer Bank', 'DP', 'Dikonfirmasi', 'Dekorasi ulang tahun', TIMESTAMP '2026-08-15 11:00:00'),
    ('EVT-005', 'Humairo', 'Premium', 'Pernikahan Keluarga', 'Wedding', DATE '2026-12-28', 'Deli Serdang', 220, 35000000, 0, 35000000, NULL, 'Belum Dibayar', 'Menunggu', 'Menunggu konfirmasi pembayaran', TIMESTAMP '2026-09-01 14:00:00'),
    ('EVT-006', 'Carlos', 'Exclusive', 'Company Anniversary', 'Corporate Event', DATE '2027-01-15', 'Medan', 400, 75000000, 25000000, 50000000, 'Transfer Bank', 'DP', 'Dikonfirmasi', 'Perayaan ulang tahun perusahaan', TIMESTAMP '2026-09-20 10:30:00'),
    ('EVT-007', 'Jhon', 'Basic', 'Birthday Party', 'Birthday', DATE '2027-01-25', 'Medan', 90, 15000000, 15000000, 0, 'QRIS', 'Lunas', 'Dikonfirmasi', 'Pesta ulang tahun keluarga', TIMESTAMP '2026-10-02 15:00:00'),
    ('EVT-008', 'Alfandy', 'Premium', 'Seminar Pendidikan', 'Seminar', DATE '2027-02-10', 'Deli Serdang', 230, 35000000, 0, 35000000, NULL, 'Belum Dibayar', 'Menunggu', 'Seminar pendidikan', TIMESTAMP '2026-10-15 09:30:00'),
    ('EVT-009', 'Azka', 'Exclusive', 'Wedding Celebration', 'Wedding', DATE '2027-02-20', 'Medan', 480, 75000000, 50000000, 25000000, 'Transfer Bank', 'DP', 'Dikonfirmasi', 'Resepsi pernikahan', TIMESTAMP '2026-11-01 12:00:00'),
    ('EVT-010', 'Humairo', 'Basic', 'Corporate Meeting', 'Corporate Event', DATE '2027-03-05', 'Medan', 60, 15000000, 15000000, 0, 'QRIS', 'Lunas', 'Dikonfirmasi', 'Acara perusahaan', TIMESTAMP '2026-11-15 08:30:00')
) AS v (
    kode_booking,
    nama_pelanggan,
    nama_paket,
    nama_event,
    kategori_event,
    tanggal_event,
    lokasi,
    jumlah_tamu,
    total_harga,
    jumlah_dibayar,
    sisa_pembayaran,
    metode_pembayaran,
    status_pembayaran,
    status_booking,
    catatan,
    created_at
)
JOIN pelanggan p ON p.nama = v.nama_pelanggan
JOIN paket pk ON pk.nama_paket = v.nama_paket
-- Dipaksa urut supaya id booking selalu sama dengan urutan EVT-001..EVT-010,
-- sehingga baris di tabel jadwal dan detail_booking tidak tertukar.
ORDER BY v.kode_booking
ON CONFLICT (kode_booking) DO NOTHING;

SELECT * FROM booking;

SELECT COUNT(*) AS total_booking
FROM booking;

-- ------------------------------------------------------------------------------------
-- 5. DATA JADWAL EVENTIFY
-- ------------------------------------------------------------------------------------

INSERT INTO jadwal (
    booking_id,
    tanggal,
    waktu_mulai,
    waktu_selesai,
    lokasi,
    status,
    slot_status,
    judul_event,
    klien,
    paket,
    catatan
)
SELECT
    b.id,
    b.tanggal_event,
    v.waktu_mulai::time,
    v.waktu_selesai::time,
    b.lokasi,
    v.status_operasional,
    'booked',
    b.nama_event,
    p.nama,
    pk.nama_paket,
    v.catatan
FROM (
    VALUES
    (1,  '08:00', '17:00', 'Selesai',   'Persiapan dan pelaksanaan pernikahan'),
    (2,  '08:00', '16:00', 'Selesai',   'Persiapan seminar teknologi'),
    (3,  '09:00', '18:00', 'Selesai',   'Persiapan corporate gathering'),
    (4,  '09:00', '17:00', 'Terjadwal', 'Persiapan ulang tahun'),
    (5,  '08:00', '17:00', 'Terjadwal', 'Persiapan pernikahan keluarga'),
    (6,  '09:00', '18:00', 'Terjadwal', 'Persiapan company anniversary'),
    (7,  '10:00', '17:00', 'Terjadwal', 'Persiapan birthday party'),
    (8,  '08:00', '16:00', 'Terjadwal', 'Persiapan seminar pendidikan'),
    (9,  '08:00', '18:00', 'Terjadwal', 'Persiapan wedding celebration'),
    (10, '09:00', '15:00', 'Terjadwal', 'Persiapan corporate meeting')
) AS v(booking_id, waktu_mulai, waktu_selesai, status_operasional, catatan)
JOIN booking b ON b.id = v.booking_id
JOIN pelanggan p ON p.id = b.pelanggan_id
JOIN paket pk ON pk.id = b.paket_id
WHERE NOT EXISTS (
    SELECT 1 FROM jadwal j WHERE j.booking_id = v.booking_id
);

-- Contoh slot yang diblokir admin (tidak terikat pada booking tertentu).
INSERT INTO jadwal
    (tanggal, waktu_mulai, waktu_selesai, lokasi, status, slot_status,
     judul_event, klien, paket, catatan)
SELECT
    DATE '2026-12-24', '08:00', '22:00', 'Grand Ballroom Medan', 'Terjadwal', 'blocked',
    'Venue dikunci untuk perawatan berkala', '-', '-',
    'Venue tidak dapat digunakan pada tanggal tersebut.'
WHERE NOT EXISTS (
    SELECT 1 FROM jadwal j
    WHERE j.tanggal = DATE '2026-12-24' AND j.slot_status = 'blocked'
);

SELECT * FROM jadwal
ORDER BY id;

-- ------------------------------------------------------------------------------------
-- 6. DATA LAYANAN TAMBAHAN EVENTIFY
-- ------------------------------------------------------------------------------------

INSERT INTO layanan (nama_layanan, deskripsi, harga, kategori, aktif)
VALUES
('Dekorasi Tambahan', 'Dekorasi tambahan sesuai tema acara', 3000000, 'Layanan Pendukung', TRUE),
('Dokumentasi Foto dan Video', 'Jasa dokumentasi foto dan video acara', 2500000, 'Layanan Pendukung', TRUE),
('Sound System Tambahan', 'Peralatan audio tambahan untuk acara', 1500000, 'Layanan Pendukung', TRUE),
('Catering Tambahan', 'Layanan konsumsi tambahan untuk tamu', 5000000, 'Layanan Pendukung', TRUE);

SELECT id, nama_layanan, harga
FROM layanan
ORDER BY id;

-- ------------------------------------------------------------------------------------
-- 7. DATA DETAIL BOOKING EVENTIFY
-- ------------------------------------------------------------------------------------

INSERT INTO detail_booking (
    booking_id,
    layanan_id,
    jumlah,
    harga_satuan,
    subtotal
)
VALUES
(1, 5, 1, 3000000, 3000000),
(2, 6, 1, 2500000, 2500000),
(3, 7, 1, 1500000, 1500000),
(4, 5, 1, 3000000, 3000000),
(5, 8, 1, 5000000, 5000000),
(6, 6, 1, 2500000, 2500000),
(7, 7, 1, 1500000, 1500000),
(8, 8, 1, 5000000, 5000000),
(9, 5, 1, 3000000, 3000000),
(10, 6, 1, 2500000, 2500000);

SELECT
    db.id,
    db.booking_id,
    l.nama_layanan,
    db.jumlah,
    db.harga_satuan,
    db.subtotal
FROM detail_booking db
JOIN layanan l ON db.layanan_id = l.id
ORDER BY db.id;

-- ------------------------------------------------------------------------------------
-- 8. DATA PORTFOLIO EVENTIFY
-- ------------------------------------------------------------------------------------

INSERT INTO portfolio (
    judul,
    kategori,
    tanggal_event,
    lokasi,
    jumlah_tamu,
    deskripsi,
    cover_image,
    tampil
)
VALUES
(
    'Pernikahan Christian dan Michelle',
    'Wedding',
    '2026-06-14',
    'Grand Hotel Medan, Ballroom Serbaguna',
    450,
    'Dekorasi pelaminan bergaya rustik dengan rundown acara yang rapi.',
    './assets/images/wedding-1-dekorasi.jpg',
    TRUE
),
(
    'Pernikahan di Pinggir Danau Toba',
    'Wedding',
    '2026-08-02',
    'Penginapan Tepi Danau, Samosir',
    120,
    'Acara sakral kecil dengan penghulu adat dari Samosir.',
    './assets/images/wedding-2-pringket.jpg',
    TRUE
),
(
    'Wedding Malam di Pegunungan',
    'Wedding',
    '2026-11-27',
    'The Highland Resort, Berastagi',
    300,
    'Suasana pegunungan dengan musik langsung dan lampu gantung.',
    './assets/images/wedding-3-buku-nikah.jpg',
    TRUE
),
(
    'Ulang Tahun ke-25 Nadia',
    'Birthday',
    '2026-05-09',
    'Kediaman, Medan Area',
    80,
    'Tema bunga segar dengan photo booth dan permainan interaktif.',
    './assets/images/birthday-2-sparkler.jpg',
    TRUE
),
(
    'Kids Party Ocean Explorer',
    'Birthday',
    '2026-06-21',
    'Medan Club, Medan Baru',
    60,
    'Pesta anak dengan animator, games, dan hadiah seru.',
    './assets/images/birthday-1-tema-laut.jpg',
    TRUE
),
(
    'Surprise Birthday Pak Rangga',
    'Birthday',
    '2026-10-12',
    'Hotel Deli River, Medan',
    150,
    'Kejutan untuk ultah dengan dekorasi balon dan band musik.',
    './assets/images/birthday-3-meja-makan.jpg',
    TRUE
),
(
    'Seminar Nasional UMKM Digital',
    'Seminar',
    '2026-02-18',
    'Hotel Polonia, Medan',
    400,
    'Seminar sehari dengan tiga pemateri dan tim registrasi kami.',
    './assets/images/seminar-1-audien.jpg',
    TRUE
),
(
    'Workshop Intensif Data Science',
    'Seminar',
    '2026-04-07',
    'Universitas Sumatera Utara, Medan',
    120,
    'Pelatihan dengan bonus materi cetak dan modul untuk peserta.',
    './assets/images/seminar-2-panggung.jpg',
    TRUE
),
(
    'Talkshow UMKM Malay Deli',
    'Seminar',
    '2026-09-05',
    'Gedung Serbaguna, Deli Serdang',
    200,
    'Diskusi bisnis bersama pelaku UMKM Deli Serdang dan praktisi.',
    './assets/images/seminar-3-talkshow.jpg',
    TRUE
),
(
    'Annual Gathering PT Perkebunan Sei Sikambing',
    'Corporate',
    '2026-12-15',
    'The Highland Resort, Berastagi',
    1200,
    'Gathering karyawan dengan panggung dan berbagai kegiatan selama dua hari.',
    './assets/images/corporate-1-gathering.jpg',
    TRUE
),
(
    'Launching Produk Horizon X',
    'Corporate',
    '2026-03-26',
    'Hotel Marriott Medan',
    300,
    'Peluncuran produk dengan panggung dan dokumentasi foto.',
    './assets/images/corporate-2-launching.jpg',
    TRUE
),
(
    'Town Hall dan Konferensi Tahunan',
    'Corporate',
    '2026-10-19',
    'Grand Hotel Medan',
    650,
    'Konferensi internal perusahaan dengan enam sesi paralel.',
    './assets/images/corporate-3-rapat.jpg',
    TRUE
);

-- Isi nama paket portofolio berdasarkan jumlah tamu, supaya halaman
-- Portofolio admin tidak menampilkan "Paket -".
UPDATE portfolio
SET nama_paket = CASE
    WHEN jumlah_tamu <= 100 THEN 'Basic'
    WHEN jumlah_tamu <= 250 THEN 'Premium'
    ELSE 'Exclusive'
END
WHERE nama_paket IS NULL;

-- ------------------------------------------------------------------------------------
-- 9. DATA GALLERY EVENTIFY
-- ------------------------------------------------------------------------------------

INSERT INTO gallery (
    portfolio_id,
    image_path,
    caption,
    urutan
)
VALUES
(1, './assets/images/wedding-1-dekorasi.jpg', 'Pernikahan Christian dan Michelle', 1),
(2, './assets/images/wedding-2-pringket.jpg', 'Pernikahan di Pinggir Danau Toba', 1),
(3, './assets/images/wedding-3-buku-nikah.jpg', 'Wedding Malam di Pegunungan', 1),

(4, './assets/images/birthday-2-sparkler.jpg', 'Ulang Tahun ke-25 Nadia', 1),
(5, './assets/images/birthday-1-tema-laut.jpg', 'Kids Party Ocean Explorer', 1),
(6, './assets/images/birthday-3-meja-makan.jpg', 'Surprise Birthday Pak Rangga', 1),

(7, './assets/images/seminar-1-audien.jpg', 'Seminar Nasional UMKM Digital', 1),
(8, './assets/images/seminar-2-panggung.jpg', 'Workshop Intensif Data Science', 1),
(9, './assets/images/seminar-3-talkshow.jpg', 'Talkshow UMKM Malay Deli', 1),

(10, './assets/images/corporate-1-gathering.jpg', 'Annual Gathering PT Perkebunan Sei Sikambing', 1),
(11, './assets/images/corporate-2-launching.jpg', 'Launching Produk Horizon X', 1),
(12, './assets/images/corporate-3-rapat.jpg', 'Town Hall dan Konferensi Tahunan', 1);

SELECT
    p.id,
    p.judul,
    p.kategori,
    p.cover_image,
    g.image_path
FROM portfolio p
JOIN gallery g ON p.id = g.portfolio_id
ORDER BY p.id;

SELECT 'admin' AS nama_tabel, COUNT(*) AS jumlah_data FROM admin
UNION ALL
SELECT 'pelanggan', COUNT(*) FROM pelanggan
UNION ALL
SELECT 'paket', COUNT(*) FROM paket
UNION ALL
SELECT 'layanan', COUNT(*) FROM layanan
UNION ALL
SELECT 'booking', COUNT(*) FROM booking
UNION ALL
SELECT 'detail_booking', COUNT(*) FROM detail_booking
UNION ALL
SELECT 'jadwal', COUNT(*) FROM jadwal
UNION ALL
SELECT 'portfolio', COUNT(*) FROM portfolio
UNION ALL
SELECT 'gallery', COUNT(*) FROM gallery;
-- ------------------------------------------------------------------------------------
-- 10. DATA ADMIN EVENTIFY
-- ------------------------------------------------------------------------------------
-- Password semua akun: admin123 (disimpan sebagai hash bcrypt).
-- Dipakai oleh POST /api/auth/login pada backend.

INSERT INTO admin (nama, email, password)
VALUES
('Carlos Annacondia Meliala', 'carlos@eventify.id', '$2b$10$8FVGMICowKhodLnkBBXkTe5axGrYapdTX28fv6Z5vmnRIkl7dVFhC'),
('Jhon Piter Situmorang', 'jhon@eventify.id', '$2b$10$8FVGMICowKhodLnkBBXkTe5axGrYapdTX28fv6Z5vmnRIkl7dVFhC'),
('Alfandy Foncesa Simanjorang', 'alfandy@eventify.id', '$2b$10$8FVGMICowKhodLnkBBXkTe5axGrYapdTX28fv6Z5vmnRIkl7dVFhC'),
('Humairo Hendrifa', 'humairo@eventify.id', '$2b$10$8FVGMICowKhodLnkBBXkTe5axGrYapdTX28fv6Z5vmnRIkl7dVFhC'),
('Admin Eventify', 'admin@eventify.id', '$2b$10$8FVGMICowKhodLnkBBXkTe5axGrYapdTX28fv6Z5vmnRIkl7dVFhC')
ON CONFLICT (email) DO NOTHING;

SELECT id, nama, email FROM admin ORDER BY id;
