import { Layers, MapPin, SlidersHorizontal } from 'lucide-react';
import FilterPanel from './FilterPanel';
import LayerControl from './LayerControl';
import LegendPanel from './LegendPanel';
import ThemeTabs from './ThemeTabs';

const tabs = [
    ['layers', Layers, 'Layer'],
    ['filters', SlidersHorizontal, 'Filter'],
    ['legend', MapPin, 'Legenda'],
];

export default function MobilePanel({
    activeLayerDetails,
    activeLayers,
    activeTheme,
    features,
    filters,
    layerGroups,
    layerSearch,
    legendOpen,
    mobilePanel,
    onFilterReset,
    onFilterUpdate,
    onLayerSearch,
    onLayerToggle,
    onLegendToggle,
    onMobilePanelChange,
    onThemeChange,
}) {
    return (
        <div className="absolute bottom-0 left-0 right-0 z-[500] border-t border-slate-200 bg-white lg:hidden">
            <div className="grid grid-cols-3 border-b border-slate-200">
                {tabs.map(([id, Icon, label]) => (
                    <button
                        className={`flex items-center justify-center gap-2 px-3 py-3 text-sm font-semibold ${mobilePanel === id ? 'text-rose-700' : 'text-slate-600'}`}
                        key={id}
                        type="button"
                        onClick={() => onMobilePanelChange(id)}
                    >
                        <Icon size={16} />
                        {label}
                    </button>
                ))}
            </div>
            <div className="max-h-[42vh] overflow-y-auto p-4">
                {mobilePanel === 'layers' && <LayerControl activeLayers={activeLayers} groups={layerGroups} layerSearch={layerSearch} onSearch={onLayerSearch} onToggle={onLayerToggle} />}
                {mobilePanel === 'filters' && (
                    <div className="space-y-4">
                        <ThemeTabs activeTheme={activeTheme} onChange={onThemeChange} />
                        <FilterPanel filters={filters} features={features} isOpen onReset={onFilterReset} onUpdate={onFilterUpdate} />
                    </div>
                )}
                {mobilePanel === 'legend' && (
                    <div className="space-y-4">
                        <LegendPanel activeLayers={activeLayerDetails} legendOpen={legendOpen} onToggle={onLegendToggle} />
                    </div>
                )}
            </div>
        </div>
    );
}
