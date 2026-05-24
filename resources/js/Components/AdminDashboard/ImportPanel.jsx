import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, FileArchive, FileCode2, FileSpreadsheet, Map } from 'lucide-react';
import L from 'leaflet';
import { GeoJSON as LeafletGeoJSON, MapContainer, TileLayer, useMap } from 'react-leaflet';
import shp from 'shpjs';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import ImportHistory from './ImportHistory';
import ImportUploader from './ImportUploader';

const supportedExtensions = ['zip', 'rar', 'shp', 'shx', 'dbf', 'prj', 'cpg', 'sbn', 'sbx', 'geojson', 'json', 'csv', 'qml', 'sld', 'lyr', 'lyrx'];
const requiredShapefileParts = ['shp', 'dbf'];
const recommendedShapefileParts = ['shx', 'prj'];
const styleExtensions = ['qml', 'sld', 'lyr', 'lyrx'];

const importFormats = [
    {
        id: 'shp',
        name: 'Shapefile',
        icon: FileArchive,
        description: 'Unggah .zip/.rar atau pilih .shp, .dbf, .shx, .prj, .cpg, plus style .qml/.sld/.lyr/.lyrx bila ada.',
    },
    {
        id: 'geojson',
        name: 'GeoJSON',
        icon: Map,
        description: 'Untuk fitur point, line, polygon, atau multipolygon berbasis WGS84.',
    },
    {
        id: 'csv',
        name: 'CSV koordinat',
        icon: FileSpreadsheet,
        description: 'Untuk titik dengan kolom latitude/longitude atau koordinat setara.',
    },
    {
        id: 'style',
        name: 'Style layer',
        icon: FileCode2,
        description: 'Opsional untuk symbology: .sld, .qml, .lyr, atau .lyrx dipilih bersama dataset.',
    },
];

const previewBasemaps = {
    standard: {
        label: 'Peta',
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    },
    satellite: {
        label: 'Citra Satelit',
        attribution: 'Tiles &copy; Esri',
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    },
};

export default function ImportPanel() {
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [isDragging, setIsDragging] = useState(false);
    const [importResult, setImportResult] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isQueueing, setIsQueueing] = useState(false);
    const [isQueued, setIsQueued] = useState(false);
    const [queueError, setQueueError] = useState('');
    const [importHistory, setImportHistory] = useState([]);
    const [isLoadingImports, setIsLoadingImports] = useState(true);
    const [selectedImport, setSelectedImport] = useState(null);
    const [isLoadingImportDetail, setIsLoadingImportDetail] = useState(false);
    const [reviewingImportId, setReviewingImportId] = useState(null);

    const loadImports = useCallback(async () => {
        try {
            const response = await fetch('/api/imports', {
                headers: {
                    Accept: 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error('Riwayat import belum bisa dimuat.');
            }

            const payload = await response.json();
            setImportHistory(payload.data ?? []);
        } finally {
            setIsLoadingImports(false);
        }
    }, []);

    const loadImportDetail = useCallback(async (item) => {
        setSelectedFiles([]);
        setImportResult(null);
        setIsQueued(false);
        setSelectedImport(item);
        setIsLoadingImportDetail(true);
        setQueueError('');

        try {
            const response = await fetch(`/api/imports/${item.id}`, {
                headers: {
                    Accept: 'application/json',
                },
            });
            const payload = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(payload.message ?? 'Detail import belum bisa dimuat.');
            }

            setSelectedImport(payload.data);
        } catch (error) {
            setQueueError(error.message || 'Detail import belum bisa dimuat.');
        } finally {
            setIsLoadingImportDetail(false);
        }
    }, []);

    useEffect(() => {
        loadImports().catch(() => {});
    }, [loadImports]);

    useEffect(() => {
        const hasActiveImport = importHistory.some((item) => ['queued', 'validating'].includes(item.status));

        if (!hasActiveImport) {
            return undefined;
        }

        const timer = window.setInterval(() => {
            loadImports().catch(() => {});
        }, 3500);

        return () => window.clearInterval(timer);
    }, [importHistory, loadImports]);

    const selectedFormat = useMemo(() => {
        if (selectedFiles.length === 0) {
            return null;
        }

        const extensions = selectedFiles.map((file) => extensionFromName(file.name));
        const unsupported = selectedFiles.filter((file) => !supportedExtensions.includes(extensionFromName(file.name)));
        const archive = extensions.find((extension) => extension === 'zip' || extension === 'rar');

        if (unsupported.length > 0) {
            return {
                label: 'Format belum didukung',
                valid: false,
                note: `File tidak didukung: ${unsupported.map((file) => file.name).join(', ')}.`,
            };
        }

        if (archive) {
            return {
                label: archive === 'rar' ? 'Shapefile RAR' : 'Shapefile ZIP',
                valid: true,
                note:
                    archive === 'zip'
                        ? 'ZIP bisa langsung dipreview dan dikonversi menjadi GeoJSON di browser.'
                        : 'RAR diterima untuk upload, tetapi preview isi RAR perlu proses extract di backend.',
            };
        }

        if (extensions.includes('geojson') || extensions.includes('json')) {
            return {
                label: 'GeoJSON',
                valid: true,
                note: 'GeoJSON akan dipreview dan dicek tipe geometri sebelum masuk queue.',
            };
        }

        if (extensions.includes('csv')) {
            return {
                label: 'CSV koordinat',
                valid: true,
                note: 'CSV perlu kolom koordinat yang bisa dipetakan sebagai point.',
            };
        }

        if (extensions.includes('shp')) {
            const missingRequired = requiredShapefileParts.filter((extension) => !extensions.includes(extension));
            const missingRecommended = recommendedShapefileParts.filter((extension) => !extensions.includes(extension));
            const styleFiles = extensions.filter((extension) => styleExtensions.includes(extension));

            if (missingRequired.length > 0) {
                return {
                    label: 'Shapefile belum lengkap',
                    valid: false,
                    note: `Tambahkan file .${missingRequired.join(', .')} dari dataset yang sama.`,
                };
            }

            return {
                label: 'Shapefile multi-file',
                valid: true,
                note:
                    missingRecommended.length > 0
                        ? `File utama bisa dipreview. Disarankan tambahkan .${missingRecommended.join(', .')} untuk indeks/proyeksi yang lebih aman.`
                        : `File Shapefile bisa langsung dipreview menjadi GeoJSON${styleFiles.length > 0 ? ` dengan style .${styleFiles.join(', .')}.` : '.'}`,
            };
        }

        return {
            label: 'Format belum didukung',
            valid: false,
            note: 'Gunakan .zip/.rar, file Shapefile mentah, .geojson/.json, atau .csv.',
        };
    }, [selectedFiles]);

    useEffect(() => {
        let cancelled = false;

        if (selectedFiles.length === 0) {
            setImportResult(null);
            setIsUploading(false);
            return undefined;
        }

        if (!selectedFormat) {
            return undefined;
        }

        if (!selectedFormat.valid) {
            setIsUploading(false);
            setImportResult({
                status: 'error',
                title: 'File belum bisa dipreview',
                description: selectedFormat.note,
                details: [],
                previewProperties: [],
                previewGeojson: null,
            });
            return undefined;
        }

        setIsUploading(true);

        buildImportResult(selectedFiles, selectedFormat)
            .then((result) => {
                if (!cancelled) {
                    setImportResult(result);
                }
            })
            .catch((error) => {
                if (!cancelled) {
                    setImportResult({
                        status: 'error',
                        title: 'Preview gagal dibuat',
                        description: error.message || 'File belum bisa dibaca di browser.',
                        details: [],
                        previewProperties: [],
                        previewGeojson: null,
                    });
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setIsUploading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [selectedFiles, selectedFormat]);

    const chooseFiles = (files) => {
        setSelectedFiles(Array.from(files ?? []));
        setSelectedImport(null);
        setImportResult(null);
        setIsQueued(false);
        setQueueError('');
        setIsDragging(false);
    };

    const clearFiles = () => {
        setSelectedFiles([]);
        setImportResult(null);
        setSelectedImport(null);
        setIsQueued(false);
        setQueueError('');
        setIsDragging(false);
    };

    const handleDragOver = (event) => {
        event.preventDefault();
        event.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (event) => {
        event.preventDefault();
        event.stopPropagation();

        if (event.currentTarget.contains(event.relatedTarget)) {
            return;
        }

        setIsDragging(false);
    };

    const handleDrop = (event) => {
        event.preventDefault();
        event.stopPropagation();
        chooseFiles(event.dataTransfer.files);
    };

    const handleUpload = async () => {
        if (selectedFiles.length === 0 || !selectedFormat?.valid) {
            return;
        }

        setIsUploading(true);
        setIsQueued(false);
        setQueueError('');

        try {
            setImportResult(await buildImportResult(selectedFiles, selectedFormat));
        } catch (error) {
            setImportResult({
                status: 'error',
                title: 'Preview gagal dibuat',
                description: error.message || 'File belum bisa dibaca di browser.',
                details: [],
                previewProperties: [],
                previewGeojson: null,
            });
        } finally {
            setIsUploading(false);
        }
    };

    const handleQueue = async () => {
        if (selectedFiles.length === 0 || !importResult || importResult.status === 'error') {
            return;
        }

        const formData = new FormData();

        selectedFiles.forEach((file) => {
            formData.append('files[]', file);
        });

        const featureCount = findDetailValue(importResult, ['Jumlah fitur', 'Jumlah baris']);
        const geometryTypes = findDetailValue(importResult, ['Geometri']);

        if (featureCount !== null) {
            formData.append('preview_feature_count', String(featureCount));
        }

        if (geometryTypes) {
            formData.append('preview_geometry_types', geometryTypes);
        }

        if (importResult.previewGeojson) {
            formData.append('preview_geojson', JSON.stringify(importResult.previewGeojson));
        }

        setIsQueueing(true);
        setQueueError('');

        try {
            const response = await fetch('/api/imports', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                },
                body: formData,
            });
            const payload = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(payload.message ?? 'Import belum bisa masuk queue.');
            }

            setIsQueued(true);
            setImportHistory((current) => [payload.data, ...current.filter((item) => item.id !== payload.data.id)]);
            window.setTimeout(() => {
                loadImports().catch(() => {});
            }, 1200);
        } catch (error) {
            setQueueError(error.message || 'Import belum bisa masuk queue.');
        } finally {
            setIsQueueing(false);
        }
    };

    const handleReview = async (item, action, options = {}) => {
        setReviewingImportId(item.id);
        setQueueError('');

        try {
            const response = await fetch(`/api/imports/${item.id}/${action}`, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    ...(options.previewGeojson ? { 'Content-Type': 'application/json' } : {}),
                },
                body: options.previewGeojson ? JSON.stringify({ preview_geojson: JSON.stringify(options.previewGeojson) }) : undefined,
            });
            const payload = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(payload.message ?? 'Review import belum bisa diproses.');
            }

            setImportHistory((current) => current.map((historyItem) => (historyItem.id === item.id ? payload.data : historyItem)));
            setSelectedImport(payload.data);
        } catch (error) {
            setQueueError(error.message || 'Review import belum bisa diproses.');
        } finally {
            setReviewingImportId(null);
        }
    };

    return (
        <section className="space-y-4">
            <ImportUploader
                formats={importFormats}
                isDragging={isDragging}
                isUploading={isUploading}
                selectedFiles={selectedFiles}
                selectedFormat={selectedFormat}
                onClearFiles={clearFiles}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onFileSelect={chooseFiles}
                onPreview={handleUpload}
            />

            <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
                <div>
                    <Card>
                        <CardHeader>
                            <CardTitle>{selectedImport ? 'Detail dan review import' : 'Detail file'}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {selectedImport ? (
                                isLoadingImportDetail ? (
                                    <ImportDetailSkeleton />
                                ) : (
                                    <ImportReviewPreview
                                        importItem={selectedImport}
                                        isReviewing={reviewingImportId === selectedImport.id}
                                        onClose={() => setSelectedImport(null)}
                                        onReview={handleReview}
                                    />
                                )
                            ) : (
                                <>
                                    <FileDetailPanel selectedFiles={selectedFiles} selectedFormat={selectedFormat} compact />
                                    {importResult && (
                                        <>
                                            {importResult.previewGeojson && <ImportMapPreview geojson={importResult.previewGeojson} />}
                                            <ImportFlow
                                                isQueueing={isQueueing}
                                                isQueued={isQueued}
                                                queueError={queueError}
                                                result={importResult}
                                                selectedFiles={selectedFiles}
                                                onQueue={handleQueue}
                                            />
                                        </>
                                    )}
                                    <ImportResultPanel importResult={importResult} compact />
                                </>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <aside>
                    <ImportHistory
                        imports={importHistory}
                        isLoading={isLoadingImports}
                        isReviewingId={reviewingImportId}
                        selectedImportId={selectedImport?.id}
                        statusLabel={statusLabel}
                        statusTone={statusTone}
                        onReview={handleReview}
                        onSelect={loadImportDetail}
                    />
                </aside>
            </div>
        </section>
    );
}

function extensionFromName(fileName) {
    return fileName.toLowerCase().split('.').pop() ?? '';
}

function formatFileSize(size) {
    if (size < 1024) {
        return `${size} B`;
    }

    if (size < 1024 * 1024) {
        return `${(size / 1024).toFixed(1)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function findDetailValue(importResult, labels) {
    const detail = importResult.details.find((item) => labels.includes(item.label));

    if (!detail) {
        return null;
    }

    const numericValue = Number.parseInt(String(detail.value).replace(/[^\d]/g, ''), 10);

    return Number.isNaN(numericValue) ? detail.value : numericValue;
}

function statusLabel(status, fallback) {
    const labels = {
        queued: 'Queue',
        validating: 'Validasi',
        validated: 'Valid',
        imported: 'Selesai',
        needs_review: 'Review',
        rejected: 'Ditolak',
        failed: 'Gagal',
    };

    return labels[status] ?? fallback ?? status;
}

function statusTone(status) {
    const tones = {
        queued: 'bg-slate-100 text-slate-700',
        validating: 'bg-rose-50 text-rose-700',
        validated: 'bg-emerald-50 text-emerald-700',
        imported: 'bg-emerald-50 text-emerald-700',
        needs_review: 'bg-amber-50 text-amber-700',
        rejected: 'bg-slate-100 text-slate-700',
        failed: 'bg-red-50 text-red-700',
    };

    return tones[status] ?? 'bg-muted text-muted-foreground';
}

function ImportDetailSkeleton() {
    return (
        <div className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />
                    <div className="mt-2 h-5 w-56 animate-pulse rounded bg-slate-200" />
                    <div className="mt-2 h-3 w-40 animate-pulse rounded bg-slate-100" />
                </div>
                <div className="h-8 w-20 animate-pulse rounded bg-slate-100" />
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
                {[0, 1, 2].map((item) => (
                    <div className="h-16 animate-pulse rounded-lg bg-slate-100" key={item} />
                ))}
            </div>
            <div className="mt-4 h-80 animate-pulse rounded-lg bg-slate-100" />
        </div>
    );
}

function FileDetailPanel({ compact = false, selectedFiles, selectedFormat }) {
    if (selectedFiles.length === 0) {
        if (compact) {
            return (
                <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm font-semibold text-slate-700">Detail file</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">Belum ada file yang dipilih. Detail file akan tampil di sini setelah upload/drop.</p>
                </div>
            );
        }

        return (
            <Card>
                <CardHeader>
                    <CardTitle>Detail file</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4">
                        <p className="text-sm font-semibold text-slate-700">Belum ada file</p>
                        <p className="mt-1 text-xs leading-5 text-slate-500">Detail file akan tampil di sini setelah upload/drop.</p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    const content = (
        <div className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex items-start gap-2">
                {selectedFormat?.valid ? (
                    <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-700" size={17} />
                ) : (
                    <AlertCircle className="mt-0.5 shrink-0 text-amber-700" size={17} />
                )}
                <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">Detail file</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                        {selectedFiles.length} file / {selectedFormat?.label ?? 'Format belum dipilih'}
                    </p>
                    {selectedFormat?.note && <p className="mt-2 text-xs leading-5 text-slate-600">{selectedFormat.note}</p>}
                </div>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {selectedFiles.map((file) => (
                    <div className="rounded-lg bg-slate-50 px-3 py-2" key={`${file.name}-${file.size}`}>
                        <p className="truncate text-xs font-semibold text-slate-800">{file.name}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                            .{extensionFromName(file.name)} / {formatFileSize(file.size)}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );

    if (compact) {
        return content;
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Detail file</CardTitle>
            </CardHeader>
            <CardContent>
                {content}
            </CardContent>
        </Card>
    );
}

function ImportResultPanel({ compact = false, importResult }) {
    if (!importResult) {
        if (compact) {
            return (
                <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm font-semibold text-slate-700">Hasil preview</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">Pilih file untuk melihat hasil baca dan konversi.</p>
                </div>
            );
        }

        return (
            <Card>
                <CardHeader>
                    <CardTitle>Hasil preview</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4">
                        <p className="text-sm font-semibold text-slate-700">Belum ada hasil</p>
                        <p className="mt-1 text-xs leading-5 text-slate-500">Pilih file untuk melihat hasil baca dan konversi.</p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (compact) {
        return (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-start gap-3">
                    {importResult.status === 'success' ? (
                        <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-700" size={18} />
                    ) : (
                        <AlertCircle className="mt-0.5 shrink-0 text-amber-700" size={18} />
                    )}
                    <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Hasil preview</p>
                        <h3 className="mt-1 truncate text-sm font-semibold text-slate-950">{importResult.title}</h3>
                    </div>
                </div>

                {importResult.details.length > 0 && (
                    <dl className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                        {importResult.details.map((detail) => (
                            <div className="min-w-0 rounded-lg bg-white px-3 py-2" key={detail.label}>
                                <dt className="truncate text-xs font-semibold uppercase tracking-wide text-slate-400">{detail.label}</dt>
                                <dd className="mt-1 truncate text-sm font-semibold text-slate-800">{detail.value}</dd>
                            </div>
                        ))}
                    </dl>
                )}

                {importResult.previewProperties.length > 0 && (
                    <div className="mt-3 rounded-lg bg-white p-3">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Contoh atribut</p>
                        <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            {importResult.previewProperties.slice(0, 3).map((property) => (
                                <div className="min-w-0" key={property.label}>
                                    <p className="truncate text-xs text-slate-500">{property.label}</p>
                                    <p className="truncate text-sm font-semibold text-slate-800">{property.value}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    }

    const content = (
                <div
                    className={`rounded-lg border p-4 ${
                        importResult.status === 'success' ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50'
                    }`}
                >
                    <div className="flex items-start gap-3">
                        {importResult.status === 'success' ? (
                            <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-700" size={18} />
                        ) : (
                            <AlertCircle className="mt-0.5 shrink-0 text-amber-700" size={18} />
                        )}
                        <div>
                            <h3 className="text-sm font-semibold text-slate-950">{importResult.title}</h3>
                        </div>
                    </div>
                    {importResult.details.length > 0 && (
                        <dl className="mt-4 grid gap-2 sm:grid-cols-2">
                            {importResult.details.map((detail) => (
                                <div className="rounded-lg bg-white/80 px-3 py-2" key={detail.label}>
                                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{detail.label}</dt>
                                    <dd className="mt-1 text-sm font-semibold text-slate-800">{detail.value}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                    {importResult.previewProperties.length > 0 && (
                        <div className="mt-4 rounded-lg bg-white/80 p-3">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Contoh atribut fitur pertama</p>
                            <div className="mt-2 space-y-2">
                                {importResult.previewProperties.map((property) => (
                                    <div className="min-w-0" key={property.label}>
                                        <p className="truncate text-xs text-slate-500">{property.label}</p>
                                        <p className="truncate text-sm font-semibold text-slate-800">{property.value}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
    );

    return (
        <Card>
            <CardHeader>
                <CardTitle>Hasil preview</CardTitle>
            </CardHeader>
            <CardContent>
                {content}
            </CardContent>
        </Card>
    );
}

function ImportReviewPreview({ importItem, isReviewing, onClose, onReview }) {
    const storedPreviewGeojson = importItem.summary?.preview?.geojson;
    const [derivedGeojson, setDerivedGeojson] = useState(null);
    const [derivedPreviewStatus, setDerivedPreviewStatus] = useState('');
    const previewGeojson = storedPreviewGeojson ?? derivedGeojson;
    const validation = importItem.summary?.validation ?? {};
    const files = importItem.summary?.files ?? [];
    const firstFeature = previewGeojson?.features?.[0];
    const previewProperties = Object.entries(firstFeature?.properties ?? {})
        .slice(0, 8)
        .map(([label, value]) => ({
            label,
            value: value === null || value === undefined || value === '' ? '-' : String(value),
        }));
    const canApprove = importItem.status === 'validated';
    const canReject = ['validated', 'needs_review'].includes(importItem.status);

    useEffect(() => {
        let cancelled = false;

        setDerivedGeojson(null);
        setDerivedPreviewStatus('');

        if (storedPreviewGeojson) {
            return undefined;
        }

        buildStoredImportPreview(files)
            .then((geojson) => {
                if (!cancelled && geojson) {
                    setDerivedGeojson(geojson);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setDerivedPreviewStatus('Preview peta belum bisa dibuat dari file tersimpan.');
                }
            });

        return () => {
            cancelled = true;
        };
    }, [files, storedPreviewGeojson]);

    return (
        <div className="rounded-lg border border-rose-200 bg-rose-50/30 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-rose-700">Review import</p>
                    <h3 className="mt-1 truncate text-base font-semibold text-slate-950">{importItem.file}</h3>
                    <p className="mt-1 text-sm text-slate-500">
                        {importItem.code} / {importItem.type} / {importItem.rows} fitur
                    </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                    <span className={`rounded px-2 py-1 text-xs font-semibold ${statusTone(importItem.status)}`}>
                        {statusLabel(importItem.status, importItem.status_label)}
                    </span>
                    <Button size="sm" type="button" variant="outline" onClick={onClose}>
                        Tutup
                    </Button>
                </div>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
                <ReviewMetric label="Status validasi" value={validation.status ?? '-'} />
                <ReviewMetric label="Jumlah fitur" value={validation.feature_count ?? validation.row_count ?? importItem.rows ?? 0} />
                <ReviewMetric
                    label="Geometri"
                    value={Array.isArray(validation.geometry_types) ? validation.geometry_types.join(', ') : importItem.summary?.preview?.geometry_types ?? '-'}
                />
            </div>

            <ImportValidationProgress status={importItem.status} />

            {previewGeojson && (
                <div className="mt-4">
                    <ImportMapPreview geojson={previewGeojson} />
                </div>
            )}
            {!previewGeojson && derivedPreviewStatus && (
                <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm leading-6 text-amber-800">
                    {derivedPreviewStatus}
                </div>
            )}

            {previewProperties.length > 0 && (
                <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Contoh atribut fitur pertama</p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                        {previewProperties.map((property) => (
                            <div className="min-w-0 rounded-lg bg-white px-3 py-2" key={property.label}>
                                <p className="truncate text-xs text-slate-500">{property.label}</p>
                                <p className="truncate text-sm font-semibold text-slate-800">{property.value}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">File upload</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {files.map((file) => (
                        <div className="rounded-lg bg-slate-50 px-3 py-2" key={file.path ?? file.original_name}>
                            <p className="truncate text-xs font-semibold text-slate-800">{file.original_name}</p>
                            <p className="mt-0.5 text-xs text-slate-500">
                                .{file.extension} / {formatFileSize(file.size ?? 0)}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            {validation.errors?.length > 0 && (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm leading-6 text-red-700">
                    {validation.errors[0]}
                </div>
            )}
            {validation.warnings?.length > 0 && (
                <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm leading-6 text-amber-800">
                    {validation.warnings[0]}
                </div>
            )}

            {(canApprove || canReject) && (
                <div className="mt-4 flex flex-wrap justify-end gap-2">
                    {canReject && (
                        <Button disabled={isReviewing} type="button" variant="outline" onClick={() => onReview(importItem, 'reject')}>
                            Tolak
                        </Button>
                    )}
                    {canApprove && (
                        <Button
                            disabled={isReviewing}
                            type="button"
                            onClick={() => onReview(importItem, 'approve', { previewGeojson })}
                        >
                            {isReviewing ? 'Memproses...' : 'Setujui & simpan'}
                        </Button>
                    )}
                </div>
            )}

            {importItem.status === 'imported' && importItem.imported > 0 && (
                <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">
                    {importItem.imported} fitur sudah tersimpan ke peta.
                </div>
            )}
        </div>
    );
}

function ImportValidationProgress({ status }) {
    const steps = [
        {
            id: 'queued',
            label: 'Queue',
            done: ['queued', 'validating', 'validated', 'needs_review', 'imported', 'rejected', 'failed'].includes(status),
            current: status === 'queued',
        },
        {
            id: 'validating',
            label: 'Validasi sistem',
            done: ['validated', 'needs_review', 'imported', 'rejected'].includes(status),
            current: status === 'validating',
        },
        {
            id: 'validated',
            label: 'Siap review',
            done: ['validated', 'imported', 'rejected'].includes(status),
            current: status === 'validated' || status === 'needs_review',
        },
        {
            id: 'review',
            label: 'Keputusan admin',
            done: ['imported', 'rejected'].includes(status),
            current: status === 'validated' || status === 'needs_review',
        },
        {
            id: 'finish',
            label: status === 'rejected' ? 'Ditolak' : status === 'failed' ? 'Gagal' : 'Selesai',
            done: ['imported', 'rejected'].includes(status),
            current: status === 'failed',
        },
    ];

    return (
        <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Progress validasi</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-5">
                {steps.map((step) => (
                    <div
                        className={`rounded-lg border px-3 py-2 ${
                            step.done
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                : step.current
                                  ? status === 'failed'
                                      ? 'border-red-200 bg-red-50 text-red-700'
                                      : 'border-rose-200 bg-rose-50 text-rose-800'
                                  : 'border-slate-200 bg-slate-50 text-slate-500'
                        }`}
                        key={step.id}
                    >
                        <p className="text-xs font-semibold">{step.label}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

function ReviewMetric({ label, value }) {
    return (
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
            <p className="mt-1 truncate text-sm font-semibold text-slate-800">{value}</p>
        </div>
    );
}

async function buildStoredImportPreview(files) {
    const fileList = Array.from(files ?? []);
    const fileByExtension = Object.fromEntries(fileList.map((file) => [file.extension, file]));
    const zipFile = fileByExtension.zip;

    if (zipFile?.url) {
        return normalizeGeojson(await shp(await fetchArrayBuffer(zipFile.url)));
    }

    if (fileByExtension.shp?.url && fileByExtension.dbf?.url) {
        return normalizeGeojson(
            await shp({
                shp: await fetchArrayBuffer(fileByExtension.shp.url),
                dbf: await fetchArrayBuffer(fileByExtension.dbf.url),
                prj: fileByExtension.prj?.url ? await fetchText(fileByExtension.prj.url) : undefined,
                cpg: fileByExtension.cpg?.url ? await fetchText(fileByExtension.cpg.url) : undefined,
            }),
        );
    }

    return null;
}

async function fetchArrayBuffer(url) {
    const response = await fetch(url, {
        headers: {
            Accept: 'application/octet-stream',
        },
    });

    if (!response.ok) {
        throw new Error('File import belum bisa dibaca.');
    }

    return response.arrayBuffer();
}

async function fetchText(url) {
    const response = await fetch(url, {
        headers: {
            Accept: 'text/plain',
        },
    });

    if (!response.ok) {
        throw new Error('File import belum bisa dibaca.');
    }

    return response.text();
}

async function buildImportResult(files, selectedFormat) {
    const fileList = Array.from(files);
    const extensions = fileList.map((file) => extensionFromName(file.name));
    const archive = extensions.find((extension) => extension === 'zip' || extension === 'rar');
    const geojsonFile = fileList.find((file) => ['geojson', 'json'].includes(extensionFromName(file.name)));
    const csvFile = fileList.find((file) => extensionFromName(file.name) === 'csv');

    if (geojsonFile) {
        const content = await readFileText(geojsonFile);
        const parsed = JSON.parse(content);
        const features = parsed.type === 'FeatureCollection' ? parsed.features ?? [] : parsed.type === 'Feature' ? [parsed] : [];
        const geometries = [...new Set(features.map((feature) => feature.geometry?.type).filter(Boolean))];

        return {
            status: 'success',
            title: 'GeoJSON berhasil dibaca',
            description: 'Preview awal berhasil dibuat di browser. Data siap masuk tahap validasi backend.',
            details: [
                { label: 'Format', value: selectedFormat.label },
                { label: 'Jumlah fitur', value: features.length },
                { label: 'Geometri', value: geometries.length > 0 ? geometries.join(', ') : 'Tidak terdeteksi' },
                { label: 'File', value: geojsonFile.name },
            ],
            previewProperties: Object.entries(features[0]?.properties ?? {})
                .slice(0, 6)
                .map(([label, value]) => ({
                    label,
                    value: value === null || value === undefined || value === '' ? '-' : String(value),
                })),
            previewGeojson: normalizeGeojson(parsed),
        };
    }

    if (csvFile) {
        const content = await readFileText(csvFile);
        const rows = content.split(/\r?\n/).filter((row) => row.trim().length > 0);
        const headers = rows[0]?.split(',').map((header) => header.trim()).filter(Boolean) ?? [];

        return {
            status: 'success',
            title: 'CSV berhasil dibaca',
            description: 'Preview awal berhasil dibuat. Kolom koordinat akan divalidasi pada proses import backend.',
            details: [
                { label: 'Format', value: selectedFormat.label },
                { label: 'Jumlah baris', value: Math.max(rows.length - 1, 0) },
                { label: 'Kolom', value: headers.length > 0 ? headers.slice(0, 5).join(', ') : 'Tidak terdeteksi' },
                { label: 'File', value: csvFile.name },
            ],
            previewProperties: [],
            previewGeojson: null,
        };
    }

    if (archive === 'zip') {
        const geojson = await shp(await fileList[0].arrayBuffer());
        const summary = summarizeGeojson(geojson);

        return {
            status: 'success',
            title: 'Shapefile ZIP berhasil dibaca',
            description: 'SHP berhasil dikonversi menjadi GeoJSON di browser. Data siap masuk tahap validasi backend.',
            details: [
                { label: 'Format', value: selectedFormat.label },
                { label: 'Jumlah layer', value: summary.layerCount },
                { label: 'Jumlah fitur', value: summary.featureCount },
                { label: 'Geometri', value: summary.geometryTypes },
            ],
            previewProperties: summary.previewProperties,
            previewGeojson: normalizeGeojson(geojson),
        };
    }

    if (archive === 'rar') {
        return {
            status: 'warning',
            title: 'RAR diterima, preview butuh backend',
            description: 'Browser belum mengekstrak RAR di alur ini. Upload bisa disiapkan, lalu backend mengekstrak dan mengonversi SHP ke GeoJSON.',
            details: [
                { label: 'Format', value: selectedFormat.label },
                { label: 'Jumlah file', value: fileList.length },
                { label: 'Arsip', value: fileList[0]?.name ?? '-' },
                { label: 'Tahap berikutnya', value: 'Extract RAR di backend' },
            ],
            previewProperties: [],
            previewGeojson: null,
        };
    }

    if (extensions.includes('shp')) {
        const filesByExtension = Object.fromEntries(fileList.map((file) => [extensionFromName(file.name), file]));
        const geojson = await shp({
            shp: await filesByExtension.shp.arrayBuffer(),
            dbf: filesByExtension.dbf ? await filesByExtension.dbf.arrayBuffer() : undefined,
            prj: filesByExtension.prj ? await filesByExtension.prj.text() : undefined,
            cpg: filesByExtension.cpg ? await filesByExtension.cpg.text() : undefined,
        });
        const summary = summarizeGeojson(geojson);

        return {
            status: 'success',
            title: 'Shapefile berhasil dibaca',
            description: 'File SHP berhasil dikonversi menjadi GeoJSON di browser. Data siap masuk tahap validasi backend.',
            details: [
                { label: 'Format', value: selectedFormat.label },
                { label: 'Jumlah file', value: fileList.length },
                { label: 'Jumlah fitur', value: summary.featureCount },
                { label: 'Geometri', value: summary.geometryTypes },
            ],
            previewProperties: summary.previewProperties,
            previewGeojson: normalizeGeojson(geojson),
        };
    }

    return {
        status: 'warning',
        title: 'File diterima',
        description: 'Format terdeteksi, tetapi preview belum tersedia.',
        details: [{ label: 'Format', value: selectedFormat.label }],
        previewProperties: [],
        previewGeojson: null,
    };
}

function summarizeGeojson(geojson) {
    const collections = Array.isArray(geojson) ? geojson : [geojson];
    const features = collections.flatMap((collection) => collection?.features ?? []);
    const geometryTypes = [...new Set(features.map((feature) => feature.geometry?.type).filter(Boolean))];
    const firstProperties = features[0]?.properties ?? {};

    return {
        layerCount: collections.length,
        featureCount: features.length,
        geometryTypes: geometryTypes.length > 0 ? geometryTypes.join(', ') : 'Tidak terdeteksi',
        previewProperties: Object.entries(firstProperties)
            .slice(0, 6)
            .map(([label, value]) => ({
                label,
                value: value === null || value === undefined || value === '' ? '-' : String(value),
            })),
    };
}

function normalizeGeojson(geojson) {
    if (Array.isArray(geojson)) {
        return {
            type: 'FeatureCollection',
            features: geojson.flatMap((collection) => collection?.features ?? []),
        };
    }

    if (geojson?.type === 'Feature') {
        return {
            type: 'FeatureCollection',
            features: [geojson],
        };
    }

    return geojson;
}

function ImportFlow({ isQueueing, isQueued, onQueue, queueError, result, selectedFiles }) {
    const canQueue = selectedFiles.length > 0 && result.status !== 'error';
    const steps = [
        { label: 'File diterima', done: selectedFiles.length > 0 },
        { label: 'Preview otomatis', done: result.status === 'success', current: result.status === 'warning' },
        { label: 'Masuk queue import', done: isQueued, current: canQueue && !isQueued },
        { label: 'Validasi sistem', done: false, current: isQueued || isQueueing },
        { label: 'Review admin', done: false },
    ];

    return (
        <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Alur setelah upload</p>
                    <p className="mt-1 text-sm text-slate-600">
                        Setelah preview benar, file bisa masuk queue import untuk validasi dan penyimpanan dataset.
                    </p>
                </div>
                <Button disabled={!canQueue || isQueued || isQueueing} size="sm" type="button" onClick={onQueue}>
                    {isQueueing ? 'Mengirim...' : isQueued ? 'Masuk queue' : 'Masukkan ke queue'}
                </Button>
            </div>
            {queueError && (
                <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs leading-5 text-red-700">
                    {queueError}
                </div>
            )}
            <div className="mt-4 grid gap-2 sm:grid-cols-5">
                {steps.map((step) => (
                    <div
                        className={`rounded-lg border px-3 py-2 ${
                            step.done
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                : step.current
                                  ? 'border-rose-200 bg-rose-50 text-rose-800'
                                  : 'border-slate-200 bg-slate-50 text-slate-500'
                        }`}
                        key={step.label}
                    >
                        <p className="text-xs font-semibold">{step.label}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

function ImportMapPreview({ geojson }) {
    const [activeBasemap, setActiveBasemap] = useState('satellite');
    const basemap = previewBasemaps[activeBasemap];

    return (
        <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Preview peta</p>
                <div className="flex items-center gap-2">
                    <div className="grid grid-cols-2 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                        {Object.entries(previewBasemaps).map(([id, item]) => (
                            <button
                                className={`h-7 rounded-md px-3 text-xs font-semibold transition ${
                                    activeBasemap === id ? 'bg-white text-rose-700 shadow-sm' : 'text-slate-500 hover:text-slate-900'
                                }`}
                                key={id}
                                type="button"
                                onClick={() => setActiveBasemap(id)}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                    <p className="text-xs text-slate-500">{geojson.features?.length ?? 0} fitur</p>
                </div>
            </div>
            <div className="h-80">
                <MapContainer
                    center={[-0.62, 100.12]}
                    className="h-full w-full"
                    scrollWheelZoom
                    zoom={10}
                    zoomControl
                >
                    <TileLayer
                        attribution={basemap.attribution}
                        url={basemap.url}
                    />
                    <LeafletGeoJSON
                        data={geojson}
                        style={{
                            color: '#be123c',
                            fillColor: '#fb7185',
                            fillOpacity: 0.28,
                            weight: 2,
                        }}
                    />
                    <FitGeojsonBounds geojson={geojson} />
                </MapContainer>
            </div>
        </div>
    );
}

function FitGeojsonBounds({ geojson }) {
    const map = useMap();

    useEffect(() => {
        const layer = L.geoJSON(geojson);
        const bounds = layer.getBounds();

        if (bounds.isValid()) {
            map.fitBounds(bounds, { padding: [24, 24], maxZoom: 15 });
        }
    }, [geojson, map]);

    return null;
}

function readFileText(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ''));
        reader.onerror = () => reject(new Error('Gagal membaca file.'));
        reader.readAsText(file);
    });
}
