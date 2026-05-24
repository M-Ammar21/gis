import { Database, MapPinned, X } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { coordinateText, featureAttributeRows } from '../../utils/mapDashboard';

export default function DetailDrawer({ feature, onClose }) {
    const rows = featureAttributeRows(feature);

    return (
        <aside className="absolute bottom-0 right-0 top-0 z-[700] w-full max-w-[430px] overflow-y-auto border-l border-slate-200 bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-rose-700">Detail objek</p>
                    <h2 className="text-lg font-semibold text-slate-950">{feature.name}</h2>
                </div>
                <Button size="icon-lg" title="Tutup" type="button" variant="outline" onClick={onClose}>
                    <X size={18} />
                </Button>
            </div>
            <div className="space-y-5 p-5">
                <div className="grid grid-cols-2 gap-3">
                    <SummaryCard icon={Database} label="Layer" value={feature.layer ?? feature.layerId} />
                    <SummaryCard icon={MapPinned} label="Geometri" value={coordinateText(feature)} />
                </div>

                <div className="space-y-3">
                    <DetailRow label="ID Fitur" value={feature.id} />
                    <DetailRow label="Kategori" value={feature.category} />
                    <DetailRow label="Sumber data" value={feature.source} />
                    <DetailRow label="Tanggal update" value={feature.updatedAt} />
                </div>

                <section>
                    <h3 className="mb-2 text-sm font-semibold text-slate-950">Atribut data</h3>
                    {rows.length > 0 ? (
                        <div className="space-y-3">
                            {rows.map((row) => (
                                <DetailRow label={row.label} value={row.value} key={row.key} />
                            ))}
                        </div>
                    ) : (
                        <p className="border border-dashed border-slate-300 p-4 text-sm text-slate-500">Tidak ada atribut tambahan dari file import.</p>
                    )}
                </section>

                {feature.description && feature.description !== 'Dibuat otomatis dari import data.' && (
                    <section>
                        <h3 className="mb-2 text-sm font-semibold text-slate-950">Deskripsi</h3>
                        <p className="text-sm leading-6 text-slate-600">{feature.description}</p>
                    </section>
                )}
            </div>
        </aside>
    );
}

function SummaryCard({ icon: Icon, label, value }) {
    return (
        <div className="min-w-0 border border-slate-200 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <Icon size={14} />
                <span>{label}</span>
            </div>
            <p className="mt-2 line-clamp-2 text-sm font-semibold leading-5 text-slate-900">{value ?? '-'}</p>
        </div>
    );
}

function DetailRow({ label, value }) {
    return (
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-2">
            <span className="max-w-[42%] text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</span>
            <span className="max-w-[58%] break-words text-right text-sm font-medium text-slate-800">{value ?? '-'}</span>
        </div>
    );
}
