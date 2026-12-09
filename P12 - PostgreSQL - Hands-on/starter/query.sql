INSERT INTO mahasiswa (nim, nama)
VALUES ('124140088', 'Diki Hurrisyail')
ON CONFLICT (nim) DO UPDATE SET nama = EXCLUDED.nama;

INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT m.id, k.id, 3
FROM mahasiswa m
CROSS JOIN matkul k
WHERE m.nim = '124140088'
AND k.kode IN ('IF25-22014', 'IF25-22017', 'IF25-21012')
ON CONFLICT DO NOTHING;

SELECT m.nim, m.nama, k.nama AS mata_kuliah, r.semester
FROM krs r
JOIN mahasiswa m ON m.id = r.mahasiswa_id
JOIN matkul k ON k.id = r.matkul_id
WHERE m.nim = '124140088' AND r.semester = 3;

SELECT m.nama AS mahasiswa, k.nama AS mata_kuliah, k.sks
FROM krs AS r
JOIN mahasiswa AS m ON m.id = r.mahasiswa_id
JOIN matkul AS k ON k.id = r.matkul_id
WHERE r.semester = 3
ORDER BY m.nama, k.nama;

SELECT m.nim, m.nama, SUM(k.sks) AS total_sks
FROM mahasiswa AS m
JOIN krs AS r ON r.mahasiswa_id = m.id
JOIN matkul AS k ON k.id = r.matkul_id
GROUP BY m.id, m.nim, m.nama
HAVING SUM(k.sks) > 6
ORDER BY m.nama;

CREATE TABLE kategori (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nama VARCHAR(100) NOT NULL UNIQUE CHECK (btrim(nama) <> '')
);

CREATE TABLE item (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    kategori_id BIGINT NOT NULL REFERENCES kategori(id) ON DELETE RESTRICT,
    nama VARCHAR(150) NOT NULL CHECK (btrim(nama) <> ''),
    nama_latin VARCHAR(150) NOT NULL UNIQUE CHECK (btrim(nama_latin) <> ''),
    siram_kali_per_minggu SMALLINT NOT NULL CHECK (siram_kali_per_minggu > 0),
    kebutuhan_cahaya VARCHAR(20) NOT NULL
        CHECK (kebutuhan_cahaya IN ('Rendah', 'Sedang', 'Tinggi'))
);

INSERT INTO kategori (nama) VALUES ('Daun');

INSERT INTO item (
    kategori_id, nama, nama_latin, siram_kali_per_minggu, kebutuhan_cahaya
)
SELECT id, 'Keladi Tengkorak', 'Alocasia sanderiana', 2, 'Sedang'
FROM kategori
WHERE nama = 'Daun';