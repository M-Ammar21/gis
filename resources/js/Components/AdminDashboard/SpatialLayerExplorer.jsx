import { Filter, Layers3 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { geometryLabel } from '../../utils/mapDashboard';

export default function SpatialLayerExplorer({ isLoading, layerGroups, selectedLayer, onSelectLayer }) {
    const selectedLayerDetail = findLayer(layerGroups, selectedLayer);
    const layers = layerGroups.flatMap((group) => group.layers);
    const totalFeatures = layers.reduce((total, layer) => total + layer.count, 0);

    return (
        <Card>
            <CardHeader className="border-b border-slate-100">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <Filter className="text-rose-700" size={18} />
                            Filter Layer Data
                        </CardTitle>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Pilih layer untuk membatasi tabel objek spasial.
                        </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Aktif</p>
                        <p className="mt-1 text-sm font-semibold text-slate-800">
                            {selectedLayerDetail ? selectedLayerDetail.name : `Semua layer / ${totalFeatures} objek`}
                        </p>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-4 p-4">
                {isLoading && <LayerFilterSkeleton />}
                {!isLoading && (
                    <>
                        <button
                            className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-semibold transition ${
                                selectedLayer === 'all' ? 'border-rose-300 bg-rose-50 text-rose-800' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                            type="button"
                            onClick={() => onSelectLayer('all')}
                        >
                            <Layers3 size={15} />
                            Semua data
                            <span className="rounded bg-white/70 px-1.5 py-0.5 text-xs">{totalFeatures}</span>
                        </button>
                        <div className="flex flex-wrap gap-2">
                            {layers.map((layer) => (
                                <button
                                    className={`inline-flex h-8 min-w-0 items-center gap-2 rounded-lg border px-2.5 text-xs font-semibold transition ${
                                        selectedLayer === layer.slug
                                            ? 'border-rose-300 bg-rose-50 text-rose-800'
                                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                                    }`}
                                    key={layer.id}
                                    title={`${layer.name} / ${geometryLabel(layer.geometry)}`}
                                    type="button"
                                    onClick={() => onSelectLayer(layer.slug)}
                                >
                                    <span className="max-w-[180px] truncate">{layer.name}</span>
                                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600">{layer.count}</span>
                                </button>
                            ))}
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    );
}

function findLayer(groups, slug) {
    if (slug === 'all') {
        return null;
    }

    for (const group of groups) {
        const layer = group.layers.find((item) => item.slug === slug);

        if (layer) {
            return layer;
        }
    }

    return null;
}

function LayerFilterSkeleton() {
    return (
        <div className="space-y-3">
            <div className="h-9 w-36 animate-pulse rounded-lg bg-slate-100" />
            <div className="grid gap-3 xl:grid-cols-2">
                {Array.from({ length: 4 }).map((_, index) => (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3" key={index}>
                        <div className="mt-3 flex flex-wrap gap-2">
                            {Array.from({ length: 4 }).map((__, chipIndex) => (
                                <div className="h-8 w-24 animate-pulse rounded-lg bg-white" key={chipIndex} />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
