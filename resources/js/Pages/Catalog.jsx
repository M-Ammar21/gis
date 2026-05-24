import { Head, Link } from '@inertiajs/react';
import { Database, FileText, FolderKanban, LogIn, MapPinned, Search, ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { portalProfile } from '../data/geoportal';

const defaultFilters = {
    category: 'all',
    geometry: 'all',
    status: 'all',
    keyword: '',
};

const datasetImages = {
    polygon: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1200&q=80',
    line: 'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80',
    point: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=80',
    default: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
};

export default function Catalog() {
    const [filters, setFilters] = useState(defaultFilters);
    const [imports, setImports] = useState([]);
    const [layerGroups, setLayerGroups] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const controller = new AbortController();

        async function loadCatalog() {
            setIsLoading(true);

            try {
                const [importsResponse, layersResponse] = await Promise.all([
                    fetch('/api/imports', {
                        headers: { Accept: 'application/json' },
                        signal: controller.signal,
                    }),
                    fetch('/api/map/config', {
                        headers: { Accept: 'application/json' },
                        signal: controller.signal,
                    }),
                ]);

                const [importsPayload, layersPayload] = await Promise.all([
                    importsResponse.json().catch(() => ({})),
                    layersResponse.json().catch(() => ({})),
                ]);

                if (!importsResponse.ok || !layersResponse.ok) {
                    throw new Error('Katalog belum bisa dimuat.');
                }

                setImports(importsPayload.data ?? []);
                setLayerGroups(layersPayload.categories ?? []);
            } finally {
                setIsLoading(false);
            }
        }

        loadCatalog().catch((error) => {
            if (error.name !== 'AbortError') {
                setImports([]);
                setLayerGroups([]);
            }
        });

        return () => controller.abort();
    }, []);

    const datasets = useMemo(() => buildCatalogDatasets(imports, layerGroups), [imports, layerGroups]);
    const categories = useMemo(() => buildFilterOptions(datasets, 'categoryId', 'category', 'Semua kategori'), [datasets]);
    const geometries = useMemo(() => buildFilterOptions(datasets, 'geometryId', 'geometry', 'Semua geometri'), [datasets]);
    const statuses = useMemo(() => buildFilterOptions(datasets, 'status', 'validationStatus', 'Semua status'), [datasets]);
    const results = useMemo(() => filterCatalogDatasets(datasets, filters), [datasets, filters]);
    const publicDatasets = datasets.filter((dataset) => dataset.accessLevel === 'Publik').length;
    const reviewDatasets = datasets.filter((dataset) => dataset.status !== 'imported').length;

    const updateFilter = (key, value) => {
        if (key === 'reset') {
            setFilters(defaultFilters);
            return;
        }

        setFilters((current) => ({
            ...current,
            [key]: value,
        }));
    };

    return (
        <>
            <Head title="Katalog Dataset" />
            <main className="min-h-screen bg-slate-100 text-slate-950">
                <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur">
                    <div className="mx-auto grid max-w-7xl gap-3 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center">
                        <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-700 text-white">
                                <Database size={17} />
                            </div>
                            <div className="min-w-0">
                                <h1 className="truncate text-sm font-semibold">Katalog Dataset Geoportal</h1>
                                <p className="truncate text-xs text-slate-500">{portalProfile.region}</p>
                            </div>
                        </div>
                        <nav
                            aria-label="Navigasi katalog"
                            className="grid w-full grid-cols-3 gap-1 lg:w-auto lg:min-w-[360px]"
                        >
                            <NavItem active href="/catalog" icon={FolderKanban} label="Dataset" />
                            <NavItem href="/" icon={MapPinned} label="Viewer" />
                            <NavItem href="#dokumen-administrasi" icon={FileText} label="Dokumen" native />
                        </nav>
                        <div className="flex justify-start lg:justify-end">
                            <Link
                                className="inline-flex h-10 min-w-[96px] items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm outline-none transition hover:border-rose-200 hover:text-rose-700 focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-2"
                                href="/login"
                            >
                                <LogIn size={15} />
                                <span>Login</span>
                            </Link>
                        </div>
                    </div>
                </header>

                <section className="relative overflow-hidden border-b border-slate-200 bg-slate-950">
                    <div className="absolute inset-0">
                        <img
                            alt=""
                            className="h-full w-full object-cover opacity-40"
                            src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1800&q=80"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-slate-950/20" />
                    </div>
                    <div className="relative mx-auto grid min-h-[340px] max-w-7xl gap-6 px-5 py-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
                        <div className="max-w-3xl">
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rose-300">Geoportal Kabupaten</p>
                            <h2 className="mt-3 text-4xl font-semibold tracking-tight text-white md:text-5xl">Katalog Dataset Spasial</h2>
                            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-200">
                                Temukan dataset resmi, author OPD, dan layer geospasial yang siap dibuka di viewer peta kabupaten.
                            </p>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <Metric label="Dataset" value={datasets.length} dark />
                            <Metric label="Publik" value={publicDatasets} dark />
                            <Metric label="Review" value={reviewDatasets} dark />
                        </div>
                    </div>
                </section>

                <section className="border-b border-slate-200 bg-white">
                    <div className="mx-auto grid max-w-7xl gap-3 px-5 py-4 lg:grid-cols-[minmax(280px,1fr)_220px_220px_auto] lg:items-end">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Pencarian</Label>
                            <div className="relative">
                                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                                <Input
                                    className="h-10 bg-white pl-9"
                                    placeholder="Cari dataset, OPD, atau tema"
                                    type="search"
                                    value={filters.keyword}
                                    onChange={(event) => updateFilter('keyword', event.target.value)}
                                />
                            </div>
                        </div>
                        <CatalogSelect
                            label="Kategori"
                            options={categories}
                            value={filters.category}
                            onChange={(value) => updateFilter('category', value)}
                        />
                        <CatalogSelect
                            label="Geometri"
                            options={geometries}
                            value={filters.geometry}
                            onChange={(value) => updateFilter('geometry', value)}
                        />
                        <CatalogSelect
                            label="Status"
                            options={statuses}
                            value={filters.status}
                            onChange={(value) => updateFilter('status', value)}
                        />
                        <Button className="h-10" type="button" variant="outline" onClick={() => updateFilter('reset')}>
                            Reset filter
                        </Button>
                    </div>
                </section>

                <section className="mx-auto max-w-7xl space-y-4 px-5 py-5">
                    <div
                        className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                        id="dokumen-administrasi"
                    >
                        <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-wide text-rose-700">Dokumen</p>
                            <h2 className="truncate text-base font-semibold">Peta Administrasi Kabupaten</h2>
                        </div>
                        <Button asChild size="sm" variant="outline">
                            <Link href="/catalog">
                                <FileText size={14} />
                                Peta Administrasi
                            </Link>
                        </Button>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-rose-700">Katalog data</p>
                            <h2 className="text-xl font-semibold">Dataset Geospasial Resmi</h2>
                        </div>
                        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                            {results.length} ditemukan
                        </span>
                    </div>

                    {isLoading && (
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {Array.from({ length: 3 }).map((_, index) => (
                                <DatasetCardSkeleton key={index} />
                            ))}
                        </div>
                    )}
                    {!isLoading && results.length === 0 && (
                        <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-10 text-center">
                            <p className="text-sm font-semibold text-slate-700">Dataset belum ditemukan</p>
                            <p className="mt-1 text-xs text-slate-500">Ubah filter atau import dataset baru dari halaman admin.</p>
                        </div>
                    )}
                    {!isLoading && results.length > 0 && (
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {results.map((dataset) => (
                            <DatasetCard dataset={dataset} key={dataset.id} />
                        ))}
                    </div>
                    )}
                </section>
            </main>
        </>
    );
}

function DatasetCard({ dataset }) {
    const image = datasetImages[dataset.geometryId] ?? datasetImages.default;

    return (
        <Card className="group overflow-hidden bg-white p-0 transition hover:-translate-y-0.5 hover:shadow-lg">
            <div className="relative aspect-[16/11] overflow-hidden bg-slate-200">
                <img alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" src={image} />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent" />
                <div className="absolute left-3 top-3 flex items-center gap-2">
                    <DatasetStatus status={dataset.validationStatus} />
                    <span className="rounded-full bg-white/90 px-2 py-1 text-xs font-semibold text-slate-700">{dataset.geometry}</span>
                </div>
                <div className="absolute bottom-3 left-3 right-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-white/75">{dataset.category}</p>
                    <h3 className="mt-1 line-clamp-2 text-base font-semibold leading-5 text-white">{dataset.name}</h3>
                </div>
            </div>
            <CardContent className="space-y-2 p-3">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="min-w-0 truncate font-semibold text-slate-700">{dataset.organization}</span>
                    <span className="shrink-0">{dataset.year} / {dataset.featureCount} fitur</span>
                </div>
                <p className="line-clamp-2 min-h-10 text-xs leading-5 text-slate-500">{dataset.description}</p>
                <div className="flex flex-wrap gap-1.5">
                    {dataset.fileParts.slice(0, 5).map((part) => (
                        <span className="rounded bg-slate-100 px-2 py-1 text-[11px] font-semibold uppercase text-slate-500" key={part}>
                            .{part}
                        </span>
                    ))}
                </div>
                <div className="grid grid-cols-3 gap-2">
                    <Button asChild size="sm">
                        <Link href={dataset.layerIds.length > 0 ? `/?layer=${dataset.layerIds[0]}` : '/'}>
                            <MapPinned size={14} />
                            Viewer
                        </Link>
                    </Button>
                    <Button className="col-span-1" size="sm" title={dataset.detail} type="button" variant="outline">
                        <FileText size={14} />
                        Detail
                    </Button>
                    <Button disabled={!dataset.downloadable} size="sm" title="Export belum tersedia untuk dataset import lokal." variant="outline">
                        Export
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

function DatasetCardSkeleton() {
    return (
        <Card className="overflow-hidden bg-white p-0">
            <div className="aspect-[16/11] animate-pulse bg-slate-200" />
            <CardContent className="space-y-3 p-3">
                <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
                <div className="h-3 w-2/3 animate-pulse rounded bg-slate-100" />
                <div className="grid grid-cols-3 gap-2">
                    {Array.from({ length: 3 }).map((_, index) => (
                        <div className="h-8 animate-pulse rounded bg-slate-100" key={index} />
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}

function NavItem({ active = false, href, icon: Icon, label, native = false }) {
    const className = `inline-flex h-10 min-w-0 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-2 ${
        active
            ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-100'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
    }`;

    const content = (
        <>
            <Icon size={15} />
            <span className="truncate">{label}</span>
        </>
    );

    if (native) {
        return (
            <a className={className} href={href}>
                {content}
            </a>
        );
    }

    return (
        <Link className={className} href={href}>
            {content}
        </Link>
    );
}

function CatalogSelect({ label, options, value, onChange }) {
    return (
        <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</Label>
            <Select value={value} onValueChange={onChange}>
                <SelectTrigger className="h-9 w-full bg-background">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {options.map((option) => (
                        <SelectItem key={option.id} value={option.id}>
                            {option.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}

function Metric({ dark = false, label, value }) {
    return (
        <div className={`rounded-lg px-3 py-3 ${dark ? 'border border-white/15 bg-white/10 backdrop-blur' : 'border border-slate-200 bg-white'}`}>
            <p className={`text-xs font-semibold uppercase tracking-wide ${dark ? 'text-white/65' : 'text-slate-400'}`}>{label}</p>
            <p className={`mt-1 text-2xl font-bold ${dark ? 'text-white' : 'text-slate-950'}`}>{value}</p>
        </div>
    );
}

function DatasetStatus({ status }) {
    const isValid = status === 'Imported' || status === 'Validated' || status === 'Valid';

    return (
        <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${
                isValid ? 'bg-teal-50 text-teal-700' : 'bg-amber-50 text-amber-700'
            }`}
        >
            <ShieldCheck size={12} />
            {status}
        </span>
    );
}

function buildCatalogDatasets(imports, layerGroups) {
    const layers = layerGroups.flatMap((group) => group.layers.map((layer) => ({
        ...layer,
        category: group.category ?? group.name,
        categoryId: group.theme || group.slug || String(group.id),
    })));

    return imports.map((item) => {
        const layer = layers.find((candidate) => candidate.source === item.file)
            ?? layers.find((candidate) => (item.summary?.import?.layers ?? []).includes(candidate.name));
        const fileParts = (item.summary?.files ?? [])
            .map((file) => file.extension)
            .filter(Boolean);
        const geometry = geometryLabel(layer?.geometry ?? layer?.geometry_type ?? item.summary?.preview?.geometry_types);
        const featureCount = layer?.count ?? item.imported ?? item.rows ?? 0;
        const filename = item.file ?? layer?.source ?? 'Dataset import';

        return {
            id: `import-${item.id}`,
            name: layer?.dataset ?? layer?.name ?? filename.replace(/\.[^.]+$/, '').replaceAll('_', ' '),
            categoryId: layer?.categoryId ?? 'dataset',
            category: layer?.category ?? 'Dataset Import',
            organizationId: 'import',
            organization: sourceLabel(filename, item.type),
            year: item.updated_at ? new Date(item.updated_at).getFullYear() : '-',
            geometry,
            geometryId: geometry.toLowerCase(),
            accessLevel: item.status === 'imported' ? 'Publik' : 'Internal',
            validationStatus: item.status_label ?? statusLabel(item.status),
            status: item.status,
            publicationStatus: statusLabel(item.status),
            updatedAt: formatDate(item.updated_at),
            featureCount,
            layerIds: layer ? [layer.slug] : [],
            downloadable: false,
            description: `${featureCount} fitur ${geometry.toLowerCase()} dari ${filename}.`,
            coordinateSystem: fileParts.includes('prj') ? 'Mengikuti file .prj' : 'Belum ada file .prj',
            scale: '-',
            license: 'Dataset hasil import',
            fields: fileParts,
            fileParts,
            detail: [
                `File: ${filename}`,
                `Format: ${item.type}`,
                `Koordinat: ${fileParts.includes('prj') ? 'ada .prj' : 'tanpa .prj'}`,
                `Atribut: ${fileParts.includes('dbf') ? 'ada .dbf' : 'belum ada .dbf'}`,
            ].join('\n'),
        };
    });
}

function buildFilterOptions(items, idKey, nameKey, allLabel) {
    const options = items.reduce((current, item) => {
        const id = item[idKey];

        if (id && !current.some((option) => option.id === id)) {
            current.push({ id, name: item[nameKey] });
        }

        return current;
    }, [{ id: 'all', name: allLabel }]);

    return options;
}

function filterCatalogDatasets(items, filters) {
    const keyword = filters.keyword.trim().toLowerCase();

    return items.filter((dataset) => {
        const matchesKeyword = !keyword || [
            dataset.name,
            dataset.category,
            dataset.organization,
            dataset.geometry,
            dataset.publicationStatus,
        ].join(' ').toLowerCase().includes(keyword);

        const matchesCategory = filters.category === 'all' || dataset.categoryId === filters.category;
        const matchesGeometry = filters.geometry === 'all' || dataset.geometryId === filters.geometry;
        const matchesStatus = filters.status === 'all' || dataset.status === filters.status;

        return matchesKeyword && matchesCategory && matchesGeometry && matchesStatus;
    });
}

function geometryLabel(value) {
    const raw = Array.isArray(value) ? value.join(', ') : String(value ?? 'Dataset');
    const normalized = raw.toLowerCase();

    if (normalized.includes('polygon')) {
        return 'Polygon';
    }

    if (normalized.includes('line')) {
        return 'Line';
    }

    if (normalized.includes('point')) {
        return 'Point';
    }

    return raw;
}

function sourceLabel(filename, type) {
    const parts = filename.split('.');
    const extension = parts.length > 1 ? parts.pop().toUpperCase() : type;

    return `${type || extension} Import`;
}

function statusLabel(status) {
    return String(status ?? '-')
        .replaceAll('_', ' ')
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value) {
    if (!value) {
        return '-';
    }

    return new Date(value).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}
