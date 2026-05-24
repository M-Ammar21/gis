export const publicationStatuses = {
    draft: { label: 'Draft', className: 'bg-slate-100 text-slate-700' },
    review: { label: 'Review', className: 'bg-rose-50 text-rose-700' },
    published: { label: 'Published', className: 'bg-emerald-50 text-emerald-700' },
    archived: { label: 'Archived', className: 'bg-red-50 text-red-700' },
};

export const adminActivity = [
    { id: 1, title: 'SPAM Lubuk Alung dipublikasi', time: '13 Mei 2026 20:12', actor: 'Validator' },
    { id: 2, title: 'SHP Batas Administrasi diimpor', time: '13 Mei 2026 18:40', actor: 'Operator' },
    { id: 3, title: 'Layer Posko BPBD diperbarui', time: '12 Mei 2026 16:05', actor: 'Admin' },
];

export const importQueue = [
    { id: 'IMP-2400', file: 'kawasan-hutan-kabupaten.rar', type: 'Shapefile RAR', status: 'Validasi', rows: 18 },
    { id: 'IMP-2401', file: 'jalan-kabupaten-padang-pariaman.geojson', type: 'GeoJSON', status: 'Berhasil', rows: 128 },
    { id: 'IMP-2402', file: 'posko-operasi.csv', type: 'CSV', status: 'Review', rows: 18 },
];
