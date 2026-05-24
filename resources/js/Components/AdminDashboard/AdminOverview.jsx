import { CheckCircle2, Database, FolderKanban, Layers3, UploadCloud } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';

export default function AdminOverview({ isLoadingFeatures, isLoadingLayers, layerGroups, stats }) {
    const totalLayers = layerGroups.reduce((total, group) => total + group.layers.length, 0);
    const importedLayers = layerGroups
        .flatMap((group) => group.layers)
        .filter((layer) => layer.source || layer.dataset).length;

    const cards = [
        ['Dataset import', importedLayers, FolderKanban, 'text-rose-700', isLoadingLayers],
        ['Layer', stats.layers ?? totalLayers, Layers3, 'text-slate-700', isLoadingLayers],
        ['Objek spasial', stats.total, Database, 'text-slate-700', isLoadingFeatures],
        ['Published', stats.published, CheckCircle2, 'text-emerald-700', isLoadingFeatures],
    ];

    return (
        <section className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {cards.map(([label, value, Icon, color, loading]) => (
                    <Card key={label}>
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                                <Icon className={color} size={19} />
                            </div>
                            {loading ? (
                                <div className="mt-4 h-8 w-20 animate-pulse rounded bg-slate-100" />
                            ) : (
                                <p className="mt-3 text-3xl font-semibold text-foreground">{value}</p>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Alur Geoportal</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-3 md:grid-cols-4">
                    <FlowStep icon={UploadCloud} label="Import" text="Upload SHP, GeoJSON, atau CSV." />
                    <FlowStep icon={CheckCircle2} label="Review" text="Validasi sistem lalu persetujuan admin." />
                    <FlowStep icon={Layers3} label="Layer" text="Dataset menjadi layer peta." />
                    <FlowStep icon={Database} label="Data Spasial" text="Objek dikelola per layer." />
                </CardContent>
            </Card>
        </section>
    );
}

function FlowStep({ icon: Icon, label, text }) {
    return (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center gap-2">
                <Icon className="text-rose-700" size={16} />
                <p className="text-sm font-semibold text-slate-900">{label}</p>
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-500">{text}</p>
        </div>
    );
}
