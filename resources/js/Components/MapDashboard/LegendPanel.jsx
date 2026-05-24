import { ChevronDown, ListTree } from 'lucide-react';
import { geometryLabel } from '../../utils/mapDashboard';

const fallbackColor = '#2563eb';

export default function LegendPanel({ activeLayers, legendOpen, onToggle, compact = false }) {
    return (
        <section className={compact ? '' : 'pt-4'}>
            <button className="flex min-h-9 w-full items-center justify-between gap-3 text-left" type="button" onClick={onToggle}>
                <span className="flex min-w-0 items-center gap-2">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-rose-50 text-rose-700">
                        <ListTree size={14} />
                    </span>
                    <span className="min-w-0">
                        <span className="block text-sm font-semibold leading-5 text-slate-950">Legenda</span>
                        <span className="block text-xs leading-4 text-slate-500">{activeLayers.length} layer aktif</span>
                    </span>
                </span>
                <ChevronDown className={`shrink-0 text-slate-500 transition ${legendOpen ? 'rotate-180' : ''}`} size={16} />
            </button>
            {legendOpen && (
                <div className="mt-3 space-y-2">
                    {activeLayers.length === 0 ? (
                        <p className="rounded-md border border-dashed border-slate-300 p-3 text-sm text-slate-500">Tidak ada layer aktif.</p>
                    ) : (
                        activeLayers.map((layer) => {
                            const categories = Object.entries(layer.style?.categories ?? {});
                            const visibleCategories = categories.slice(0, 12);
                            const baseColor = layer.style?.color ?? layer.style?.fillColor ?? fallbackColor;

                            return (
                                <div className="rounded-md border border-slate-100 bg-slate-50/70 p-2.5" key={layer.id}>
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold leading-5 text-slate-800">{layer.name}</p>
                                            <p className="text-xs leading-4 text-slate-500">{layer.category}</p>
                                        </div>
                                        <span className="shrink-0 rounded bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-500 ring-1 ring-slate-200">
                                            {geometryLabel(layer.geometry)}
                                        </span>
                                    </div>
                                    <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1.5">
                                        {categories.length > 0
                                            ? visibleCategories.map(([label, style]) => (
                                                  <div className="flex min-w-0 items-center gap-1.5 text-xs text-slate-600" key={`${layer.id}-${label}`}>
                                                      <LegendSymbol color={style.color ?? style.fillColor ?? baseColor} fillColor={style.fillColor} geometry={layer.geometry} />
                                                      <span className="truncate">{label}</span>
                                                  </div>
                                              ))
                                            : (
                                                  <div className="flex min-w-0 items-center gap-1.5 text-xs text-slate-600">
                                                      <LegendSymbol color={baseColor} fillColor={layer.style?.fillColor} geometry={layer.geometry} />
                                                      <span className="truncate">Simbol layer</span>
                                                  </div>
                                              )}
                                    </div>
                                    {categories.length > visibleCategories.length && (
                                        <p className="mt-2 text-xs text-slate-500">+{categories.length - visibleCategories.length} kategori lainnya dari style file</p>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            )}
        </section>
    );
}

function LegendSymbol({ color, fillColor, geometry }) {
    if (geometry === 'line') {
        return <span className="h-1 w-5 shrink-0 rounded-full" style={{ backgroundColor: color }} />;
    }

    if (geometry === 'polygon') {
        return <span className="h-3.5 w-4 shrink-0 rounded-sm border" style={{ backgroundColor: fillColor ?? `${color}33`, borderColor: color }} />;
    }

    return <span className="h-3 w-3 shrink-0 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: color }} />;
}
