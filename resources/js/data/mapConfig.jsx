import { Activity, CheckCircle2, CircleAlert, Clock3, Map as MapIcon, Satellite, ShieldCheck } from 'lucide-react';

export const DEFAULT_CENTER = [-0.64, 100.27];
export const DEFAULT_ZOOM = 11;

export const basemaps = {
    standard: {
        label: 'Peta',
        icon: MapIcon,
        url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        attribution: '&copy; OpenStreetMap contributors',
    },
    satellite: {
        label: 'Satelit',
        icon: Satellite,
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        attribution: 'Tiles &copy; Esri',
    },
};

export const themes = [
    { id: 'dampak', label: 'Dampak' },
    { id: 'penanganan', label: 'Penanganan' },
    { id: 'dukungan', label: 'Dukungan' },
];

export const statusMeta = {
    selesai: { label: 'Selesai', color: '#15803d', bg: 'bg-emerald-50', text: 'text-emerald-700', icon: CheckCircle2 },
    proses: { label: 'Proses', color: '#be123c', bg: 'bg-rose-50', text: 'text-rose-700', icon: Clock3 },
    belum: { label: 'Belum', color: '#64748b', bg: 'bg-slate-100', text: 'text-slate-700', icon: CircleAlert },
    fungsional: { label: 'Fungsional', color: '#15803d', bg: 'bg-emerald-50', text: 'text-emerald-700', icon: CheckCircle2 },
    terbatas: { label: 'Fungsional Terbatas', color: '#9f1239', bg: 'bg-rose-50', text: 'text-rose-800', icon: Activity },
    terputus: { label: 'Terputus', color: '#dc2626', bg: 'bg-red-50', text: 'text-red-700', icon: CircleAlert },
    valid: { label: 'Valid', color: '#0f766e', bg: 'bg-teal-50', text: 'text-teal-700', icon: ShieldCheck },
    review: { label: 'Perlu Review', color: '#ca8a04', bg: 'bg-amber-50', text: 'text-amber-700', icon: Clock3 },
};

export const layerCatalog = [
    {
        category: 'Batas Administrasi',
        theme: 'referensi',
        organization: 'Diskominfo',
        layers: [
            { id: 'batas-kabupaten', name: 'Batas Kabupaten', geometry: 'polygon', count: 1 },
            { id: 'batas-kecamatan', name: 'Batas Kecamatan', geometry: 'polygon', count: 5 },
            { id: 'batas-desa', name: 'Batas Desa/Nagari', geometry: 'polygon', count: 12 },
        ],
    },
    {
        category: 'Sumber Daya Air',
        theme: 'dampak',
        organization: 'Dinas PUPR',
        layers: [
            { id: 'bendung', name: 'Bendung', geometry: 'point', count: 6 },
            { id: 'embung', name: 'Embung', geometry: 'polygon', count: 4 },
            { id: 'sungai', name: 'Sungai', geometry: 'line', count: 9 },
        ],
    },
    {
        category: 'Bina Marga',
        theme: 'penanganan',
        organization: 'Dinas PUPR',
        layers: [
            { id: 'jalan-nasional', name: 'Jalan Nasional', geometry: 'line', count: 3 },
            { id: 'jembatan', name: 'Jembatan', geometry: 'point', count: 8 },
            { id: 'jalan-kabupaten', name: 'Jalan Kabupaten', geometry: 'line', count: 21 },
        ],
    },
    {
        category: 'Cipta Karya',
        theme: 'penanganan',
        organization: 'Dinas PUPR',
        layers: [
            { id: 'spam', name: 'SPAM', geometry: 'point', count: 7 },
            { id: 'sanimas', name: 'SANIMAS', geometry: 'point', count: 5 },
            { id: 'tpa', name: 'TPA', geometry: 'polygon', count: 2 },
        ],
    },
    {
        category: 'Fasilitas Umum',
        theme: 'penanganan',
        organization: 'Dinas Kesehatan',
        layers: [
            { id: 'puskesmas', name: 'Puskesmas', geometry: 'point', count: 9 },
            { id: 'sekolah', name: 'Sekolah', geometry: 'point', count: 35 },
            { id: 'pasar', name: 'Pasar', geometry: 'point', count: 6 },
        ],
    },
    {
        category: 'Dukungan Operasional',
        theme: 'dukungan',
        organization: 'BPBD',
        layers: [
            { id: 'personel', name: 'Personel', geometry: 'point', count: 44 },
            { id: 'alat-berat', name: 'Alat Berat', geometry: 'point', count: 12 },
            { id: 'posko', name: 'Posko', geometry: 'point', count: 6 },
        ],
    },
];

export const defaultLayers = ['batas-kabupaten', 'batas-kecamatan', 'jalan-nasional', 'jalan-kabupaten', 'jembatan', 'spam', 'posko'];
