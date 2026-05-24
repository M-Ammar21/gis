import { useEffect, useMemo, useState } from 'react';
import { Database, Edit3, Eye, Layers3, Search } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { geometryLabel } from '../../utils/mapDashboard';

export default function LayerManager({ onOpenLayer }) {
    const [layerGroups, setLayerGroups] = useState([]);
    const [keyword, setKeyword] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [editingLayerId, setEditingLayerId] = useState(null);
    const [editingName, setEditingName] = useState('');
    const [savingLayerId, setSavingLayerId] = useState(null);

    useEffect(() => {
        const controller = new AbortController();

        async function loadLayers() {
            setIsLoading(true);

            try {
                const response = await fetch('/api/admin/layers', {
                    headers: {
                        Accept: 'application/json',
                    },
                    signal: controller.signal,
                });
                const payload = await response.json().catch(() => ({}));

                if (!response.ok) {
                    throw new Error(payload.message ?? 'Layer belum bisa dimuat.');
                }

                setLayerGroups(payload.data ?? []);
            } finally {
                setIsLoading(false);
            }
        }

        loadLayers().catch((error) => {
            if (error.name !== 'AbortError') {
                setLayerGroups([]);
            }
        });

        return () => controller.abort();
    }, []);

    const layers = useMemo(() => {
        const query = keyword.trim().toLowerCase();

        return layerGroups
            .flatMap((group) => group.layers)
            .filter((layer) => {
                if (!query) {
                    return true;
                }

                return `${layer.name} ${layer.slug}`.toLowerCase().includes(query);
            });
    }, [keyword, layerGroups]);

    const totals = useMemo(() => ({
        layers: layerGroups.reduce((total, group) => total + group.layers.length, 0),
        features: layerGroups.reduce((total, group) => total + group.layers.reduce((layerTotal, layer) => layerTotal + layer.count, 0), 0),
        active: layerGroups.reduce((total, group) => total + group.layers.filter((layer) => layer.active).length, 0),
        published: layerGroups.reduce((total, group) => total + group.layers.reduce((layerTotal, layer) => layerTotal + layer.published, 0), 0),
    }), [layerGroups]);

    const updateLayerInState = (layerId, patch) => {
        setLayerGroups((current) => current.map((group) => ({
            ...group,
            layers: group.layers.map((layer) => (layer.id === layerId ? { ...layer, ...patch } : layer)),
        })));
    };

    const saveLayer = async (layer, payload) => {
        setSavingLayerId(layer.id);

        try {
            const response = await fetch(`/api/admin/layers/${layer.id}`, {
                method: 'PATCH',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });
            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(result.message ?? 'Layer belum bisa diperbarui.');
            }

            updateLayerInState(layer.id, {
                ...('name' in payload ? { name: result.data.name } : {}),
                ...('is_active' in payload ? { active: result.data.active } : {}),
                updatedAt: result.data.updatedAt,
            });
            setEditingLayerId(null);
        } finally {
            setSavingLayerId(null);
        }
    };

    const startEdit = (layer) => {
        setEditingLayerId(layer.id);
        setEditingName(layer.name);
    };

    return (
        <section className="space-y-4">
            <Card>
                <CardContent className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-4">
                    <LayerMetric icon={Layers3} label="Layer" value={totals.layers} />
                    <LayerMetric icon={Database} label="Objek" value={totals.features} />
                    <LayerMetric icon={Database} label="Published" value={totals.published} />
                    <LayerMetric icon={Layers3} label="Aktif" value={totals.active} />
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="border-b border-slate-100">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <CardTitle>Manajemen Layer</CardTitle>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Halaman ini dipakai untuk audit struktur layer, metadata teknis, status aktif, dan jumlah data per layer.
                            </p>
                        </div>
                        <div className="relative lg:w-80">
                            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                            <Input
                                className="h-9 pl-9"
                                placeholder="Cari nama layer"
                                type="search"
                                value={keyword}
                                onChange={(event) => setKeyword(event.target.value)}
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-auto">
                        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                <tr>
                                    <th className="px-4 py-3">Layer</th>
                                    <th className="px-4 py-3">Geometri</th>
                                    <th className="px-4 py-3">Objek</th>
                                    <th className="px-4 py-3">Published</th>
                                    <th className="px-4 py-3">Draft</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Update</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {isLoading && <LayerTableSkeleton />}
                                {!isLoading && layers.length === 0 && (
                                    <tr>
                                        <td className="px-4 py-10 text-center text-sm text-slate-500" colSpan={8}>
                                            Layer belum ditemukan.
                                        </td>
                                    </tr>
                                )}
                                {!isLoading && layers.map((layer) => (
                                    <tr className="hover:bg-slate-50" key={layer.id}>
                                        <td className="px-4 py-3">
                                            {editingLayerId === layer.id ? (
                                                <div className="flex min-w-64 items-center gap-2">
                                                    <Input
                                                        className="h-8"
                                                        value={editingName}
                                                        onChange={(event) => setEditingName(event.target.value)}
                                                    />
                                                    <Button
                                                        disabled={savingLayerId === layer.id || editingName.trim().length === 0}
                                                        size="sm"
                                                        type="button"
                                                        onClick={() => saveLayer(layer, { name: editingName.trim() })}
                                                    >
                                                        Simpan
                                                    </Button>
                                                </div>
                                            ) : (
                                                <p className="font-semibold text-slate-950">{layer.name}</p>
                                            )}
                                            <p className="text-xs text-slate-500">
                                                {layer.source ? `Import: ${layer.source}` : layer.slug}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3 text-slate-700">{geometryLabel(layer.geometry)}</td>
                                        <td className="px-4 py-3 font-semibold text-slate-800">{layer.count}</td>
                                        <td className="px-4 py-3 text-emerald-700">{layer.published}</td>
                                        <td className="px-4 py-3 text-slate-600">{layer.draft}</td>
                                        <td className="px-4 py-3">
                                            <span className={`rounded px-2 py-1 text-xs font-semibold ${layer.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                                                {layer.active ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-slate-600">{layer.updatedAt}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                <Button size="sm" type="button" variant="outline" onClick={() => onOpenLayer?.(layer.slug)}>
                                                    <Eye size={14} />
                                                    Data
                                                </Button>
                                                <Button size="sm" type="button" variant="outline" onClick={() => startEdit(layer)}>
                                                    <Edit3 size={14} />
                                                    Nama
                                                </Button>
                                                <Button
                                                    disabled={savingLayerId === layer.id}
                                                    size="sm"
                                                    type="button"
                                                    variant={layer.active ? 'outline' : 'default'}
                                                    onClick={() => saveLayer(layer, { is_active: !layer.active })}
                                                >
                                                    {layer.active ? 'Nonaktifkan' : 'Aktifkan'}
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </section>
    );
}

function LayerMetric({ icon: Icon, label, value }) {
    return (
        <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                <Icon className="text-rose-700" size={17} />
            </div>
            <p className="mt-2 text-2xl font-semibold text-slate-950">{value}</p>
        </div>
    );
}

function LayerTableSkeleton() {
    return (
        <>
            {Array.from({ length: 8 }).map((_, index) => (
                <tr key={index}>
                    <td className="px-4 py-3">
                        <div className="h-4 w-36 animate-pulse rounded bg-slate-200" />
                        <div className="mt-2 h-3 w-24 animate-pulse rounded bg-slate-100" />
                    </td>
                    {Array.from({ length: 7 }).map((__, cellIndex) => (
                        <td className="px-4 py-3" key={cellIndex}>
                            <div className="h-4 w-20 animate-pulse rounded bg-slate-100" />
                        </td>
                    ))}
                </tr>
            ))}
        </>
    );
}
