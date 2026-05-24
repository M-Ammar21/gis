import { Edit3 } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Card, CardHeader, CardTitle } from '@/Components/ui/card';
import PublicationBadge from './PublicationBadge';

export default function FeatureTable({ features, isLoading = false, onEdit }) {
    return (
        <Card className="overflow-hidden">
            <CardHeader className="border-b border-slate-100">
                <div className="flex items-center justify-between gap-3">
                    <CardTitle>Objek Spasial</CardTitle>
                    <span className="rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
                        {isLoading ? 'Memuat' : `${features.length} objek`}
                    </span>
                </div>
            </CardHeader>
            <div className="max-h-[calc(100vh-320px)] min-h-[320px] overflow-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                    <thead className="sticky top-0 z-10 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        <tr>
                            <th className="px-4 py-3">Objek</th>
                            <th className="px-4 py-3">Layer</th>
                            <th className="px-4 py-3">Progress</th>
                            <th className="px-4 py-3">Publikasi</th>
                            <th className="px-4 py-3">Update</th>
                            <th className="px-4 py-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {isLoading && <FeatureTableSkeleton />}
                        {!isLoading && features.length === 0 && (
                            <tr>
                                <td className="px-4 py-10 text-center text-sm text-slate-500" colSpan={6}>
                                    Data spasial belum ditemukan.
                                </td>
                            </tr>
                        )}
                        {!isLoading && features.map((feature) => (
                            <tr className="hover:bg-slate-50" key={feature.id}>
                                <td className="px-4 py-3">
                                    <p className="font-semibold text-slate-950">{feature.name}</p>
                                    <p className="text-xs text-slate-500">{feature.id}</p>
                                </td>
                                <td className="px-4 py-3 text-slate-700">{feature.layer}</td>
                                <td className="px-4 py-3">
                                    <div className="flex min-w-28 items-center gap-2">
                                        <div className="h-2 flex-1 bg-slate-100">
                                            <div className="h-2 bg-rose-700" style={{ width: `${feature.progress}%` }} />
                                        </div>
                                        <span className="text-xs font-semibold text-slate-600">{feature.progress}%</span>
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <PublicationBadge value={feature.publication} />
                                </td>
                                <td className="px-4 py-3 text-slate-600">{feature.updatedAt}</td>
                                <td className="px-4 py-3 text-right">
                                    <Button size="sm" type="button" variant="outline" onClick={() => onEdit(feature)}>
                                        <Edit3 size={14} />
                                        Edit
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Card>
    );
}

function FeatureTableSkeleton() {
    return (
        <>
            {Array.from({ length: 8 }).map((_, index) => (
                <tr key={index}>
                    <td className="px-4 py-3">
                        <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
                        <div className="mt-2 h-3 w-16 animate-pulse rounded bg-slate-100" />
                    </td>
                    <td className="px-4 py-3"><div className="h-4 w-28 animate-pulse rounded bg-slate-100" /></td>
                    <td className="px-4 py-3"><div className="h-3 w-28 animate-pulse rounded bg-slate-100" /></td>
                    <td className="px-4 py-3"><div className="h-6 w-20 animate-pulse rounded bg-slate-100" /></td>
                    <td className="px-4 py-3"><div className="h-4 w-24 animate-pulse rounded bg-slate-100" /></td>
                    <td className="px-4 py-3"><div className="ml-auto h-8 w-16 animate-pulse rounded bg-slate-100" /></td>
                </tr>
            ))}
        </>
    );
}
