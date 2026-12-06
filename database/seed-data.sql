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
(nama_layanan, deskripsi, harga)
SELECT data.nama, data.deskripsi, 0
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

INSERT INTO pelanggan (nama, email, no_telepon, alamat)
VALUES
('Dimas Pratama', 'dimas@example.com', '081234567810', 'Medan'),
('Putri Amelia', 'putri@example.com', '081234567811', 'Deli Serdang'),
('Rizal Saputra', 'rizal@example.com', '081234567812', 'Medan'),
('Nadia Putri', 'nadia@example.com', '081234567813', 'Binjai'),
('Fajar Ramadhan', 'fajar@example.com', '081234567814', 'Medan');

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
ON CONFLICT (kode_booking) DO NOTHING;

INSERT INTO booking (
    kode_booking, pelanggan_id, paket_id,
    nama_event, kategori_event, tanggal_event,
    lokasi, jumlah_tamu, total_harga,
    jumlah_dibayar, sisa_pembayaran,
    metode_pembayaran, status_pembayaran,
    status_booking
)
VALUES
-- AGUSTUS 2026
('EVT-011', 6, 1, 'Wedding Dimas dan Rani', 'Wedding', '2026-08-05', 'Medan', 90, 15000000, 15000000, 0, 'Transfer', 'Lunas', 'Selesai'),
('EVT-012', 7, 2, 'Seminar Pendidikan Nasional', 'Seminar', '2026-08-10', 'Deli Serdang', 180, 35000000, 10000000, 25000000, 'Transfer', 'DP', 'Dikonfirmasi'),
('EVT-013', 8, 3, 'Corporate Gathering Perusahaan', 'Corporate Event', '2026-08-15', 'Medan', 400, 75000000, 0, 75000000, NULL, 'Belum Dibayar', 'Menunggu'),
('EVT-014', 9, 1, 'Birthday Party Nadia', 'Birthday', '2026-08-20', 'Binjai', 70, 15000000, 5000000, 10000000, 'Transfer', 'DP', 'Dikonfirmasi'),
('EVT-015', 10, 2, 'Wedding Fajar dan Intan', 'Wedding', '2026-08-25', 'Medan', 220, 35000000, 35000000, 0, 'Transfer', 'Lunas', 'Selesai'),

-- SEPTEMBER 2026
('EVT-016', 1, 3, 'Seminar Bisnis Digital', 'Seminar', '2026-09-03', 'Medan', 450, 75000000, 25000000, 50000000, 'Transfer', 'DP', 'Dikonfirmasi'),
('EVT-017', 2, 1, 'Ulang Tahun Anak Ceria', 'Birthday', '2026-09-07', 'Deli Serdang', 80, 15000000, 0, 15000000, NULL, 'Belum Dibayar', 'Menunggu'),
('EVT-018', 3, 2, 'Corporate Meeting Tahunan', 'Corporate Event', '2026-09-12', 'Medan', 200, 35000000, 35000000, 0, 'Transfer', 'Lunas', 'Selesai'),
('EVT-019', 4, 1, 'Pernikahan Adat Batak', 'Wedding', '2026-09-18', 'Pematangsiantar', 100, 15000000, 5000000, 10000000, 'Transfer', 'DP', 'Dikonfirmasi'),
('EVT-020', 5, 3, 'Launching Produk Perusahaan', 'Corporate Event', '2026-09-25', 'Medan', 480, 75000000, 0, 75000000, NULL, 'Belum Dibayar', 'Menunggu'),

-- OKTOBER 2026
('EVT-021', 6, 2, 'Seminar Teknologi Informasi', 'Seminar', '2026-10-02', 'Medan', 230, 35000000, 35000000, 0, 'Transfer', 'Lunas', 'Selesai'),
('EVT-022', 7, 1, 'Birthday Party Keluarga', 'Birthday', '2026-10-06', 'Binjai', 60, 15000000, 5000000, 10000000, 'Transfer', 'DP', 'Dikonfirmasi'),
('EVT-023', 8, 3, 'Wedding Celebration', 'Wedding', '2026-10-11', 'Berastagi', 450, 75000000, 25000000, 50000000, 'Transfer', 'DP', 'Dikonfirmasi'),
('EVT-024', 9, 2, 'Gathering Karyawan', 'Corporate Event', '2026-10-17', 'Deli Serdang', 210, 35000000, 0, 35000000, NULL, 'Belum Dibayar', 'Menunggu'),
('EVT-025', 10, 1, 'Seminar Kewirausahaan', 'Seminar', '2026-10-23', 'Medan', 95, 15000000, 15000000, 0, 'Transfer', 'Lunas', 'Selesai'),

-- NOVEMBER 2026
('EVT-026', 1, 2, 'Pernikahan Rizky dan Aulia', 'Wedding', '2026-11-04', 'Medan', 200, 35000000, 10000000, 25000000, 'Transfer', 'DP', 'Dikonfirmasi'),
('EVT-027', 2, 3, 'Seminar Nasional Ekonomi', 'Seminar', '2026-11-08', 'Deli Serdang', 400, 75000000, 75000000, 0, 'Transfer', 'Lunas', 'Selesai'),
('EVT-028', 3, 1, 'Birthday Party Tema Laut', 'Birthday', '2026-11-13', 'Medan', 75, 15000000, 0, 15000000, NULL, 'Belum Dibayar', 'Menunggu'),
('EVT-029', 4, 2, 'Corporate Anniversary', 'Corporate Event', '2026-11-19', 'Medan', 240, 35000000, 5000000, 30000000, 'Transfer', 'DP', 'Dikonfirmasi'),
('EVT-030', 5, 3, 'Wedding Exclusive', 'Wedding', '2026-11-26', 'Berastagi', 500, 75000000, 75000000, 0, 'Transfer', 'Lunas', 'Selesai'),

-- DESEMBER 2026
('EVT-031', 6, 1, 'Ulang Tahun Akhir Tahun', 'Birthday', '2026-12-03', 'Medan', 85, 15000000, 5000000, 10000000, 'Transfer', 'DP', 'Dikonfirmasi'),
('EVT-032', 7, 2, 'Seminar Akhir Tahun', 'Seminar', '2026-12-07', 'Deli Serdang', 220, 35000000, 35000000, 0, 'Transfer', 'Lunas', 'Selesai'),
('EVT-033', 8, 3, 'Corporate Year End Gathering', 'Corporate Event', '2026-12-12', 'Medan', 450, 75000000, 25000000, 50000000, 'Transfer', 'DP', 'Dikonfirmasi'),
('EVT-034', 9, 1, 'Wedding Desember', 'Wedding', '2026-12-18', 'Binjai', 95, 15000000, 0, 15000000, NULL, 'Belum Dibayar', 'Menunggu'),
('EVT-035', 10, 2, 'Birthday Celebration', 'Birthday', '2026-12-27', 'Medan', 200, 35000000, 10000000, 25000000, 'Transfer', 'DP', 'Dikonfirmasi'),

-- JANUARI 2027
('EVT-036', 1, 3, 'New Year Corporate Event', 'Corporate Event', '2027-01-05', 'Medan', 420, 75000000, 75000000, 0, 'Transfer', 'Lunas', 'Selesai'),
('EVT-037', 2, 1, 'Birthday Party Januari', 'Birthday', '2027-01-09', 'Deli Serdang', 70, 15000000, 5000000, 10000000, 'Transfer', 'DP', 'Dikonfirmasi'),
('EVT-038', 3, 2, 'Seminar Pengembangan Karier', 'Seminar', '2027-01-14', 'Medan', 190, 35000000, 0, 35000000, NULL, 'Belum Dibayar', 'Menunggu'),
('EVT-039', 4, 3, 'Wedding Garden Party', 'Wedding', '2027-01-20', 'Berastagi', 470, 75000000, 25000000, 50000000, 'Transfer', 'DP', 'Dikonfirmasi'),
('EVT-040', 5, 1, 'Corporate Team Gathering', 'Corporate Event', '2027-01-28', 'Medan', 90, 15000000, 15000000, 0, 'Transfer', 'Lunas', 'Selesai'),

-- FEBRUARI 2027
('EVT-041', 6, 2, 'Wedding Februari', 'Wedding', '2027-02-04', 'Medan', 210, 35000000, 10000000, 25000000, 'Transfer', 'DP', 'Dikonfirmasi'),
('EVT-042', 7, 3, 'Seminar Internasional', 'Seminar', '2027-02-09', 'Deli Serdang', 480, 75000000, 75000000, 0, 'Transfer', 'Lunas', 'Selesai'),
('EVT-043', 8, 1, 'Birthday Surprise', 'Birthday', '2027-02-15', 'Binjai', 80, 15000000, 0, 15000000, NULL, 'Belum Dibayar', 'Menunggu'),
('EVT-044', 9, 2, 'Corporate Product Launching', 'Corporate Event', '2027-02-21', 'Medan', 230, 35000000, 5000000, 30000000, 'Transfer', 'DP', 'Dikonfirmasi'),
('EVT-045', 10, 3, 'Wedding Grand Celebration', 'Wedding', '2027-02-27', 'Berastagi', 490, 75000000, 75000000, 0, 'Transfer', 'Lunas', 'Selesai'),

-- MARET 2027
('EVT-046', 1, 1, 'Birthday Party Maret', 'Birthday', '2027-03-04', 'Medan', 65, 15000000, 5000000, 10000000, 'Transfer', 'DP', 'Dikonfirmasi'),
('EVT-047', 2, 2, 'Seminar Digital Marketing', 'Seminar', '2027-03-10', 'Deli Serdang', 200, 35000000, 35000000, 0, 'Transfer', 'Lunas', 'Selesai'),
('EVT-048', 3, 3, 'Corporate Annual Meeting', 'Corporate Event', '2027-03-16', 'Medan', 450, 75000000, 25000000, 50000000, 'Transfer', 'DP', 'Dikonfirmasi'),
('EVT-049', 4, 1, 'Wedding Intimate Maret', 'Wedding', '2027-03-22', 'Binjai', 90, 15000000, 0, 15000000, NULL, 'Belum Dibayar', 'Menunggu'),
('EVT-050', 5, 2, 'Corporate Appreciation Night', 'Corporate Event', '2027-03-29', 'Medan', 240, 35000000, 35000000, 0, 'Transfer', 'Lunas', 'Selesai');

SELECT COUNT(*) AS total_booking
FROM booking;

SELECT
    TO_CHAR(tanggal_event, 'YYYY-MM') AS bulan,
    COUNT(*) AS jumlah_booking
FROM booking
GROUP BY TO_CHAR(tanggal_event, 'YYYY-MM')
ORDER BY bulan;

SELECT
    status_booking,
    COUNT(*) AS jumlah_booking
FROM booking
GROUP BY status_booking
ORDER BY status_booking;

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
    catatan
)
VALUES
(1, '2026-02-14', '08:00', '17:00', 'Medan', 'Selesai', 'Persiapan dan pelaksanaan pernikahan'),
(2, '2026-03-20', '08:00', '16:00', 'Deli Serdang', 'Selesai', 'Persiapan seminar teknologi'),
(3, '2026-04-10', '09:00', '18:00', 'Medan', 'Selesai', 'Persiapan corporate gathering'),
(4, '2026-12-20', '09:00', '17:00', 'Medan', 'Terjadwal', 'Persiapan ulang tahun'),
(5, '2026-12-28', '08:00', '17:00', 'Deli Serdang', 'Terjadwal', 'Persiapan pernikahan keluarga'),
(6, '2027-01-15', '09:00', '18:00', 'Medan', 'Terjadwal', 'Persiapan company anniversary'),
(7, '2027-01-25', '10:00', '17:00', 'Medan', 'Terjadwal', 'Persiapan birthday party'),
(8, '2027-02-10', '08:00', '16:00', 'Deli Serdang', 'Terjadwal', 'Persiapan seminar pendidikan'),
(9, '2027-02-20', '08:00', '18:00', 'Medan', 'Terjadwal', 'Persiapan wedding celebration'),
(10, '2027-03-05', '09:00', '15:00', 'Medan', 'Terjadwal', 'Persiapan corporate meeting');

SELECT * FROM jadwal
ORDER BY id;

-- ------------------------------------------------------------------------------------
-- 6. DATA LAYANAN TAMBAHAN EVENTIFY
-- ------------------------------------------------------------------------------------

INSERT INTO layanan (nama_layanan, deskripsi, harga, aktif)
VALUES
('Dekorasi Tambahan', 'Dekorasi tambahan sesuai tema acara', 3000000, TRUE),
('Dokumentasi Foto dan Video', 'Jasa dokumentasi foto dan video acara', 2500000, TRUE),
('Sound System Tambahan', 'Peralatan audio tambahan untuk acara', 1500000, TRUE),
('Catering Tambahan', 'Layanan konsumsi tambahan untuk tamu', 5000000, TRUE);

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