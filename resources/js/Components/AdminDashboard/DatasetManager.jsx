import { useEffect, useMemo, useState } from 'react';
import { FileText, Search } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';

export default function DatasetManager({ layerGroups, onOpenLayer, onOpenImport }) {
    const [imports, setImports] = useState([]);
    const [keyword, setKeyword] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const controller = new AbortController();

        async function loadImports() {
            setIsLoading(true);

            try {
                const response = await fetch('/api/imports', {
                    headers: {
                        Accept: 'application/json',
                    },
                    signal: controller.signal,
                });
                const payload = await response.json().catch(() => ({}));

                if (!response.ok) {
                    throw new Error(payload.message ?? 'Dataset belum bisa dimuat.');
                }

                setImports(payload.data ?? []);
            } finally {
                setIsLoading(false);
            }
        }

        loadImports().catch((error) => {
            if (error.name !== 'AbortError') {
                setImports([]);
            }
        });

        return () => controller.abort();
    }, []);

    const importedLayers = useMemo(() => layerGroups
        .flatMap((group) => group.layers)
        .filter((layer) => layer.source || layer.dataset), [layerGroups]);

    const datasets = useMemo(() => {
        const query = keyword.trim().toLowerCase();

        return imports
            .filter((item) => {
                if (!query) {
                    return true;
                }

                return `${item.file} ${item.type} ${item.status}`.toLowerCase().includes(query);
            })
            .map((item) => ({
                ...item,
                layer: importedLayers.find((layer) => layer.source === item.file),
            }));
    }, [imports, importedLayers, keyword]);

    return (
        <section className="space-y-4">
            <Card>
                <CardHeader className="border-b border-slate-100">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <CardTitle>Dataset</CardTitle>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Dataset adalah data hasil import yang kemudian menjadi layer dan objek spasial.
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <div className="relative lg:w-80">
                                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                                <Input
                                    className="h-9 pl-9"
                                    placeholder="Cari dataset"
                                    type="search"
                                    value={keyword}
                                    onChange={(event) => setKeyword(event.target.value)}
                                />
                            </div>
                            <Button type="button" onClick={onOpenImport}>
                                Import
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-auto">
                        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                <tr>
                                    <th className="px-4 py-3">Dataset</th>
                                    <th className="px-4 py-3">Tipe</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Objek</th>
                                    <th className="px-4 py-3">Layer</th>
                                    <th className="px-4 py-3">Update</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {isLoading && <DatasetSkeleton />}
                                {!isLoading && datasets.length === 0 && (
                                    <tr>
                                        <td className="px-4 py-10 text-center text-sm text-slate-500" colSpan={7}>
                                            Dataset belum tersedia.
                                        </td>
                                    </tr>
                                )}
                                {!isLoading && datasets.map((dataset) => (
                                    <tr className="hover:bg-slate-50" key={dataset.id}>
                                        <td className="px-4 py-3">
                                            <p className="font-semibold text-slate-950">{dataset.file}</p>
                                            <p className="text-xs text-slate-500">{dataset.code}</p>
                                        </td>
                                        <td className="px-4 py-3 text-slate-700">{dataset.type}</td>
                                        <td className="px-4 py-3">
                                            <span className="rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">{dataset.status_label}</span>
                                        </td>
                                        <td className="px-4 py-3 font-semibold text-slate-800">{dataset.rows}</td>
                                        <td className="px-4 py-3 text-slate-700">{dataset.layer?.name ?? '-'}</td>
                                        <td className="px-4 py-3 text-slate-600">{dataset.updated_at ? new Date(dataset.updated_at).toLocaleString('id-ID') : '-'}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                {dataset.layer && (
                                                    <Button size="sm" type="button" variant="outline" onClick={() => onOpenLayer(dataset.layer.slug)}>
                                                        <FileText size={14} />
                                                        Data
                                                    </Button>
                                                )}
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

function DatasetSkeleton() {
    return (
        <>
            {Array.from({ length: 6 }).map((_, index) => (
                <tr key={index}>
                    <td className="px-4 py-3">
                        <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
                        <div className="mt-2 h-3 w-16 animate-pulse rounded bg-slate-100" />
                    </td>
                    {Array.from({ length: 6 }).map((__, cellIndex) => (
                        <td className="px-4 py-3" key={cellIndex}>
                            <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
                        </td>
                    ))}
                </tr>
            ))}
        </>
    );
}
