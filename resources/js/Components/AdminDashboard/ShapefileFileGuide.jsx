import { Database, FileCode2, FileText, MapPinned, Table2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';

const fileParts = [
    {
        extension: '.shp',
        title: 'Geometri',
        text: 'Bentuk spasial utama: point, line, polygon, atau multipolygon.',
        icon: MapPinned,
        tone: 'text-rose-700',
    },
    {
        extension: '.dbf',
        title: 'Atribut',
        text: 'Kolom data seperti nama objek, kode wilayah, status, luas, sumber, dan keterangan.',
        icon: Table2,
        tone: 'text-emerald-700',
    },
    {
        extension: '.prj',
        title: 'Proyeksi',
        text: 'Sistem koordinat untuk memastikan posisi layer jatuh di lokasi yang benar.',
        icon: FileCode2,
        tone: 'text-sky-700',
    },
    {
        extension: '.cpg',
        title: 'Encoding',
        text: 'Kode karakter untuk membaca teks dengan benar, termasuk nama wilayah dan atribut lokal.',
        icon: FileText,
        tone: 'text-amber-700',
    },
    {
        extension: '.shx',
        title: 'Indeks geometri',
        text: 'Mempercepat pembacaan dan membantu pasangan geometri dari file SHP.',
        icon: Database,
        tone: 'text-slate-700',
    },
    {
        extension: '.sbn/.sbx',
        title: 'Indeks spasial',
        text: 'Membantu pencarian spasial di beberapa software GIS; tidak wajib untuk import dasar.',
        icon: Database,
        tone: 'text-slate-500',
    },
    {
        extension: '.qml/.sld',
        title: 'Style terbuka',
        text: 'Dipakai untuk membaca warna garis, isi polygon, ketebalan, dan opacity layer bila tersedia.',
        icon: FileCode2,
        tone: 'text-violet-700',
    },
    {
        extension: '.lyr/.lyrx',
        title: 'Style ArcGIS',
        text: 'Diterima sebagai metadata style; .lyrx bisa dicoba dibaca bila struktur JSON-nya tersedia.',
        icon: FileCode2,
        tone: 'text-indigo-700',
    },
];

const extractedFields = [
    'Nama dataset dari file utama .shp',
    'Jumlah fitur dan tipe geometri',
    'Preview peta dari geometri SHP',
    'Atribut fitur dari DBF',
    'Layer peta otomatis per dataset',
    'Symbology dasar dari .sld/.qml/.lyrx bila bisa dibaca',
    'Status, progres, sumber, dan region bila kolom tersedia',
];

export default function ShapefileFileGuide() {
    return (
        <Card>
            <CardHeader className="border-b border-slate-100">
                <CardTitle>Informasi File Shapefile</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                    Satu dataset Shapefile biasanya terdiri dari beberapa file pendamping dengan nama dasar yang sama.
                </p>
            </CardHeader>
            <CardContent className="space-y-4 p-4">
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {fileParts.map((item) => {
                        const Icon = item.icon;

                        return (
                            <div className="rounded-lg border border-slate-200 bg-white p-3" key={item.extension}>
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{item.extension}</p>
                                        <p className="mt-1 text-sm font-semibold text-slate-950">{item.title}</p>
                                    </div>
                                    <Icon className={item.tone} size={18} />
                                </div>
                                <p className="mt-2 text-xs leading-5 text-slate-500">{item.text}</p>
                            </div>
                        );
                    })}
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-sm font-semibold text-slate-900">Data penting yang dipakai geoportal</p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                        {extractedFields.map((item) => (
                            <div className="rounded-md bg-white px-3 py-2 text-xs font-medium text-slate-600" key={item}>
                                {item}
                            </div>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
