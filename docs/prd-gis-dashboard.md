# PRD Geoportal GIS Kabupaten dan Dashboard Spasial

## 1. Ringkasan

Sistem ini adalah Geoportal GIS Kabupaten berbasis web untuk mengelola, mempublikasikan, mencari, melihat, dan memantau data geospasial resmi pada lingkup satu kabupaten. Produk terdiri dari portal data geospasial, katalog dataset, metadata, peta interaktif, dashboard tematik, modul admin data, serta API untuk kebutuhan integrasi internal.

Aplikasi dibangun dengan Laravel, React, Inertia, dan Leaflet/OpenStreetMap. Fokus utama produk adalah menyediakan satu pintu data spasial kabupaten yang mudah diakses publik dan tetap kuat untuk kebutuhan operasional internal melalui dashboard peta yang cepat, mudah dipindai, dan stabil ketika menampilkan banyak layer geospasial.

Referensi produk: Dashboard SIGI Penanganan Bencana Sumatera menampilkan pola utama berupa tab Dampak/Penanganan/Dukungan, kontrol layer, filter wilayah, mode peta/satelit, legenda, statistik kategori, dan detail item berbasis lokasi. Pola tersebut diadaptasi sebagai modul dashboard kabupaten. Untuk fungsi geoportal, sistem juga perlu memiliki katalog dataset, metadata, pencarian data, tabel atribut, pengelolaan OPD/sumber data, validasi, dan opsi unduh sesuai hak akses.

## 2. Tujuan Produk

1. Menyediakan portal resmi untuk publikasi dan akses data geospasial kabupaten.
2. Memudahkan pengguna menemukan dataset, membaca metadata, membuka layer di peta, melihat tabel atribut, dan mengunduh data jika diizinkan.
3. Menyediakan dashboard spasial untuk memantau infrastruktur, kejadian, dampak, penanganan, dan dukungan operasional di wilayah kabupaten.
4. Menjamin data memiliki sumber, tanggal update, status validasi, dan penanggung jawab yang jelas.
5. Memastikan performa tetap responsif untuk dataset menengah hingga besar melalui strategi optimasi geospasial di backend dan frontend.
6. Menyediakan fondasi teknis yang bisa dikembangkan menjadi integrasi API, layanan interoperabilitas GIS, dashboard tematik lain, dan modul analitik lanjutan.

## 3. Sasaran Pengguna

### Pengguna Publik

Mencari dataset publik, membaca metadata, melihat layer di peta, membuka ringkasan objek, dan mengunduh data publik yang memang boleh dibagikan.

### Perangkat Daerah/OPD

Menggunakan data spasial lintas sektor, mengusulkan pembaruan dataset, mengunggah data sesuai kewenangan, serta memastikan metadata dan sumber data setiap dataset tetap jelas.

### Operator/Admin Data

Mengelola dataset, layer, metadata, data spasial, atribut, dokumen/foto, status publikasi, validasi data, dan riwayat perubahan sebelum tampil di geoportal atau dashboard.

### Pimpinan/Manajemen

Memantau ringkasan progres, distribusi status, lokasi prioritas, tren penanganan, kualitas data, dan ketersediaan dataset strategis melalui dashboard dan panel statistik.

## 4. Ruang Lingkup

### Termasuk

1. Beranda geoportal kabupaten.
2. Katalog dataset/layer geospasial.
3. Metadata dataset, sumber data, OPD penanggung jawab, tahun data, lisensi, dan status validasi.
4. Viewer peta interaktif berbasis Leaflet/OpenStreetMap.
5. Dashboard spasial tematik untuk monitoring infrastruktur, dampak, penanganan, dan dukungan.
6. Basemap OpenStreetMap dan opsi basemap alternatif seperti satelit jika tersedia.
7. Layer control per kategori data.
8. Legend dinamis sesuai layer aktif.
9. Filter wilayah kecamatan/desa, kategori, OPD, status, periode, dan kata kunci.
10. Tabel atribut untuk dataset/layer.
11. Popup dan drawer detail objek.
12. Panel statistik ringkas.
13. Download/export data sesuai hak akses.
14. Modul admin data spasial, atribut, metadata, dan publikasi dataset.
15. API internal dan API publik terbatas untuk katalog, peta, statistik, filter, detail, dan metadata.
16. Optimasi performa untuk dataset menengah hingga besar.

### Tidak Termasuk Pada Fase Awal

1. Analisis spasial lanjutan seperti routing, network analysis, atau simulasi banjir.
2. Editing geometri langsung di peta untuk publik.
3. Mobile app native.
4. Sistem sensor real-time berbasis IoT.
5. Integrasi penuh dengan sistem eksternal yang belum tersedia API-nya.
6. Layanan OGC penuh seperti WMS/WFS melalui GeoServer pada fase awal, kecuali diputuskan sebagai kebutuhan integrasi wajib.
7. Peta cetak kompleks dengan layout kartografi lanjutan pada fase awal.

## 5. Referensi Fitur Dari Contoh

Sistem referensi dashboard menampilkan beberapa pola yang perlu diadaptasi:

1. Navigasi tematik: Dampak, Penanganan, dan Dukungan.
2. Kategori layer seperti Sumber Daya Air, Bina Marga, Cipta Karya, sanitasi, konektivitas, rumah hunian, dan mitigasi bencana.
3. Filter kecamatan dan desa/kelurahan dalam satu kabupaten.
4. Tombol mode Peta dan Satelit.
5. Panel Layer Control dengan checkbox per layer.
6. Panel Legenda yang berubah sesuai layer dan status.
7. Panel statistik seperti total item, status akses, status penanganan, dan progress.
8. Detail objek berisi lokasi, jenis data, status, dampak, dokumentasi, dan tindak lanjut.

Kebutuhan tambahan agar menjadi geoportal kabupaten:

1. Katalog dataset sebagai pintu masuk utama data geospasial.
2. Halaman detail dataset berisi metadata, preview peta, tabel atribut, statistik, dan riwayat update.
3. Pencarian dataset, wilayah, objek, OPD, dan kategori.
4. Layer batas administrasi kabupaten, kecamatan, dan desa/kelurahan sebagai referensi dasar.
5. Download/export dataset sesuai hak akses dan kebijakan data.
6. Workflow pengelolaan data lintas OPD: draft, review, published, archived.
7. Standar validasi geometri dan atribut sebelum dataset dipublikasikan.

## 6. Prinsip Produk

1. Geoportal adalah satu pintu data spasial kabupaten.
2. Dashboard adalah modul operasional untuk membaca kondisi dan prioritas, bukan pengganti katalog data.
3. Peta adalah cara utama untuk memahami data spasial, tetapi katalog, metadata, dan tabel atribut tetap wajib tersedia.
4. Setiap dataset harus memiliki sumber, OPD penanggung jawab, tanggal update, dan status validasi.
5. Legend wajib selalu konsisten dengan layer yang tampil.
6. Filter harus mengurangi beban data dari server, bukan hanya menyembunyikan data di browser.
7. Performa lebih penting daripada menampilkan semua data mentah sekaligus.
8. Desain visual harus operasional, padat, rapi, dan mudah dipindai.
9. Scope wilayah default selalu satu kabupaten dengan struktur kecamatan dan desa/kelurahan.

## 7. Kebutuhan Fungsional

### 7.1 Beranda Geoportal

Pengguna dapat membuka beranda geoportal kabupaten sebagai pintu masuk utama menuju katalog data, peta, dashboard, dan informasi pengelola.

Kebutuhan:

1. Menampilkan nama geoportal, deskripsi singkat, dan wilayah kabupaten aktif.
2. Menampilkan pencarian utama untuk dataset, objek, wilayah, dan OPD.
3. Menampilkan ringkasan jumlah dataset, layer, OPD kontributor, dan tanggal update terakhir.
4. Menampilkan kategori data utama seperti infrastruktur, batas administrasi, fasilitas umum, kebencanaan, lingkungan, dan tata ruang jika tersedia.
5. Menyediakan akses cepat ke katalog data, viewer peta, dashboard, dan halaman bantuan/kontak.

Acceptance criteria:

1. Pengguna dapat masuk ke katalog, viewer peta, atau dashboard dari beranda.
2. Pencarian dari beranda mengarah ke hasil katalog atau objek yang relevan.
3. Ringkasan jumlah dataset hanya menghitung dataset yang published untuk pengguna publik.

### 7.2 Katalog Dataset

Katalog dataset adalah daftar layer/data geospasial resmi kabupaten yang dapat dicari, difilter, dibuka di peta, dan diunduh sesuai hak akses.

Kebutuhan:

1. Menampilkan daftar dataset dalam bentuk list/table/card ringkas.
2. Setiap item katalog menampilkan nama dataset, kategori, OPD sumber, tahun data, status validasi, tanggal update, geometri, dan jumlah fitur jika tersedia.
3. Katalog dapat difilter berdasarkan kategori, OPD, kecamatan/desa, tahun data, tipe geometri, status publikasi, dan kata kunci.
4. Katalog mendukung sort berdasarkan nama, tanggal update, OPD, kategori, dan popularitas/sering dibuka jika tersedia.
5. Dataset dapat langsung dibuka di viewer peta.
6. Dataset yang belum published tidak tampil untuk pengguna publik.

Acceptance criteria:

1. Pengguna publik hanya melihat dataset published.
2. Filter katalog mengubah hasil tanpa reload halaman penuh.
3. Klik dataset membuka halaman detail dataset.

### 7.3 Detail Dataset dan Metadata

Setiap dataset memiliki halaman detail sebagai sumber informasi resmi sebelum data digunakan.

Metadata minimal:

1. Nama dataset.
2. Deskripsi.
3. Kategori.
4. OPD penanggung jawab.
5. Kontak pengelola data jika boleh ditampilkan.
6. Tahun data atau periode data.
7. Tanggal update terakhir.
8. Skala/resolusi atau tingkat ketelitian jika tersedia.
9. Sistem koordinat.
10. Tipe geometri: point, line, polygon, atau mixed jika diperlukan.
11. Cakupan wilayah: kabupaten, kecamatan, desa/kelurahan.
12. Sumber data.
13. Lisensi/ketentuan penggunaan.
14. Status validasi: draft, review, valid, perlu perbaikan, archived.
15. Status akses: publik, internal, terbatas.

Kebutuhan:

1. Halaman detail dataset menampilkan metadata, preview peta, ringkasan atribut, statistik singkat, dan riwayat update.
2. Pengguna dapat membuka dataset ke viewer peta dari halaman detail.
3. Pengguna dapat mengunduh dataset jika hak akses mengizinkan.
4. Halaman metadata tetap tersedia walaupun data geometri belum bisa diunduh.

Acceptance criteria:

1. Dataset published selalu memiliki metadata wajib.
2. Sistem menolak publikasi dataset jika metadata wajib belum lengkap.
3. Preview peta menampilkan bounding area atau sample fitur dataset.

### 7.4 Viewer Peta dan Dashboard Spasial

Viewer peta adalah ruang kerja untuk melihat layer geospasial. Dashboard spasial menggunakan viewer yang sama, tetapi dilengkapi tema, statistik, dan indikator operasional.

Kebutuhan viewer:

1. Peta tampil fullscreen dalam area utama aplikasi.
2. Basemap default menggunakan OpenStreetMap.
3. Tersedia pilihan basemap minimal:
   - Peta standar.
   - Satelit atau hybrid jika provider tersedia.
4. Peta mendukung zoom, pan, fit bounds, reset view, dan locate wilayah.
5. Reset view mengembalikan peta ke batas kabupaten.
6. Layer batas kabupaten, kecamatan, dan desa/kelurahan tersedia sebagai layer referensi.
7. Peta menampilkan loading state dan error state per layer.
8. Peta tidak membekukan UI saat layer besar dimuat.

Kebutuhan dashboard:

1. Dashboard menyediakan tema awal: Dampak, Penanganan, dan Dukungan.
2. Tema dapat ditambah untuk kebutuhan kabupaten seperti Infrastruktur, Fasilitas Umum, Tata Ruang, Kebencanaan, atau Lingkungan.
3. Pergantian tema mengubah layer, legend, statistik, dan filter yang relevan.
4. Filter wilayah tetap dipertahankan ketika tema berganti.

Acceptance criteria:

1. Saat viewer atau dashboard dibuka, peta terlihat dan bisa digerakkan tanpa error.
2. Basemap bisa diganti tanpa me-reset filter aktif.
3. Reset view selalu kembali ke cakupan kabupaten.
4. Pergantian tema dashboard tidak menghapus layer referensi wilayah.

### 7.5 Layer Control dan Legend Dinamis

Pengguna dapat mengaktifkan/menonaktifkan layer dan membaca arti simbol melalui legend yang selalu mengikuti layer aktif.

Contoh layer awal:

1. Batas Administrasi:
   - Batas Kabupaten.
   - Batas Kecamatan.
   - Batas Desa/Kelurahan.
2. Sumber Daya Air:
   - Bendung.
   - Embung.
   - Cek Dam.
   - Sungai.
   - Daerah Irigasi.
3. Bina Marga:
   - Jalan Nasional.
   - Jalan Kabupaten.
   - Jembatan Nasional.
   - Jembatan Kabupaten.
4. Cipta Karya:
   - SPAM.
   - PAMSIMAS.
   - SANIMAS.
   - PISEW.
   - TPA.
   - IPLT.
   - TPS3R.
   - Bangunan Gedung.
5. Fasilitas Umum dan Sosial:
   - Sekolah.
   - Puskesmas.
   - Kantor pemerintahan.
   - Pasar.
6. Dukungan:
   - Personel.
   - Alat berat.
   - Bahan/material.
   - Posko.

Kebutuhan:

1. Layer dikelompokkan per kategori dan/atau OPD.
2. Setiap layer memiliki checkbox/toggle.
3. Layer dapat dicari berdasarkan nama layer, kategori, OPD, atau tag.
4. Sistem menampilkan jumlah data per layer jika tersedia.
5. Layer yang tidak punya data tetap tampil dengan status kosong atau disabled sesuai kebutuhan.
6. Legend berubah berdasarkan layer aktif.
7. Legend mendukung Point, LineString, dan Polygon.
8. Legend mendukung warna/status seperti Selesai, Proses, Belum, Fungsional, Fungsional Terbatas, Terputus, Valid, Perlu Review, dan Arsip jika relevan.
9. Legend dapat collapse/expand dan tetap terbaca di desktop maupun mobile.
10. Legend tidak menampilkan layer yang sedang nonaktif.

Acceptance criteria:

1. Menyalakan layer memuat data layer tersebut.
2. Mematikan layer menghapus visual layer dari peta dan legend terkait.
3. Pencarian layer bekerja untuk nama layer, kategori, OPD, dan tag.
4. Jika tidak ada layer aktif, legend menampilkan empty state yang ringkas.

### 7.6 Filter dan Pencarian

Filter digunakan untuk membatasi data yang diminta dari server, sedangkan pencarian digunakan untuk menemukan dataset, wilayah, atau objek secara cepat.

Filter awal:

1. Kecamatan.
2. Desa/Kelurahan.
3. Kategori.
4. OPD.
5. Layer/dataset.
6. Status.
7. Status validasi.
8. Tahun/periode tanggal.
9. Tipe geometri.
10. Kata kunci.

Kebutuhan:

1. Filter dependent: desa/kelurahan mengikuti kecamatan.
2. Filter bisa di-reset.
3. Perubahan filter memuat ulang layer, katalog, tabel atribut, dan statistik sesuai konteks halaman.
4. URL menyimpan state filter agar bisa dibagikan.
5. Debounce diterapkan untuk pencarian teks.
6. Pencarian mendukung dataset, nama objek, alamat/wilayah, OPD, dan kategori.

Acceptance criteria:

1. Memilih kecamatan hanya menampilkan data pada kecamatan tersebut.
2. Memilih desa/kelurahan hanya menampilkan data pada desa/kelurahan tersebut.
3. Reset filter mengembalikan kondisi default.
4. Refresh halaman mempertahankan filter dari URL.

### 7.7 Tabel Atribut

Geoportal harus menyediakan mode tabel agar pengguna dapat membaca data atribut tanpa selalu bergantung pada peta.

Kebutuhan:

1. Tabel atribut tersedia pada halaman detail dataset dan viewer peta untuk layer aktif.
2. Tabel mendukung pagination, search, sort, dan filter kolom dasar.
3. Klik row melakukan zoom/pan ke objek di peta jika objek memiliki geometri.
4. Kolom sensitif dapat disembunyikan berdasarkan hak akses.
5. Tabel dapat diekspor jika dataset mengizinkan unduhan.

Acceptance criteria:

1. Tabel tidak memuat seluruh dataset besar sekaligus di browser.
2. Klik baris tabel membuka detail objek atau menyorot objek di peta.
3. Kolom yang ditandai internal tidak tampil untuk pengguna publik.

### 7.8 Popup dan Detail Objek

Saat pengguna memilih objek di peta atau tabel, sistem menampilkan ringkasan dan detail.

Ringkasan popup:

1. Nama objek.
2. Dataset/layer.
3. Kategori.
4. Status.
5. Wilayah administrasi.
6. Tombol lihat detail.

Detail drawer:

1. Nama objek.
2. Koordinat.
3. Alamat/wilayah.
4. Jenis data/infrastruktur.
5. Dataset sumber.
6. OPD penanggung jawab.
7. Status dampak atau penanganan jika relevan.
8. Progress jika relevan.
9. Deskripsi.
10. Foto/dokumen.
11. Tanggal update.
12. Sumber data.

Acceptance criteria:

1. Klik marker/garis/polygon membuka popup.
2. Tombol detail membuka drawer tanpa reload halaman.
3. Drawer dapat ditutup dan peta tetap pada posisi terakhir.
4. Detail objek tidak menampilkan atribut yang dibatasi untuk publik.

### 7.9 Panel Statistik dan Dashboard

Panel statistik menampilkan ringkasan sesuai tema, filter, dataset, dan layer aktif.

Contoh metrik:

1. Total objek.
2. Total dataset.
3. Total dataset per OPD.
4. Total terdampak.
5. Total selesai/proses/belum.
6. Progress rata-rata.
7. Status akses jalan.
8. Jumlah per kategori.
9. Distribusi per kecamatan/desa.
10. Dataset yang perlu review atau belum update.

Acceptance criteria:

1. Statistik berubah ketika filter berubah.
2. Statistik tidak menghitung layer nonaktif jika mode statistik layer aktif digunakan.
3. Statistik memiliki loading state dan empty state.
4. Dashboard dapat menampilkan indikator operasional dan indikator kualitas data.

### 7.10 Download dan Export

Geoportal menyediakan akses unduh data sesuai status akses dan hak pengguna.

Format awal:

1. CSV untuk atribut.
2. GeoJSON untuk data spasial.
3. Shapefile dalam format ZIP/RAR atau kumpulan file mentah berisi minimal `.shp` dan `.dbf`, dengan `.shx` dan `.prj` sangat disarankan. File pendukung seperti `.cpg`, `.sbn`, dan `.sbx` diterima jika tersedia.
3. Excel untuk data tabular jika diperlukan.
4. PDF ringkas untuk laporan/dashboard jika diperlukan.
5. SHP/ZIP dipertimbangkan pada fase lanjut atau jika menjadi kebutuhan wajib.

Kebutuhan:

1. Admin dapat menentukan apakah dataset boleh diunduh publik, internal, atau terbatas.
2. Unduhan dapat mengikuti filter aktif.
3. Sistem mencatat log unduhan untuk dataset terbatas.
4. File export besar diproses melalui queue.

Acceptance criteria:

1. Dataset publik dapat diunduh sesuai format yang diizinkan.
2. Dataset internal tidak dapat diunduh oleh pengguna publik.
3. Export hasil filter hanya berisi data sesuai filter.

### 7.11 Modul Admin Data dan Metadata

Admin dan operator dapat mengelola dataset geospasial, atribut, metadata, dan status publikasi.

Kebutuhan:

1. CRUD kategori dataset/layer.
2. CRUD OPD/sumber data.
3. CRUD dataset dan metadata.
4. CRUD objek spasial.
5. Upload GeoJSON atau Shapefile ZIP/RAR/multi-file untuk data point/line/polygon.
6. Import CSV untuk atribut dan koordinat point.
7. Upload foto/dokumen pendukung.
8. Validasi metadata sebelum publikasi.
9. Validasi geometri sebelum publikasi.
10. Audit log perubahan data.
11. Status publikasi: draft, review, published, archived.
12. Status validasi data: belum diperiksa, valid, perlu perbaikan, ditolak.

Acceptance criteria:

1. Admin dapat membuat dataset lengkap dengan metadata wajib.
2. Admin dapat membuat objek point dengan koordinat valid.
3. Operator dapat memperbarui status objek sesuai hak akses.
4. Data draft tidak tampil di geoportal publik atau dashboard publik.
5. Dataset tidak bisa published jika metadata wajib kosong.

### 7.12 Validasi Data Spasial

Validasi memastikan data yang dipublikasikan layak digunakan sebagai data kabupaten.

Kebutuhan:

1. Geometri wajib valid dan tidak kosong.
2. Koordinat objek harus berada di dalam atau beririsan dengan batas kabupaten, kecuali dataset referensi eksternal yang ditandai khusus.
3. Atribut wajib per dataset harus lengkap.
4. Sistem mendeteksi potensi duplikasi berdasarkan nama, koordinat, kode objek, atau atribut unik.
5. Sistem menampilkan ringkasan error import dan baris/fitur yang bermasalah.

Acceptance criteria:

1. Import gagal sebagian menampilkan daftar data yang perlu diperbaiki.
2. Dataset tidak dapat dipublikasikan jika geometri utama tidak valid.
3. Validator dapat memberi catatan review.

### 7.13 Role dan Hak Akses

Role awal:

1. Public viewer.
2. Authenticated viewer.
3. Operator OPD.
4. Validator.
5. Admin geoportal.
6. Super admin.

Kebutuhan:

1. Public viewer hanya melihat dataset dan objek published yang berstatus publik.
2. Authenticated viewer dapat melihat dataset internal jika diberi hak.
3. Operator OPD dapat membuat dan mengubah draft dataset milik OPD-nya.
4. Validator dapat menyetujui atau mengembalikan data untuk perbaikan.
5. Admin geoportal dapat mengelola user, role, kategori, OPD, konfigurasi layer, dan publikasi.
6. Super admin dapat mengelola konfigurasi sistem lintas modul.

Acceptance criteria:

1. Endpoint admin tidak bisa diakses user publik.
2. Dataset internal tidak tampil untuk publik.
3. Perubahan status publikasi hanya bisa dilakukan role yang diizinkan.

## 8. Kebutuhan Non-Fungsional

### 8.1 Performa

Target performa:

1. First meaningful geoportal view maksimal 3 detik pada koneksi 4G wajar.
2. Interaksi pan/zoom tetap responsif minimal 45 FPS untuk layer aktif normal.
3. API katalog dataset p95 maksimal 700 ms untuk filter umum.
4. API statistik p95 maksimal 700 ms untuk filter umum.
5. API detail objek atau detail dataset p95 maksimal 400 ms.
6. Loading layer p95 maksimal 1,5 detik per viewport untuk data yang sudah ter-cache.
7. Viewer peta dan dashboard tetap usable untuk minimal 100.000 objek point melalui clustering atau vector tile.
8. Tidak mengirim seluruh dataset kabupaten ke browser dalam satu request.

Strategi performa:

1. Gunakan server-side filtering berdasarkan bounding box, zoom level, wilayah, layer, dan status.
2. Gunakan clustering untuk point dalam jumlah besar.
3. Gunakan simplifikasi geometri untuk line/polygon pada zoom rendah.
4. Pertimbangkan vector tile untuk dataset besar.
5. Cache response layer populer berdasarkan filter dan tile/viewport.
6. Lazy load layer hanya saat diaktifkan.
7. Batalkan request lama ketika filter/viewport berubah cepat.
8. Gunakan pagination atau chunking untuk katalog dan tabel atribut.
9. Pisahkan endpoint statistik dari endpoint geometri.
10. Gunakan queue untuk export besar.
11. Gunakan CDN atau cache untuk tile dan asset statis.

### 8.2 Reliabilitas

1. Sistem tetap menampilkan basemap dan UI meskipun salah satu layer gagal dimuat.
2. Error layer ditampilkan pada layer terkait, bukan memblokir seluruh geoportal atau dashboard.
3. Data punya timestamp update dan sumber data.
4. Import data besar dilakukan lewat queue.
5. Export data besar tidak mengganggu proses akses katalog dan peta.

### 8.3 Keamanan

1. Proteksi endpoint admin dengan autentikasi dan otorisasi.
2. Validasi file upload berdasarkan tipe, ukuran, dan struktur.
3. Sanitasi atribut yang tampil pada popup/detail.
4. Rate limiting untuk endpoint publik.
5. Audit log untuk perubahan data penting.
6. Kontrol akses dataset berdasarkan status publik, internal, atau terbatas.
7. Download dataset terbatas harus tercatat dan hanya tersedia untuk role yang berhak.

### 8.4 Aksesibilitas dan Responsif

1. Geoportal, katalog, viewer peta, dan dashboard dapat digunakan di desktop, tablet, dan mobile.
2. Panel layer, legend, filter, tabel, dan detail dapat diakses via keyboard dasar.
3. Warna status tidak menjadi satu-satunya pembeda; gunakan label atau pola simbol.
4. Kontras teks memenuhi standar minimum WCAG AA untuk elemen penting.

## 9. Arsitektur Teknis

### 9.1 Stack

1. Backend: Laravel 12.
2. Frontend: React 18 + Inertia 2.
3. Styling: Tailwind CSS.
4. Map: Leaflet + OpenStreetMap.
5. Database awal: SQLite untuk development.
6. Database produksi yang direkomendasikan: PostgreSQL + PostGIS.
7. Queue: Laravel Queue.
8. Cache: Redis pada production.
9. Export: job queue untuk CSV/GeoJSON/Excel/PDF jika ukuran data besar.
10. Interoperabilitas GIS fase lanjut: GeoServer atau layanan OGC lain jika dibutuhkan.

Catatan: Untuk kebutuhan GIS serius, PostgreSQL + PostGIS sangat direkomendasikan karena indexing spasial, query bounding box, transformasi geometri, dan operasi geospasial jauh lebih siap dibanding SQLite biasa.

### 9.2 Komponen Frontend

Komponen utama:

1. `GeoportalHomePage`
2. `DatasetCatalogPage`
3. `DatasetDetailPage`
4. `MapViewerPage`
5. `DashboardPage`
6. `MapCanvas`
7. `BasemapSwitcher`
8. `ThemeTabs`
9. `LayerControlPanel`
10. `LegendPanel`
11. `FilterPanel`
12. `DatasetSearch`
13. `MetadataPanel`
14. `AttributeTable`
15. `StatsPanel`
16. `FeaturePopup`
17. `FeatureDetailDrawer`
18. `DownloadPanel`
19. `MapLoadingOverlay`
20. `AdminDatasetForm`
21. `ImportReviewPanel`

State utama:

1. Active page context: geoportal, katalog, viewer, dashboard, admin.
2. Active theme.
3. Active datasets/layers.
4. Active filters.
5. Map viewport.
6. Selected dataset.
7. Selected feature.
8. Attribute table state.
9. Layer loading/error status.
10. Download/export status.

### 9.3 Endpoint API Internal dan Publik

Endpoint awal:

1. `GET /api/portal/summary`
   - Mengambil ringkasan jumlah dataset, layer, OPD, update terakhir, dan statistik publik geoportal.
2. `GET /api/datasets`
   - Mengambil katalog dataset berdasarkan filter kategori, OPD, wilayah, tahun, status akses, dan kata kunci.
3. `GET /api/datasets/{dataset}`
   - Mengambil detail dataset, metadata, konfigurasi layer, status akses, dan ringkasan atribut.
4. `GET /api/datasets/{dataset}/features`
   - Mengambil fitur dataset berdasarkan bounds, zoom, filter wilayah, status, dan kata kunci.
5. `GET /api/datasets/{dataset}/attributes`
   - Mengambil tabel atribut dengan pagination, sort, dan filter kolom.
6. `GET /api/map/config`
   - Mengambil konfigurasi tema dashboard, kategori, layer, warna, simbol, basemap, dan legend.
7. `GET /api/map/features`
   - Mengambil fitur dashboard berdasarkan layer, filter, bounds, dan zoom.
8. `GET /api/map/statistics`
   - Mengambil statistik berdasarkan tema/filter/layer/dataset.
9. `GET /api/map/features/{id}`
   - Mengambil detail objek.
10. `GET /api/regions`
   - Mengambil kecamatan dan desa/kelurahan secara dependent dalam kabupaten aktif.
11. `POST /api/exports`
   - Membuat permintaan export dataset/hasil filter sesuai hak akses.
12. `GET /api/exports/{export}`
   - Mengecek status dan mengambil link hasil export jika sudah selesai.
13. `POST /admin/datasets`
   - Membuat dataset dan metadata.
14. `PUT /admin/datasets/{dataset}`
   - Memperbarui dataset dan metadata.
15. `POST /admin/datasets/{dataset}/import`
   - Import data spasial GeoJSON, Shapefile ZIP/RAR/multi-file, atau CSV koordinat.
16. `POST /admin/datasets/{dataset}/submit-review`
   - Mengirim dataset ke validator.
17. `POST /admin/datasets/{dataset}/publish`
   - Mempublikasikan dataset setelah validasi.

### 9.4 Model Data Konseptual

Entitas utama:

1. `regions`
   - id, parent_id, code, name, level, geometry.
   - Level awal: kabupaten, kecamatan, desa/kelurahan.
2. `organizations`
   - id, name, short_name, type, contact_name, contact_email, is_active.
   - Dipakai untuk OPD, unit kerja, atau sumber data resmi.
3. `dataset_categories`
   - id, name, slug, description, sort_order.
4. `geo_datasets`
   - id, organization_id, category_id, name, slug, description, geometry_type, year, period_start, period_end, coordinate_system, scale, source, license, access_level, validation_status, publication_status, published_at, updated_by.
5. `dataset_tags`
   - id, name, slug.
6. `dataset_tag`
   - dataset_id, tag_id.
7. `map_layers`
   - id, dataset_id, name, slug, style_config, legend_config, min_zoom, max_zoom, is_reference, is_active.
8. `map_features`
   - id, dataset_id, layer_id, region_id, name, status, progress, properties, geometry, published_at, source, updated_by.
9. `attribute_schemas`
   - id, dataset_id, field_name, label, data_type, is_required, is_public, sort_order.
10. `feature_media`
   - id, feature_id, type, path, caption.
11. `data_imports`
   - id, filename, status, summary, created_by.
12. `data_exports`
   - id, dataset_id, user_id, format, filters, status, file_path, expires_at.
13. `audit_logs`
   - id, user_id, action, entity_type, entity_id, before, after.

Index penting:

1. Spatial index pada `map_features.geometry`.
2. Index `dataset_id`, `layer_id`, `status`, `region_id`, `published_at`.
3. Index `geo_datasets.organization_id`, `category_id`, `access_level`, `validation_status`, `publication_status`, `year`.
4. Composite index untuk filter umum seperti `dataset_id + status + region_id`.
5. Full-text atau trigram search untuk nama dataset, nama objek, kategori, OPD, dan kata kunci metadata jika database mendukung.

## 10. Desain UX

### Struktur Navigasi

1. Beranda.
2. Katalog Data.
3. Viewer Peta.
4. Dashboard.
5. Unduhan/Export jika tersedia.
6. Bantuan/Kontak.
7. Admin untuk pengguna berwenang.

### Beranda Geoportal

1. Menampilkan pencarian utama sebagai fokus awal.
2. Menampilkan ringkasan dataset, OPD kontributor, update terakhir, dan kategori populer.
3. Menampilkan akses cepat ke katalog, viewer peta, dan dashboard.
4. Tidak menggunakan landing page pemasaran yang berlebihan; halaman harus langsung membantu pengguna menemukan data.

### Katalog Data

1. Layout utama berupa daftar dataset yang mudah dipindai.
2. Filter berada di sisi kiri pada desktop dan bottom sheet pada mobile.
3. Setiap dataset menampilkan metadata ringkas: OPD, kategori, tahun, tanggal update, status validasi, akses, dan tipe geometri.
4. Aksi utama: buka detail, lihat di peta, unduh jika diizinkan.

### Detail Dataset

1. Bagian atas berisi nama dataset, deskripsi singkat, OPD, status akses, dan tanggal update.
2. Tab konten: Metadata, Preview Peta, Tabel Atribut, Statistik, Riwayat Update.
3. Tombol unduh/export hanya muncul jika dataset mengizinkan dan pengguna memiliki hak akses.
4. Peringatan metadata tidak lengkap atau data perlu review harus terlihat untuk admin/validator.

### Layout Desktop

1. Header tipis berisi nama geoportal, navigasi utama, update terakhir, dan akses user.
2. Viewer peta dan dashboard menggunakan peta sebagai area utama.
3. Panel kiri untuk filter, katalog layer, dan layer aktif.
4. Panel kanan atau bawah untuk statistik, legend, metadata ringkas, dan tabel atribut sesuai konteks.
5. Drawer detail objek muncul dari kanan.
6. Tabel atribut dapat dibuka sebagai panel bawah agar peta tetap terlihat.

### Layout Mobile

1. Beranda dan katalog tetap mudah dibaca dengan pencarian di bagian atas.
2. Viewer peta dan dashboard tetap menjadikan peta sebagai layar utama.
3. Filter, layer, legend, metadata, tabel, dan statistik masuk ke bottom sheet/tab.
4. Kontrol peta dibuat ringkas.
5. Drawer detail menjadi full-height sheet.

### Visual Map

1. Point menggunakan ikon/simbol berbeda per kategori.
2. Status menggunakan warna konsisten:
   - Selesai: hijau.
   - Proses: kuning/oranye.
   - Belum: abu-abu/merah sesuai konteks risiko.
   - Terputus: merah.
   - Fungsional terbatas: oranye.
   - Fungsional: hijau.
3. Line jalan/sungai menggunakan ketebalan adaptif zoom.
4. Polygon menggunakan opacity rendah agar basemap tetap terbaca.
5. Batas administrasi kabupaten, kecamatan, dan desa/kelurahan menggunakan gaya visual yang lebih netral dibanding layer operasional.
6. Layer referensi tidak boleh mengalahkan layer utama secara visual.

## 11. Rencana Rilis

### Fase 1: MVP Geoportal dan Dashboard Kabupaten

1. Beranda geoportal.
2. Katalog dataset publik.
3. Metadata dataset minimal.
4. Viewer peta Leaflet + OpenStreetMap.
5. Layer batas kabupaten, kecamatan, dan desa/kelurahan.
6. Layer control dan legend dinamis.
7. Filter kecamatan/desa, kategori, OPD, status, periode, dan kata kunci.
8. Dashboard tematik awal: Dampak, Penanganan, dan Dukungan.
9. Popup dan detail drawer.
10. Statistik ringkas.
11. API katalog, fitur, detail dataset, detail objek, statistik, dan regions dengan server-side filtering.

### Fase 2: Admin Data, Metadata, dan Publikasi

1. CRUD OPD/sumber data.
2. CRUD kategori dataset/layer.
3. CRUD dataset dan metadata.
4. CRUD fitur/objek spasial.
5. Import CSV/GeoJSON/Shapefile ZIP/RAR/multi-file.
6. Upload media.
7. Draft/review/published/archived.
8. Validasi metadata dan geometri.
9. Audit log.

### Fase 3: Tabel Atribut, Export, dan Optimasi

1. Tabel atribut dengan pagination, sort, search, dan filter.
2. Export CSV/GeoJSON/Excel sesuai hak akses.
3. Export laporan PDF ringkas untuk dashboard jika diperlukan.
4. PostGIS untuk produksi.
5. Clustering server-side atau vector tile.
6. Cache Redis.
7. Queue import dan export.
8. Monitoring performa API dan frontend.

### Fase 4: Integrasi dan Analitik Lanjutan

1. Integrasi sistem eksternal milik OPD atau pemerintah daerah.
2. API publik terbatas untuk dataset yang boleh dibagikan.
3. Layanan interoperabilitas GIS seperti WMS/WFS jika dibutuhkan.
4. Dashboard tren.
5. Notifikasi update data penting.
6. Peta cetak/layout kartografi lanjutan.

## 12. Metrik Keberhasilan

1. Pengguna dapat menemukan dataset tertentu dalam kurang dari 30 detik.
2. Pengguna dapat menemukan objek tertentu di peta atau tabel dalam kurang dari 30 detik.
3. Pergantian filter utama selesai dalam kurang dari 2 detik pada data ter-cache.
4. Error rate API publik di bawah 1%.
5. Minimal 95% request detail dataset dan detail objek selesai di bawah 400 ms.
6. Tidak ada freeze UI di atas 1 detik saat layer dinyalakan.
7. Minimal 95% dataset published memiliki metadata wajib yang lengkap.
8. Admin/OPD dapat mengimpor data, melengkapi metadata, dan mempublikasikannya tanpa bantuan developer.
9. Validator dapat melihat daftar dataset yang perlu review dan memberi keputusan validasi.

## 13. Risiko dan Mitigasi

### Risiko: Dataset spasial terlalu besar untuk GeoJSON mentah

Mitigasi: gunakan bbox filtering, clustering, simplifikasi geometri, dan vector tile.

### Risiko: Tile provider terkena rate limit

Mitigasi: gunakan tile provider resmi/berbayar atau tile cache internal sesuai kebijakan lisensi.

### Risiko: Data lintas unit tidak konsisten

Mitigasi: definisikan schema atribut minimal, validasi import, dan workflow review.

### Risiko: Metadata dataset tidak lengkap

Mitigasi: jadikan metadata wajib sebagai syarat publikasi dan tampilkan checklist kelengkapan pada admin.

### Risiko: Dataset sensitif terunduh publik

Mitigasi: gunakan access level per dataset, kontrol role, audit log download, dan review sebelum publikasi.

### Risiko: Legend membingungkan karena terlalu banyak layer

Mitigasi: legend hanya menampilkan layer aktif dan dikelompokkan per kategori/status.

### Risiko: Dashboard berat di perangkat lapangan

Mitigasi: default layer minimal, lazy loading, cluster, dan mode ringan.

### Risiko: Geoportal terlalu kompleks untuk MVP

Mitigasi: fase awal fokus pada beranda, katalog, metadata minimal, viewer peta, dan dashboard utama; fitur export lanjutan, WMS/WFS, dan peta cetak kompleks masuk fase berikutnya.

## 14. Pertanyaan Terbuka

1. Kabupaten mana yang menjadi wilayah awal sistem?
2. OPD apa saja yang menjadi produsen data pada fase awal?
3. Dataset prioritas apa yang wajib tampil pada MVP?
4. Apakah data produksi sudah tersedia dalam format GeoJSON, SHP, CSV koordinat, atau API?
5. Dataset mana yang publik, internal, atau terbatas?
6. Apakah metadata harus mengikuti standar instansi tertentu?
7. Provider satelit apa yang boleh digunakan secara legal dan anggaran?
8. Apakah status dan kategori mengikuti standar instansi tertentu?
9. Apakah perlu fitur export PDF/Excel pada fase awal atau cukup fase 3?
10. Apakah perlu riwayat perubahan status per objek?
11. Apakah integrasi GeoServer/WMS/WFS menjadi kebutuhan wajib atau fase lanjut?

## 15. Sumber Referensi

1. Portal Penanganan Bencana Sumatera, SIGI PU: https://sigi.pu.go.id/bencanasumatera/
2. Halaman Penanganan Bencana Sumatera, SIGI PU: https://sigi.pu.go.id/bencanasumatera/penanganan.html
3. Berita Kementerian PU tentang dashboard SIGI dan integrasi SITABA: https://sahabat.pu.go.id/eppid/berita/detail/kementerian-pu-hadirkan-dashboard-pemantauan-penanganan-bencana-sumatera-secara-real-time
4. Ina-Geoportal BIG: https://big.go.id/content/produk/ina-geoportal
5. Portal web Ina-Geoportal: https://tanahair.indonesia.go.id/portal-web
6. OGC API Features: https://ogcapi.ogc.org/features/
7. OGC Standards WMS/WFS/GeoPackage dan spesifikasi geospasial lain: https://www.ogc.org/standards/
