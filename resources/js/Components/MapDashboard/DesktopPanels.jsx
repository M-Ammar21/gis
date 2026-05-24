import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { useState } from 'react';
import FilterPanel from './FilterPanel';
import LayerControl from './LayerControl';
import LegendPanel from './LegendPanel';

export default function DesktopPanels({
    activeLayerDetails,
    activeLayers,
    features,
    filters,
    layerGroups,
    layerSearch,
    legendOpen,
    onFilterReset,
    onFilterUpdate,
    onLayerSearch,
    onLayerToggle,
    onLegendToggle,
}) {
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isLayerControlOpen, setIsLayerControlOpen] = useState(true);

    return (
        <>
            <aside className="absolute bottom-4 right-4 top-[76px] z-[500] hidden w-[340px] flex-col gap-3 overflow-hidden lg:flex">
                <Card className={`${isFilterOpen ? 'shrink-0' : 'shrink-0'} overflow-hidden bg-white/96 backdrop-blur transition-all`}>
                    <FilterPanel
                        filters={filters}
                        features={features}
                        isOpen={isFilterOpen}
                        onOpenChange={setIsFilterOpen}
                        onReset={onFilterReset}
                        onUpdate={onFilterUpdate}
                    />
                </Card>

                <Card className={`${isLayerControlOpen ? 'min-h-0 flex-1' : 'shrink-0'} overflow-hidden bg-white/96 backdrop-blur transition-all`}>
                    <CardHeader className="sr-only">
                        <CardTitle>Layer Control</CardTitle>
                    </CardHeader>
                    <CardContent className={`${isLayerControlOpen ? 'h-full overflow-y-auto p-4' : 'px-4 py-2.5'}`}>
                        <LayerControl
                            activeLayers={activeLayers}
                            groups={layerGroups}
                            isOpen={isLayerControlOpen}
                            layerSearch={layerSearch}
                            onOpenChange={setIsLayerControlOpen}
                            onSearch={onLayerSearch}
                            onToggle={onLayerToggle}
                        />
                    </CardContent>
                </Card>
            </aside>

            <aside className="absolute bottom-4 left-4 z-[500] hidden max-h-[42vh] w-[300px] lg:block">
                <Card className="max-h-[42vh] overflow-y-auto rounded-lg bg-white/96 p-3 shadow-md backdrop-blur">
                    <LegendPanel activeLayers={activeLayerDetails} legendOpen={legendOpen} onToggle={onLegendToggle} compact />
                </Card>
            </aside>
        </>
    );
}
