import { ChevronDown, Layers, Search, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { geometryLabel } from '../../utils/mapDashboard';

export default function LayerControl({ groups, activeLayers, layerSearch, isOpen = true, onOpenChange, onSearch, onToggle }) {
    const [openGroups, setOpenGroups] = useState({});

    const isGroupOpen = (category) => openGroups[category] ?? true;
    const toggleGroup = (category) => {
        setOpenGroups((current) => ({
            ...current,
            [category]: !isGroupOpen(category),
        }));
    };

    return (
        <div className="min-h-0 space-y-4">
            <button className="flex min-h-12 w-full items-center justify-between gap-3 text-left" type="button" onClick={() => onOpenChange?.(!isOpen)}>
                <div>
                    <h2 className="text-sm font-semibold text-slate-950">Layer Control</h2>
                    <p className="text-xs text-slate-500">{isOpen ? 'Aktifkan data yang perlu tampil di peta.' : `${activeLayers.length} layer aktif`}</p>
                </div>
                <span className="flex items-center gap-2 text-rose-700">
                    <Layers size={20} />
                    <ChevronDown className={`text-slate-500 transition ${isOpen ? 'rotate-180' : ''}`} size={18} />
                </span>
            </button>

            {isOpen && (
                <>
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <Input
                            className="h-10 bg-white pl-9 pr-9"
                            placeholder="Cari layer atau kategori"
                            type="search"
                            value={layerSearch}
                            onChange={(event) => onSearch(event.target.value)}
                        />
                        {layerSearch.length > 0 && (
                            <Button
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                                size="icon-xs"
                                title="Bersihkan pencarian"
                                type="button"
                                variant="ghost"
                                onClick={() => onSearch('')}
                            >
                                <X size={14} />
                            </Button>
                        )}
                    </div>
                    <div className="divide-y divide-slate-100">
                        {groups.map((group) => (
                            <div className="space-y-2 py-4 first:pt-0" key={group.category}>
                                <button className="flex w-full items-center justify-between gap-3 text-left" type="button" onClick={() => toggleGroup(group.category)}>
                                    <span>
                                        <span className="block text-xs font-bold uppercase tracking-wide text-slate-500">{group.category}</span>
                                        <span className="text-xs text-slate-400">
                                            {group.layers.filter((layer) => activeLayers.includes(layer.id)).length} dari {group.layers.length} aktif
                                        </span>
                                    </span>
                                    <ChevronDown className={`text-slate-400 transition ${isGroupOpen(group.category) ? 'rotate-180' : ''}`} size={16} />
                                </button>

                                {isGroupOpen(group.category) && (
                                    <div className="divide-y divide-slate-100">
                                        {group.layers.map((layer) => (
                                            <label className="flex cursor-pointer items-center justify-between gap-3 py-2.5 hover:bg-slate-50" key={layer.id}>
                                                <span className="flex items-center gap-3">
                                                    <input checked={activeLayers.includes(layer.id)} className="h-4 w-4 accent-rose-700" type="checkbox" onChange={() => onToggle(layer.id)} />
                                                    <span>
                                                        <span className="block text-sm font-semibold text-slate-800">{layer.name}</span>
                                                        <span className="text-xs text-slate-500">{geometryLabel(layer.geometry)}</span>
                                                    </span>
                                                </span>
                                                <span className="bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">{layer.count}</span>
                                            </label>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
