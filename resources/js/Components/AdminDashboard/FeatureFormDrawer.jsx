import { X } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { layerCatalog, statusMeta } from '../../data/mapConfig.jsx';
import { publicationStatuses } from '../../data/adminDashboard';

export default function FeatureFormDrawer({ feature, onClose, onSave }) {
    const isEdit = Boolean(feature);

    const handleSubmit = (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const payload = Object.fromEntries(form.entries());

        onSave({
            ...feature,
            id: feature?.id ?? `F-${Date.now().toString().slice(-4)}`,
            name: payload.name,
            category: payload.category,
            layer: payload.layer,
            status: payload.status,
            publication: payload.publication,
            progress: Number(payload.progress),
            updatedAt: '13 Mei 2026',
            source: payload.source,
        });
    };

    return (
        <aside className="fixed bottom-0 right-0 top-0 z-50 w-full max-w-[460px] overflow-y-auto border-l border-border bg-background shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background px-5 py-4">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-rose-700">{isEdit ? 'Edit data' : 'Data baru'}</p>
                    <h2 className="text-lg font-semibold text-foreground">{isEdit ? feature.name : 'Objek spasial'}</h2>
                </div>
                <Button size="icon" title="Tutup" type="button" variant="outline" onClick={onClose}>
                    <X size={18} />
                </Button>
            </div>

            <form className="space-y-4 p-5" onSubmit={handleSubmit}>
                <FormField label="Nama objek">
                    <Input defaultValue={feature?.name ?? ''} name="name" required />
                </FormField>
                <div className="grid grid-cols-2 gap-3">
                    <FormField label="Kategori">
                        <NativeSelect defaultValue={feature?.category ?? 'Bina Marga'} name="category">
                            {[...new Set(layerCatalog.map((group) => group.category))].map((category) => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </NativeSelect>
                    </FormField>
                    <FormField label="Layer">
                        <NativeSelect defaultValue={feature?.layer ?? 'Jalan Nasional'} name="layer">
                            {layerCatalog.flatMap((group) => group.layers).map((layer) => (
                                <option key={layer.id} value={layer.name}>
                                    {layer.name}
                                </option>
                            ))}
                        </NativeSelect>
                    </FormField>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <FormField label="Status">
                        <NativeSelect defaultValue={feature?.status ?? 'proses'} name="status">
                            {Object.entries(statusMeta).map(([id, meta]) => (
                                <option key={id} value={id}>
                                    {meta.label}
                                </option>
                            ))}
                        </NativeSelect>
                    </FormField>
                    <FormField label="Publikasi">
                        <NativeSelect defaultValue={feature?.publication ?? 'draft'} name="publication">
                            {Object.entries(publicationStatuses).map(([id, meta]) => (
                                <option key={id} value={id}>
                                    {meta.label}
                                </option>
                            ))}
                        </NativeSelect>
                    </FormField>
                </div>
                <FormField label="Progress">
                    <Input defaultValue={feature?.progress ?? 0} max="100" min="0" name="progress" type="number" />
                </FormField>
                <FormField label="Sumber data">
                    <Input defaultValue={feature?.source ?? ''} name="source" placeholder="Unit kerja / sumber data" />
                </FormField>
                <FormField label="Koordinat / geometri">
                    <textarea
                        className="min-h-28 w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                        name="geometry"
                        placeholder="GeoJSON, koordinat, atau catatan lokasi untuk fase backend"
                    />
                </FormField>

                <div className="flex justify-end gap-2 border-t border-border pt-4">
                    <Button type="button" variant="outline" onClick={onClose}>
                        Batal
                    </Button>
                    <Button type="submit">Simpan data</Button>
                </div>
            </form>
        </aside>
    );
}

function FormField({ label, children }) {
    return (
        <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</Label>
            {children}
        </div>
    );
}

function NativeSelect({ children, ...props }) {
    return (
        <select
            className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            {...props}
        >
            {children}
        </select>
    );
}
