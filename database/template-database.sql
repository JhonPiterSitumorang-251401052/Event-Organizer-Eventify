-- ====================================================================================
-- UAS BASIS DATA
-- ====================================================================================
-- Judul Proyek : Eventify Event Organizer
-- Lab          : Lab 1 & Lab 2
-- Anggota      :
--   1. 251401112 | Carlos Annacondia Meliala (Ketua)
--   2. 251401052 | Jhon Piter Situmorang
--   3. 251401085 | Alfandy Foncesa Simanjorang
--   4. 251401088 | Humairo Hendrifa
--   5. 251401139 | Azka Reifan Yusyfa Nasution
-- ====================================================================================
-- PETUNJUK
--   - Minimal 10 query: OVERVIEW minimal 3, komponen lain minimal 1.
--   - QUERY 8 sampai 10 bebas: isi komponennya sendiri sesuai kebutuhan website.
--   - Ganti semua tanda [ ... ], termasuk teks contohnya.
--   - HASIL diisi dengan output query, maksimal 10 baris pertama.
--   - Query lebih dari 10 ditulis setelah QUERY 10 (lihat bagian paling bawah).
--
-- Catatan: seluruh query di bawah dijalankan pada database `eventify_db`
--          yang dibuat dari database/schema.sql + database/seed-data.sql.
-- ====================================================================================


-- ------------------------------------------------------------------------------------
-- QUERY 1) OVERVIEW
-- ------------------------------------------------------------------------------------
-- JUDUL   : Total pemasukan seluruh booking Eventify
-- MASALAH : Pemilik ingin mengetahui total pemasukan, jumlah yang sudah diterima,
--           dan jumlah yang masih menunggu pembayaran tanpa menghitung manual.

SELECT
    COUNT(*) AS jumlah_booking,
    SUM(total_harga) AS total_pemasukan,
    SUM(jumlah_dibayar) AS total_diterima,
    SUM(sisa_pembayaran) AS total_belum_dibayar
FROM booking;

-- HASIL   :
--  jumlah_booking | total_pemasukan | total_diterima | total_belum_dibayar
-- ----------------+-----------------+----------------+---------------------
--              10 |    390000000.00 |   235000000.00 |        155000000.00
-- (1 row)


-- ------------------------------------------------------------------------------------
-- QUERY 2) OVERVIEW
-- ------------------------------------------------------------------------------------
-- JUDUL   : Ringkasan booking menurut status pembayaran
-- MASALAH : Admin ingin tahu berapa booking yang lunas, berupa DP, dan belum dibayar
--           supaya penagihan sisa pembayaran dapat dilakukan tepat waktu.

SELECT status_pembayaran,
       COUNT(*) AS jumlah_booking,
       SUM(total_harga) AS total_nominal
FROM booking
GROUP BY status_pembayaran
ORDER BY jumlah_booking DESC, status_pembayaran;

-- HASIL   :
--  status_pembayaran | jumlah_booking | total_nominal
-- -------------------+----------------+---------------
--  Lunas             |              5 |  155000000.00
--  DP                |              3 |  165000000.00
--  Belum Dibayar     |              2 |   70000000.00
-- (3 rows)


-- ------------------------------------------------------------------------------------
-- QUERY 3) OVERVIEW
-- ------------------------------------------------------------------------------------
-- JUDUL   : Rata-rata nilai satu booking
-- MASALAH : Pemilik ingin mengetahui rata-rata nilai kontrak beserta nilai terkecil
--           dan terbesar untuk menentukan batas bawah promo paket.

SELECT ROUND(AVG(total_harga), 2) AS rata_nilai_booking,
       MIN(total_harga) AS booking_termurah,
       MAX(total_harga) AS booking_termahal
FROM booking;

-- HASIL   :
--  rata_nilai_booking | booking_termurah | booking_termahal
-- --------------------+------------------+------------------
--         39000000.00 |      15000000.00 |      75000000.00
-- (1 row)


-- ------------------------------------------------------------------------------------
-- QUERY 4) TREND
-- ------------------------------------------------------------------------------------
-- JUDUL   : Jumlah booking per bulan
-- MASALAH : Pemilik ingin mengetahui apakah pesanan naik atau turun dari bulan ke
--           bulan agar jumlah crew dapat dijadwalkan sejak jauh hari.

SELECT TO_CHAR(tanggal_event, 'YYYY-MM') AS bulan,
       COUNT(*) AS jumlah_booking,
       SUM(total_harga) AS nilai_booking
FROM booking
GROUP BY 1
ORDER BY 1;

-- HASIL   :
--  bulan  | jumlah_booking | nilai_booking
-- ---------+----------------+---------------
--  2026-02 |              1 |   15000000.00
--  2026-03 |              1 |   35000000.00
--  2026-04 |              1 |   75000000.00
--  2026-12 |              2 |   50000000.00
--  2027-01 |              2 |   90000000.00
--  2027-02 |              2 |  110000000.00
--  2027-03 |              1 |   15000000.00
-- (7 rows)


-- ------------------------------------------------------------------------------------
-- QUERY 5) CATEGORY
-- ------------------------------------------------------------------------------------
-- JUDUL   : Jenis acara yang paling banyak dipesan
-- MASALAH : Tim marketing ingin mengetahui kategori acara terlaris supaya anggaran
--           promosi difokuskan ke jenis acara yang paling sering dipesan.

SELECT kategori_event,
       COUNT(*) AS jumlah_booking,
       SUM(jumlah_tamu) AS total_tamu
FROM booking
GROUP BY kategori_event
ORDER BY jumlah_booking DESC, total_tamu DESC;

-- HASIL   :
--  kategori_event  | jumlah_booking | total_tamu
-- -----------------+----------------+------------
--  Corporate Event |              3 |        910
--  Wedding         |              3 |        780
--  Seminar         |              2 |        430
--  Birthday        |              2 |        160
-- (4 rows)


-- ------------------------------------------------------------------------------------
-- QUERY 6) PERFORMANCE
-- ------------------------------------------------------------------------------------
-- JUDUL   : 5 pelanggan dengan total transaksi terbesar
-- MASALAH : Pemilik ingin memberi apresiasi atau promo khusus kepada pelanggan
--           yang paling loyal kepada Eventify.

SELECT p.nama AS pelanggan,
       p.email,
       COUNT(b.id) AS jumlah_booking,
       SUM(b.total_harga) AS total_transaksi
FROM pelanggan p
JOIN booking b ON b.pelanggan_id = p.id
GROUP BY p.id, p.nama, p.email
ORDER BY total_transaksi DESC
LIMIT 5;

-- HASIL   :
--  pelanggan |       email       | jumlah_booking | total_transaksi
-- -----------+-------------------+----------------+-----------------
--  Alfandy   | alfandy@gmail.com |              2 |    110000000.00
--  Azka      | azka@gmail.com    |              2 |     90000000.00
--  Carlos    | carlos@gmail.com  |              2 |     90000000.00
--  Jhon      | jhon@gmail.com    |              2 |     50000000.00
--  Humairo   | humairo@gmail.com |              2 |     50000000.00
-- (5 rows)


-- ------------------------------------------------------------------------------------
-- QUERY 7) STATUS OPERASIONAL
-- ------------------------------------------------------------------------------------
-- JUDUL   : Booking yang masih menunggu konfirmasi
-- MASALAH : Admin perlu menghubungi klien yang bookingnya belum dikonfirmasi dan
--           belum membayar agar acaranya tidak batal mendadak.

SELECT b.kode_booking,
       b.nama_event,
       b.tanggal_event,
       b.status_booking,
       b.status_pembayaran,
       p.nama AS pelanggan,
       p.no_telepon
FROM booking b
JOIN pelanggan p ON p.id = b.pelanggan_id
WHERE b.status_booking = 'Menunggu'
ORDER BY b.tanggal_event;

-- HASIL   :
--  kode_booking |     nama_event      | tanggal_event | status_booking | status_pembayaran | pelanggan |  no_telepon
-- --------------+---------------------+---------------+----------------+-------------------+-----------+--------------
--  EVT-005      | Pernikahan Keluarga | 2026-12-28    | Menunggu       | Belum Dibayar     | Humairo   | 081234567805
--  EVT-008      | Seminar Pendidikan  | 2027-02-10    | Menunggu       | Belum Dibayar     | Alfandy   | 081234567803
-- (2 rows)


-- ------------------------------------------------------------------------------------
-- QUERY 8) KALENDER JADWAL
-- ------------------------------------------------------------------------------------
-- JUDUL   : Ketersediaan slot kalender pada Desember 2026
-- MASALAH : Admin kalender perlu mengetahui tanggal mana yang sudah terbooking,
--           diblokir, atau masih kosong untuk ditawarkan kepada klien baru.

SELECT j.tanggal,
       j.slot_status,
       j.judul_event,
       j.klien,
       j.waktu_mulai,
       j.waktu_selesai,
       j.lokasi
FROM jadwal j
WHERE j.tanggal BETWEEN DATE '2026-12-01' AND DATE '2026-12-31'
ORDER BY j.tanggal, j.id;

-- HASIL   :
--  tanggal   | slot_status |              judul_event              |  klien  | waktu_mulai | waktu_selesai |        lokasi
-- ------------+-------------+---------------------------------------+---------+-------------+---------------+----------------------
--  2026-12-20 | booked      | Ulang Tahun Putri                     | Azka    | 09:00:00    | 17:00:00      | Medan
--  2026-12-24 | blocked     | Venue dikunci untuk perawatan berkala | -       | 08:00:00    | 22:00:00      | Grand Ballroom Medan
--  2026-12-28 | booked      | Pernikahan Keluarga                   | Humairo | 08:00:00    | 17:00:00      | Deli Serdang
-- (3 rows)


-- ------------------------------------------------------------------------------------
-- QUERY 9) PORTFOLIO DAN GALERI
-- ------------------------------------------------------------------------------------
-- JUDUL   : Portofolio beserta jumlah foto galeri yang tersedia
-- MASALAH : Admin portofolio ingin mengetahui event mana yang fotonya belum lengkap
--           supaya dokumentasi dapat dilengkapi sebelum dipublikasikan.

SELECT p.judul,
       p.kategori,
       p.jumlah_tamu,
       COUNT(g.id) AS jumlah_foto_galeri
FROM portfolio p
LEFT JOIN gallery g ON g.portfolio_id = p.id
GROUP BY p.id, p.judul, p.kategori, p.jumlah_tamu
ORDER BY jumlah_foto_galeri ASC, p.judul
LIMIT 10;

-- HASIL   :
--                     judul                     | kategori  | jumlah_tamu | jumlah_foto_galeri
-- ----------------------------------------------+-----------+-------------+--------------------
--  Annual Gathering PT Perkebunan Sei Sikambing | Corporate |        1200 |                  1
--  Kids Party Ocean Explorer                    | Birthday  |          60 |                  1
--  Launching Produk Horizon X                   | Corporate |         300 |                  1
--  Pernikahan Christian dan Michelle            | Wedding   |         450 |                  1
--  Pernikahan di Pinggir Danau Toba             | Wedding   |         120 |                  1
--  Seminar Nasional UMKM Digital                | Seminar   |         400 |                  1
--  Surprise Birthday Pak Rangga                 | Birthday  |         150 |                  1
--  Talkshow UMKM Malay Deli                     | Seminar   |         200 |                  1
--  Town Hall dan Konferensi Tahunan             | Corporate |         650 |                  1
--  Ulang Tahun ke-25 Nadia                      | Birthday  |          80 |                  1
-- (10 rows)


-- ------------------------------------------------------------------------------------
-- QUERY 10) PAKET
-- ------------------------------------------------------------------------------------
-- JUDUL   : Peringkat paket berdasarkan jumlah pemakaian
-- MASALAH : Pemilik ingin mengetahui paket mana yang paling banyak dipakai klien
--           dan berapa total nilai yang dihasilkan tiap paket.

SELECT pk.nama_paket,
       pk.harga,
       pk.kapasitas_tamu,
       COUNT(b.id) AS jumlah_dipakai,
       COALESCE(SUM(b.total_harga), 0) AS total_nilai_booking
FROM paket pk
LEFT JOIN booking b ON b.paket_id = pk.id
GROUP BY pk.id, pk.nama_paket, pk.harga, pk.kapasitas_tamu
ORDER BY jumlah_dipakai DESC, pk.harga;

-- HASIL   :
--  nama_paket |    harga    | kapasitas_tamu | jumlah_dipakai | total_nilai_booking
-- ------------+-------------+----------------+----------------+---------------------
--  Basic      | 15000000.00 |            100 |              4 |         60000000.00
--  Premium    | 35000000.00 |            250 |              3 |        105000000.00
--  Exclusive  | 75000000.00 |            500 |              3 |        225000000.00
-- (3 rows)


-- ------------------------------------------------------------------------------------
-- QUERY TAMBAHAN (opsional)
-- Query nomor 11 dan seterusnya ditulis di bawah baris ini.
-- ------------------------------------------------------------------------------------

-- ------------------------------------------------------------------------------------
-- QUERY 11) LAYANAN TAMBAHAN
-- ------------------------------------------------------------------------------------
-- JUDUL   : Pendapatan dari layanan tambahan yang paling laris
-- MASALAH : Pemilik ingin mengetahui layanan pendukung mana yang paling sering
--           dibeli klien untuk menentukan paket bundling berikutnya.

SELECT l.nama_layanan,
       l.kategori,
       COUNT(db.id) AS jumlah_pemakaian,
       SUM(db.subtotal) AS total_pendapatan_tambahan
FROM layanan l
LEFT JOIN detail_booking db ON db.layanan_id = l.id
GROUP BY l.id, l.nama_layanan, l.kategori
ORDER BY total_pendapatan_tambahan DESC NULLS LAST, l.nama_layanan;

-- HASIL   :
--         nama_layanan        |     kategori      | jumlah_pemakaian | total_pendapatan_tambahan
-- ----------------------------+-------------------+------------------+---------------------------
--  Catering Tambahan          | Layanan Pendukung |                2 |               10000000.00
--  Dekorasi Tambahan          | Layanan Pendukung |                3 |                9000000.00
--  Dokumentasi Foto dan Video | Layanan Pendukung |                3 |                7500000.00
--  Sound System Tambahan      | Layanan Pendukung |                2 |                3000000.00
--  Birthday                   | Jenis Acara       |                0 |
--  Corporate Event            | Jenis Acara       |                0 |
--  Seminar                    | Jenis Acara       |                0 |
--  Wedding                    | Jenis Acara       |                0 |
-- (8 rows)

-- ------------------------------------------------------------------------------------
-- QUERY 12) PERFORMA PAKET 
-- ------------------------------------------------------------------------------------
-- JUDUL   : Rekap jumlah booking, total nilai, dan sisa pembayaran per paket
-- MASALAH : Pemilik ingin mengetahui paket mana yang menyumbang nilai booking
--           terbesar serta sisa pembayaran yang masih perlu ditagih per paket
--           (tidak termasuk booking yang dibatalkan).

SELECT pk.nama_paket,
       COUNT(b.id) AS jumlah_booking,
       COALESCE(SUM(b.total_harga), 0) AS total_nilai_booking,
       COALESCE(SUM(b.jumlah_dibayar), 0) AS total_terbayar,
       COALESCE(SUM(b.sisa_pembayaran), 0) AS total_sisa_pembayaran
FROM paket pk
LEFT JOIN booking b
  ON b.paket_id = pk.id
  AND b.status_booking <> 'Dibatalkan'
GROUP BY pk.id, pk.nama_paket
HAVING COUNT(b.id) >= 1
ORDER BY total_nilai_booking DESC, pk.nama_paket;

-- HASIL   :
--  nama_paket | jumlah_booking | total_nilai_booking | total_terbayar | total_sisa_pembayaran
-- ------------+----------------+---------------------+----------------+-----------------------
--  Exclusive  |              3 |        225000000.00 |   150000000.00 |           75000000.00
--  Premium    |              3 |        105000000.00 |    35000000.00 |           70000000.00
--  Basic      |              4 |         60000000.00 |    50000000.00 |           10000000.00
-- (3 rows)

-- ------------------------------------------------------------------------------------
-- QUERY 13) FILTER BOOKING 
-- ------------------------------------------------------------------------------------
-- JUDUL   : Daftar booking untuk kategori acara Wedding
-- MASALAH : Admin ingin melihat daftar pelanggan yang memesan acara pernikahan
--           agar lebih mudah mempersiapkan kebutuhan acara sesuai kategorinya.

SELECT
    b.kode_booking,
    b.nama_event,
    p.nama AS nama_pelanggan,
    b.tanggal_event,
    b.jumlah_tamu,
    b.status_booking
FROM booking b
JOIN pelanggan p ON p.id = b.pelanggan_id
WHERE b.kategori_event = 'Wedding'
  AND b.status_booking <> 'Selesai'
ORDER BY b.tanggal_event ASC;

-- HASIL   :
-- kode_booking | nama_event                  | nama_pelanggan | tanggal_event | jumlah_tamu | status_booking
-- -------------+-----------------------------+----------------+---------------+-------------+---------------
-- EVT-019      | Pernikahan Adat Batak       | Azka           | 2026-09-18    | 100         | Dikonfirmasi
-- EVT-023      | Wedding Celebration         | Rizal Saputra  | 2026-10-11    | 450         | Dikonfirmasi
-- EVT-026      | Pernikahan Rizky dan Aulia  | Carlos         | 2026-11-04    | 200         | Dikonfirmasi
-- EVT-034      | Wedding Desember            | Nadia Putri    | 2026-12-18    | 95          | Menunggu
-- EVT-005      | Pernikahan Keluarga         | Humairo        | 2026-12-28    | 220         | Menunggu
-- EVT-039      | Wedding Garden Party        | Azka           | 2027-01-20    | 470         | Dikonfirmasi
-- EVT-041      | Wedding Februari            | Dimas Pratama  | 2027-02-04    | 210         | Dikonfirmasi
-- EVT-009      | Wedding Celebration         | Azka           | 2027-02-20    | 480         | Dikonfirmasi
-- EVT-049      | Wedding Intimate Maret      | Azka           | 2027-03-22    | 90          | Menunggu

-- ------------------------------------------------------------------------------------
-- QUERY 14) BOOKING — DAFTAR PIUTANG / BELUM LUNAS
-- ------------------------------------------------------------------------------------
-- JUDUL   : Daftar booking yang belum lunas
-- MASALAH : Admin perlu daftar booking yang masih punya sisa pembayaran, diurutkan
--           dari tanggal event terdekat, supaya bisa segera ditagih.

SELECT
    b.kode_booking,
    b.nama_event,
    b.tanggal_event,
    p.nama AS pelanggan,
    p.no_telepon,
    b.total_harga,
    b.jumlah_dibayar,
    b.sisa_pembayaran,
    (b.tanggal_event - CURRENT_DATE) AS sisa_hari
FROM booking b
JOIN pelanggan p ON p.id = b.pelanggan_id
WHERE b.status_pembayaran <> 'Lunas'
  AND b.status_booking NOT IN ('Selesai', 'Dibatalkan')
ORDER BY b.tanggal_event ASC;

-- HASIL   :
--  kode_booking |           nama_event            | tanggal_event |   pelanggan   |  no_telepon  | total_harga | jumlah_dibayar | sisa_pembayaran | sisa_hari
-- --------------+---------------------------------+---------------+---------------+---------------+-------------+----------------+-----------------+-----------
--  EVT-012      | Seminar Pendidikan Nasional     | 2026-08-10    | Putri Amelia  | 081234567811 | 35000000.00 |    10000000.00 |     25000000.00 |      -118
--  EVT-013      | Corporate Gathering Perusahaan  | 2026-08-15    | Rizal Saputra | 081234567812 | 75000000.00 |           0.00 |     75000000.00 |      -113
--  EVT-014      | Birthday Party Nadia            | 2026-08-20    | Nadia Putri   | 081234567813 | 15000000.00 |     5000000.00 |     10000000.00 |      -108
--  EVT-016      | Seminar Bisnis Digital          | 2026-09-03    | Carlos        | 081234567801 | 75000000.00 |    25000000.00 |     50000000.00 |       -94
--  EVT-017      | Ulang Tahun Anak Ceria          | 2026-09-07    | Jhon          | 081234567802 | 15000000.00 |           0.00 |     15000000.00 |       -90
--  EVT-019      | Pernikahan Adat Batak           | 2026-09-18    | Azka          | 081234567804 | 15000000.00 |     5000000.00 |     10000000.00 |       -79
--  EVT-020      | Launching Produk Perusahaan     | 2026-09-25    | Humairo       | 081234567805 | 75000000.00 |           0.00 |     75000000.00 |       -72
--  EVT-022      | Birthday Party Keluarga         | 2026-10-06    | Putri Amelia  | 081234567811 | 15000000.00 |     5000000.00 |     10000000.00 |       -61
--  EVT-023      | Wedding Celebration             | 2026-10-11    | Rizal Saputra | 081234567812 | 75000000.00 |    25000000.00 |     50000000.00 |       -56
--  EVT-024      | Gathering Karyawan              | 2026-10-17    | Nadia Putri   | 081234567813 | 35000000.00 |           0.00 |     35000000.00 |       -50
-- (10 rows)
-- Catatan: sisa_hari negatif berarti tanggal event sudah lewat, tetapi status booking
--          belum Selesai. Total keseluruhan ada 31 booking yang belum lunas.


-- ------------------------------------------------------------------------------------
-- QUERY 15) KALENDER — KETERSEDIAAN HARIAN DALAM SATU BULAN
-- ------------------------------------------------------------------------------------
-- JUDUL   : Ketersediaan slot harian pada Desember 2026
-- MASALAH : Admin kalender ingin melihat semua tanggal dalam satu bulan, termasuk
--           tanggal yang masih kosong, supaya bisa menawarkan slot baru ke klien.

WITH tanggal AS (
    SELECT generate_series(
        DATE '2026-12-01',
        DATE '2026-12-31',
        INTERVAL '1 day'
    )::date AS tgl
)
SELECT
    t.tgl,
    COUNT(j.id) AS jumlah_jadwal,
    CASE
        WHEN COUNT(j.id) = 0 THEN 'Kosong'
        ELSE 'Terisi'
    END AS status
FROM tanggal t
LEFT JOIN jadwal j
    ON j.tanggal = t.tgl
GROUP BY t.tgl
ORDER BY t.tgl;

-- HASIL (10 baris pertama; total 31 baris):
--  tgl        | jumlah_jadwal | status
-- ------------+---------------+--------
--  2026-12-01 |             0 | Kosong
--  2026-12-02 |             0 | Kosong
--  2026-12-03 |             0 | Kosong
--  2026-12-04 |             0 | Kosong
--  2026-12-05 |             0 | Kosong
--  2026-12-06 |             0 | Kosong
--  2026-12-07 |             0 | Kosong
--  2026-12-08 |             0 | Kosong
--  2026-12-09 |             0 | Kosong
--  2026-12-10 |             0 | Kosong
-- (10 rows)
-- Catatan: 2026-12-20 dan 2026-12-28 berstatus Terisi (masing-masing 1 jadwal).

-- ====================================================================================
-- AKHIR FILE
-- ====================================================================================
