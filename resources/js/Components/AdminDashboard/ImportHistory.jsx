import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';

export default function ImportHistory({
    imports,
    isLoading,
    isReviewingId,
    onReview,
    onSelect,
    selectedImportId,
    statusLabel,
    statusTone,
}) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Riwayat import</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                {isLoading && <ImportHistorySkeleton />}
                {!isLoading && imports.length === 0 && (
                    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-3">
                        <p className="text-sm font-semibold text-slate-700">Belum ada import</p>
                        <p className="mt-1 text-xs text-slate-500">Import yang masuk queue akan tampil di sini.</p>
                    </div>
                )}
                {!isLoading && imports.slice(0, 5).map((item) => (
                    <div
                        className={`w-full rounded-lg border p-3 text-left transition hover:border-rose-200 hover:bg-rose-50/40 ${
                            selectedImportId === item.id ? 'border-rose-300 bg-rose-50/60' : 'border-border bg-white'
                        }`}
                        key={item.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => onSelect(item)}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                                event.preventDefault();
                                onSelect(item);
                            }
                        }}
                    >
                        <div className="flex items-center justify-between gap-3">
                            <p className="truncate text-sm font-semibold text-foreground">{item.file}</p>
                            <span className={`rounded px-2 py-1 text-xs font-semibold ${statusTone(item.status)}`}>
                                {statusLabel(item.status, item.status_label)}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {item.code} / {item.type} / {item.rows} baris
                        </p>
                        {item.summary?.validation?.errors?.length > 0 && (
                            <p className="mt-2 text-xs leading-5 text-red-600">{item.summary.validation.errors[0]}</p>
                        )}
                        {item.summary?.validation?.warnings?.length > 0 && (
                            <p className="mt-2 text-xs leading-5 text-amber-700">{item.summary.validation.warnings[0]}</p>
                        )}
                        {item.status === 'validated' && (
                            <div className="mt-3 grid grid-cols-2 gap-2">
                                <Button
                                    size="sm"
                                    type="button"
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        onSelect(item);
                                    }}
                                >
                                    Review
                                </Button>
                                <Button
                                    disabled={isReviewingId === item.id}
                                    size="sm"
                                    type="button"
                                    variant="outline"
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        onReview(item, 'reject');
                                    }}
                                >
                                    Tolak
                                </Button>
                            </div>
                        )}
                        {item.status === 'needs_review' && (
                            <div className="mt-3">
                                <Button
                                    className="w-full"
                                    disabled={isReviewingId === item.id}
                                    size="sm"
                                    type="button"
                                    variant="outline"
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        onReview(item, 'reject');
                                    }}
                                >
                                    {isReviewingId === item.id ? 'Memproses...' : 'Tandai ditolak'}
                                </Button>
                            </div>
                        )}
                        {item.status === 'imported' && item.imported > 0 && (
                            <p className="mt-2 text-xs leading-5 text-emerald-700">{item.imported} fitur sudah tersimpan ke peta.</p>
                        )}
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}

function ImportHistorySkeleton() {
    return (
        <>
            {[0, 1, 2].map((item) => (
                <div className="rounded-lg border border-slate-200 bg-white p-3" key={item}>
                    <div className="flex items-center justify-between gap-3">
                        <div className="h-4 w-36 animate-pulse rounded bg-slate-200" />
                        <div className="h-6 w-16 animate-pulse rounded bg-slate-100" />
                    </div>
                    <div className="mt-2 h-3 w-44 animate-pulse rounded bg-slate-100" />
                    <div className="mt-3 grid grid-cols-2 gap-2">
                        <div className="h-8 animate-pulse rounded bg-slate-100" />
                        <div className="h-8 animate-pulse rounded bg-slate-100" />
                    </div>
                </div>
            ))}
        </>
    );
}
