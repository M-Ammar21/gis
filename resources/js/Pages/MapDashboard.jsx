import { Head } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import BasemapSwitcher from '../Components/MapDashboard/BasemapSwitcher';
import DashboardHeader from '../Components/MapDashboard/DashboardHeader';
import DesktopPanels from '../Components/MapDashboard/DesktopPanels';
import DetailDrawer from '../Components/MapDashboard/DetailDrawer';
import MapCanvas from '../Components/MapDashboard/MapCanvas';
import MobilePanel from '../Components/MapDashboard/MobilePanel';
import { basemaps } from '../data/mapConfig.jsx';
import { calculateStats } from '../utils/mapDashboard';

const defaultFilters = {
    attributeKey: 'all',
    attributeValue: 'all',
    keyword: '',
};

export default function MapDashboard() {
    const initialLayer = useMemo(() => new URLSearchParams(window.location.search).get('layer'), []);
    const [activeTheme, setActiveTheme] = useState('dukungan');
    const [activeLayers, setActiveLayers] = useState(initialLayer ? [initialLayer] : []);
    const [basemap, setBasemap] = useState('standard');
    const [layerGroups, setLayerGroups] = useState([]);
    const [features, setFeatures] = useState([]);
    const [isLoadingLayers, setIsLoadingLayers] = useState(true);
    const [isLoadingFeatures, setIsLoadingFeatures] = useState(false);
    const [layerSearch, setLayerSearch] = useState('');
    const [legendOpen, setLegendOpen] = useState(true);
    const [mobilePanel, setMobilePanel] = useState('layers');
    const [selectedFeature, setSelectedFeature] = useState(null);
    const [filters, setFilters] = useState(defaultFilters);
    const hasInitializedLayers = useRef(false);

    useEffect(() => {
        const controller = new AbortController();

        async function loadLayers() {
            setIsLoadingLayers(true);

            try {
                const response = await fetch('/api/map/config', {
                    headers: { Accept: 'application/json' },
                    signal: controller.signal,
                });
                const payload = await response.json().catch(() => ({}));

                if (!response.ok) {
                    throw new Error('Layer peta belum bisa dimuat.');
                }

                setLayerGroups(normalizeLayerGroups(payload.categories ?? []));
            } finally {
                setIsLoadingLayers(false);
            }
        }

        loadLayers().catch((error) => {
            if (error.name !== 'AbortError') {
                setLayerGroups([]);
            }
        });

        return () => controller.abort();
    }, []);

    useEffect(() => {
        if (hasInitializedLayers.current || layerGroups.length === 0) {
            return;
        }

        const allLayers = layerGroups.flatMap((group) => group.layers.map((layer) => ({ ...layer, theme: group.theme })));
        const selected = initialLayer ? allLayers.find((layer) => layer.id === initialLayer) : allLayers[0];

        if (selected) {
            setActiveTheme(selected.theme);
            setActiveLayers([selected.id]);
        }

        hasInitializedLayers.current = true;
    }, [initialLayer, layerGroups]);

    useEffect(() => {
        const controller = new AbortController();

        async function loadFeatures() {
            if (activeLayers.length === 0) {
                setFeatures([]);
                return;
            }

            setIsLoadingFeatures(true);

            const params = new URLSearchParams({
                layers: activeLayers.join(','),
                limit: '1000',
            });

            try {
                const response = await fetch(`/api/map/features?${params.toString()}`, {
                    headers: { Accept: 'application/json' },
                    signal: controller.signal,
                });
                const payload = await response.json().catch(() => ({}));

                if (!response.ok) {
                    throw new Error('Data peta belum bisa dimuat.');
                }

                setFeatures(payload.data ?? []);
            } finally {
                setIsLoadingFeatures(false);
            }
        }

        loadFeatures().catch((error) => {
            if (error.name !== 'AbortError') {
                setFeatures([]);
            }
        });

        return () => controller.abort();
    }, [activeLayers]);

    const visibleLayerGroups = useMemo(() => getVisibleLayerGroups(layerGroups, activeTheme, layerSearch), [activeTheme, layerGroups, layerSearch]);
    const activeLayerDetails = useMemo(() => getActiveLayerDetails(layerGroups, activeLayers), [activeLayers, layerGroups]);
    const visibleFeatures = useMemo(() => filterFeaturesByDynamicFilters(features, filters), [features, filters]);
    const stats = useMemo(() => calculateStats(visibleFeatures), [visibleFeatures]);

    const toggleLayer = (layerId) => {
        setActiveLayers((current) => (current.includes(layerId) ? current.filter((id) => id !== layerId) : [...current, layerId]));
    };

    const resetFilters = () => {
        setFilters(defaultFilters);
    };

    const updateFilter = (key, value) => {
        setFilters((current) => ({
            ...current,
            [key]: value,
            ...(key === 'attributeKey' ? { attributeValue: 'all' } : {}),
        }));
    };

    return (
        <>
            <Head title="Geoportal GIS Kabupaten" />
            <main className="fixed inset-0 overflow-hidden bg-slate-100 text-slate-950">
                <MapCanvas basemap={basemaps[basemap]} features={visibleFeatures} onOpenDetail={setSelectedFeature} />
                <DashboardHeader />
                {(isLoadingLayers || isLoadingFeatures) && (
                    <div className="absolute left-1/2 top-20 z-[600] -translate-x-1/2 rounded-full border border-slate-200 bg-white/95 px-4 py-2 text-xs font-semibold text-slate-600 shadow-sm">
                        Memuat data peta...
                    </div>
                )}
                <DesktopPanels
                    activeLayerDetails={activeLayerDetails}
                    activeLayers={activeLayers}
                    features={features}
                    filters={filters}
                    layerGroups={visibleLayerGroups}
                    layerSearch={layerSearch}
                    legendOpen={legendOpen}
                    onFilterReset={resetFilters}
                    onFilterUpdate={updateFilter}
                    onLayerSearch={setLayerSearch}
                    onLayerToggle={toggleLayer}
                    onLegendToggle={() => setLegendOpen((value) => !value)}
                />
                <MobilePanel
                    activeLayerDetails={activeLayerDetails}
                    activeLayers={activeLayers}
                    activeTheme={activeTheme}
                    features={features}
                    filters={filters}
                    layerGroups={visibleLayerGroups}
                    layerSearch={layerSearch}
                    legendOpen={legendOpen}
                    mobilePanel={mobilePanel}
                    onFilterReset={resetFilters}
                    onFilterUpdate={updateFilter}
                    onLayerSearch={setLayerSearch}
                    onLayerToggle={toggleLayer}
                    onLegendToggle={() => setLegendOpen((value) => !value)}
                    onMobilePanelChange={setMobilePanel}
                    onThemeChange={setActiveTheme}
                />
                <BasemapSwitcher activeBasemap={basemap} onChange={setBasemap} />
                {selectedFeature && <DetailDrawer feature={selectedFeature} onClose={() => setSelectedFeature(null)} />}
            </main>
        </>
    );
}

function filterFeaturesByDynamicFilters(features, filters) {
    const keyword = filters.keyword.trim().toLowerCase();

    return features.filter((feature) => {
        const properties = feature.properties ?? {};
        const haystack = [
            feature.name,
            feature.layer,
            feature.category,
            feature.source,
            feature.description,
            ...Object.values(properties),
        ]
            .filter((value) => value !== null && value !== undefined)
            .join(' ')
            .toLowerCase();
        const matchesKeyword = keyword === '' || haystack.includes(keyword);
        const matchesAttribute =
            filters.attributeKey === 'all' ||
            filters.attributeValue === 'all' ||
            String(properties[filters.attributeKey] ?? '').trim() === filters.attributeValue;

        return matchesKeyword && matchesAttribute;
    });
}

function normalizeLayerGroups(categories) {
    return categories
        .map((category) => ({
            category: category.name,
            theme: category.theme,
            organization: category.name,
            layers: (category.layers ?? []).map((layer) => ({
                id: layer.slug,
                name: layer.name,
                geometry: layer.geometry_type,
                count: layer.count,
                style: layer.style,
            })),
        }))
        .filter((group) => group.layers.length > 0);
}

function getVisibleLayerGroups(layerGroups, activeTheme, layerSearch) {
    const query = layerSearch.trim().toLowerCase();

    return layerGroups
        .filter((group) => group.theme === activeTheme || activeTheme === 'all')
        .map((group) => ({
            ...group,
            layers: group.layers.filter((layer) => `${group.category} ${layer.name}`.toLowerCase().includes(query)),
        }))
        .filter((group) => group.layers.length > 0);
}

function getActiveLayerDetails(layerGroups, activeLayers) {
    return layerGroups.flatMap((group) =>
        group.layers
            .filter((layer) => activeLayers.includes(layer.id))
            .map((layer) => ({ ...layer, category: group.category, organization: group.organization }))
    );
}
