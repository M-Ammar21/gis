import {
    BarChart3,
    CheckCircle2,
    Database,
    Download,
    Eye,
    Layers,
    MapPinned,
    ShieldCheck,
} from 'lucide-react';
import { Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { datasetCategories, portalProfile } from '../../data/geoportal';
import StatsPanel from './StatsPanel';

const viewCopy = {
    portal: {
        eyebrow: 'Geoportal kabupaten',
        title: 'Satu pintu data spasial',
        description: 'Katalog data, metadata, peta, dan dashboard operasional untuk wilayah kabupaten.',
    },
    viewer: {
        eyebrow: 'Viewer peta',
        title: 'Layer aktif di peta',
        description: 'Buka dataset, baca metadata singkat, dan cek atribut utama tanpa keluar dari peta.',
    },
    dashboard: {
        eyebrow: 'Dashboard spasial',
        title: 'Monitoring kabupaten',
        description: 'Pantau kondisi infrastruktur, dampak, penanganan, dan dukungan operasional.',
    },
};

export default function GeoportalPanel({
    activeView,
    datasets,
    selectedDataset,
    stats,
    visibleFeatures,
    onDatasetSelect,
    onDatasetView,
    onViewChange,
}) {
    const copy = viewCopy[activeView] ?? viewCopy.portal;
    const publicDatasets = datasets.filter((dataset) => dataset.accessLevel === 'Publik').length;
    const validDatasets = datasets.filter((dataset) => dataset.validationStatus === 'Valid').length;
    const opdCount = new Set(datasets.map((dataset) => dataset.organizationId)).size;

    return (
        <aside className="absolute bottom-6 left-4 top-[76px] z-[500] hidden w-[390px] lg:flex">
            <Card className="h-full w-full overflow-hidden bg-white/96 shadow-lg backdrop-blur">
                <CardHeader className="border-b border-slate-100">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-rose-700">{copy.eyebrow}</p>
                            <CardTitle className="mt-1 text-lg text-slate-950">{copy.title}</CardTitle>
                            <p className="mt-1 text-sm leading-5 text-slate-500">{copy.description}</p>
                        </div>
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-700">
                            {activeView === 'viewer' && <MapPinned size={19} />}
                            {activeView === 'dashboard' && <BarChart3 size={19} />}
                            {activeView === 'portal' && <Layers size={19} />}
                        </span>
                    </div>
                </CardHeader>

                <CardContent className="min-h-0 flex-1 overflow-y-auto p-4">
                    {activeView === 'portal' && (
                        <PortalOverview
                            opdCount={opdCount}
                            publicDatasets={publicDatasets}
                            validDatasets={validDatasets}
                            onViewChange={onViewChange}
                        />
                    )}

                    {activeView === 'viewer' && (
                        <ViewerView
                            selectedDataset={selectedDataset}
                            visibleFeatures={visibleFeatures}
                            onDatasetSelect={onDatasetSelect}
                            onDatasetView={onDatasetView}
                        />
                    )}

                    {activeView === 'dashboard' && (
                        <DashboardView datasets={datasets} stats={stats} visibleFeatures={visibleFeatures} />
                    )}
                </CardContent>
            </Card>
        </aside>
    );
}

function PortalOverview({ opdCount, publicDatasets, validDatasets, onViewChange }) {
    return (
        <div className="space-y-4">
            <section className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{portalProfile.region}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">{portalProfile.tagline}</p>
            </section>

            <div className="grid grid-cols-3 gap-2">
                <Metric label="Dataset publik" value={publicDatasets} />
                <Metric label="OPD" value={opdCount} />
                <Metric label="Valid" value={validDatasets} />
            </div>

            <section className="space-y-2">
                <h2 className="text-sm font-semibold text-slate-950">Akses cepat</h2>
                <div className="grid grid-cols-2 gap-2">
                    <QuickAction icon={MapPinned} label="Peta" onClick={() => onViewChange('viewer')} />
                    <QuickAction icon={BarChart3} label="Dashboard" onClick={() => onViewChange('dashboard')} />
                </div>
            </section>

            <section className="space-y-2">
                <h2 className="text-sm font-semibold text-slate-950">Kategori utama</h2>
                {datasetCategories
                    .filter((category) => category.id !== 'all')
                    .map((category) => (
                        <div className="flex items-center justify-between border-b border-slate-100 py-2 text-sm" key={category.id}>
                            <span className="font-medium text-slate-700">{category.name}</span>
                            <span className="text-xs text-slate-400">Dataset</span>
                        </div>
                    ))}
            </section>
        </div>
    );
}

function ViewerView({ selectedDataset, visibleFeatures, onDatasetSelect, onDatasetView }) {
    if (!selectedDataset) {
        return (
            <div className="space-y-4">
                <div className="border border-dashed border-slate-300 p-4 text-sm leading-6 text-slate-500">
                    Pilih dataset dari katalog untuk melihat metadata ringkas dan atribut awal di sini.
                </div>
                <p className="text-sm font-semibold text-slate-950">{visibleFeatures.length} fitur tampil di peta</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <DatasetMetadata dataset={selectedDataset} />
            <div className="flex gap-2">
                <Button className="flex-1" size="sm" type="button" onClick={() => onDatasetView(selectedDataset)}>
                    <Eye size={14} />
                    Fokus layer
                </Button>
                <Button className="flex-1" disabled={!selectedDataset.downloadable} size="sm" type="button" variant="outline">
                    <Download size={14} />
                    Export
                </Button>
            </div>
            <AttributePreview dataset={selectedDataset} />
            <Button className="w-full" size="sm" type="button" variant="ghost" onClick={() => onDatasetSelect(null)}>
                Tutup metadata
            </Button>
        </div>
    );
}

function DashboardView({ datasets, stats, visibleFeatures }) {
    const reviewCount = datasets.filter((dataset) => dataset.validationStatus !== 'Valid').length;

    return (
        <div className="space-y-4">
            <StatsPanel stats={stats} />
            <section className="grid grid-cols-2 gap-2">
                <Metric label="Fitur tampil" value={visibleFeatures.length} />
                <Metric label="Perlu review" value={reviewCount} />
            </section>
            <section className="space-y-2">
                <h2 className="text-sm font-semibold text-slate-950">Kualitas data</h2>
                {datasets.slice(0, 4).map((dataset) => (
                    <div className="flex items-center justify-between gap-3 border-b border-slate-100 py-2" key={dataset.id}>
                        <span className="min-w-0 truncate text-sm font-medium text-slate-700">{dataset.name}</span>
                        <DatasetStatus status={dataset.validationStatus} />
                    </div>
                ))}
            </section>
        </div>
    );
}

function DatasetMetadata({ dataset }) {
    return (
        <section className="space-y-3">
            <div>
                <h2 className="text-base font-semibold text-slate-950">{dataset.name}</h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">{dataset.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
                <MetadataRow label="OPD" value={dataset.organization} />
                <MetadataRow label="Akses" value={dataset.accessLevel} />
                <MetadataRow label="Geometri" value={dataset.geometry} />
                <MetadataRow label="Update" value={dataset.updatedAt} />
                <MetadataRow label="Sistem koordinat" value={dataset.coordinateSystem} />
                <MetadataRow label="Skala" value={dataset.scale} />
            </div>
        </section>
    );
}

function AttributePreview({ dataset }) {
    return (
        <section className="space-y-2">
            <h2 className="text-sm font-semibold text-slate-950">Atribut utama</h2>
            <div className="overflow-hidden rounded-lg border border-slate-200">
                {dataset.fields.slice(0, 5).map((field) => (
                    <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2 last:border-b-0" key={field}>
                        <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">Field</span>
                        <span className="text-sm font-medium text-slate-700">{field}</span>
                    </div>
                ))}
            </div>
        </section>
    );
}

function Metric({ label, value }) {
    return (
        <div className="rounded-lg border border-slate-100 bg-white px-3 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
            <p className="mt-1 text-2xl font-bold text-slate-950">{value}</p>
        </div>
    );
}

function QuickAction({ href, icon: Icon, label, onClick }) {
    if (href) {
        return (
            <Button asChild className="h-auto flex-col gap-2 py-3" variant="outline">
                <Link href={href}>
                    <Icon size={16} />
                    <span className="text-xs">{label}</span>
                </Link>
            </Button>
        );
    }

    return (
        <Button className="h-auto flex-col gap-2 py-3" type="button" variant="outline" onClick={onClick}>
            <Icon size={16} />
            <span className="text-xs">{label}</span>
        </Button>
    );
}

function DatasetStatus({ status }) {
    const isValid = status === 'Valid';

    return (
        <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${
                isValid ? 'bg-teal-50 text-teal-700' : 'bg-amber-50 text-amber-700'
            }`}
        >
            {isValid ? <ShieldCheck size={12} /> : <CheckCircle2 size={12} />}
            {status}
        </span>
    );
}

function MetadataRow({ label, value }) {
    return (
        <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
            <p className="mt-1 text-sm font-medium text-slate-700">{value}</p>
        </div>
    );
}
