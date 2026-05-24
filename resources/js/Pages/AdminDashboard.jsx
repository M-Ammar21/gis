import { Head } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ActivityLog from '../Components/AdminDashboard/ActivityLog';
import AdminOverview from '../Components/AdminDashboard/AdminOverview';
import AdminShell from '../Components/AdminDashboard/AdminShell';
import AdminStatCards from '../Components/AdminDashboard/AdminStatCards';
import AdminToolbar from '../Components/AdminDashboard/AdminToolbar';
import DatasetManager from '../Components/AdminDashboard/DatasetManager';
import FeatureFormDrawer from '../Components/AdminDashboard/FeatureFormDrawer';
import FeatureTable from '../Components/AdminDashboard/FeatureTable';
import ImportPanel from '../Components/AdminDashboard/ImportPanel';
import SpatialLayerExplorer from '../Components/AdminDashboard/SpatialLayerExplorer';
import ShapefileFileGuide from '../Components/AdminDashboard/ShapefileFileGuide';
import { calculateAdminStats } from '../utils/adminDashboard';

export default function AdminDashboard() {
    const [activeSection, setActiveSection] = useState('dashboard');
    const [features, setFeatures] = useState([]);
    const [serverStats, setServerStats] = useState(null);
    const [activity, setActivity] = useState([]);
    const [layerGroups, setLayerGroups] = useState([]);
    const [isLoadingFeatures, setIsLoadingFeatures] = useState(true);
    const [isLoadingActivity, setIsLoadingActivity] = useState(true);
    const [isLoadingLayers, setIsLoadingLayers] = useState(true);
    const [keyword, setKeyword] = useState('');
    const [publication, setPublication] = useState('all');
    const [selectedLayer, setSelectedLayer] = useState('all');
    const [editingFeature, setEditingFeature] = useState(null);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const importPanelRef = useRef(null);

    const loadFeatures = useCallback(async (signal) => {
        setIsLoadingFeatures(true);

        const params = new URLSearchParams({
            limit: '100',
            publication,
        });

        if (selectedLayer !== 'all') {
            params.set('layer', selectedLayer);
        }

        if (keyword.trim()) {
            params.set('keyword', keyword.trim());
        }

        try {
            const response = await fetch(`/api/admin/features?${params.toString()}`, {
                headers: {
                    Accept: 'application/json',
                },
                signal,
            });
            const payload = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(payload.message ?? 'Data spasial belum bisa dimuat.');
            }

            setFeatures(payload.data ?? []);
            setServerStats(payload.stats ?? null);
        } finally {
            setIsLoadingFeatures(false);
        }
    }, [keyword, publication, selectedLayer]);

    const loadLayers = useCallback(async (signal) => {
        setIsLoadingLayers(true);

        try {
            const response = await fetch('/api/admin/layers', {
                headers: {
                    Accept: 'application/json',
                },
                signal,
            });
            const payload = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(payload.message ?? 'Layer belum bisa dimuat.');
            }

            setLayerGroups(payload.data ?? []);
        } finally {
            setIsLoadingLayers(false);
        }
    }, []);

    const loadActivity = useCallback(async (signal) => {
        setIsLoadingActivity(true);

        try {
            const response = await fetch('/api/admin/activity', {
                headers: {
                    Accept: 'application/json',
                },
                signal,
            });
            const payload = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(payload.message ?? 'Aktivitas belum bisa dimuat.');
            }

            setActivity(payload.data ?? []);
        } finally {
            setIsLoadingActivity(false);
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        const timer = window.setTimeout(() => {
            loadFeatures(controller.signal).catch((error) => {
                if (error.name !== 'AbortError') {
                    setFeatures([]);
                }
            });
        }, 250);

        return () => {
            controller.abort();
            window.clearTimeout(timer);
        };
    }, [loadFeatures]);

    useEffect(() => {
        const controller = new AbortController();

        loadActivity(controller.signal).catch((error) => {
            if (error.name !== 'AbortError') {
                setActivity([]);
            }
        });

        return () => controller.abort();
    }, [loadActivity]);

    useEffect(() => {
        const controller = new AbortController();

        loadLayers(controller.signal).catch((error) => {
            if (error.name !== 'AbortError') {
                setLayerGroups([]);
            }
        });

        return () => controller.abort();
    }, [loadLayers]);

    const stats = useMemo(() => serverStats ?? calculateAdminStats(features), [features, serverStats]);

    const openCreateForm = () => {
        setEditingFeature(null);
        setIsFormOpen(true);
    };

    const openEditForm = (feature) => {
        setEditingFeature(feature);
        setIsFormOpen(true);
    };

    const saveFeature = (payload) => {
        setFeatures((current) => {
            const exists = current.some((feature) => feature.id === payload.id);

            if (exists) {
                return current.map((feature) => (feature.id === payload.id ? payload : feature));
            }

            return [payload, ...current];
        });
        setIsFormOpen(false);
        setEditingFeature(null);
    };

    const openImportPanel = () => {
        setActiveSection('datasets');
        window.setTimeout(() => {
            importPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 50);
    };

    return (
        <>
            <Head title="Admin Dashboard" />
            <AdminShell activeSection={activeSection} onSectionChange={setActiveSection}>
                {activeSection === 'dashboard' && (
                    <div className="grid gap-4 2xl:grid-cols-[minmax(0,1fr)_320px]">
                        <AdminOverview
                            isLoadingFeatures={isLoadingFeatures}
                            isLoadingLayers={isLoadingLayers}
                            layerGroups={layerGroups}
                            stats={stats}
                        />
                        <ActivityLog activities={activity} isLoading={isLoadingActivity} />
                    </div>
                )}

                {activeSection === 'datasets' && (
                    <div className="space-y-4">
                        <DatasetManager
                            layerGroups={layerGroups}
                            onOpenImport={openImportPanel}
                            onOpenLayer={(layerSlug) => {
                                setSelectedLayer(layerSlug);
                                setActiveSection('geodata');
                            }}
                        />
                        <ShapefileFileGuide />
                        <div ref={importPanelRef}>
                            <ImportPanel />
                        </div>
                    </div>
                )}

                {activeSection === 'geodata' && (
                    <div className="space-y-4">
                        <AdminStatCards isLoading={isLoadingFeatures} stats={stats} />
                        <AdminToolbar
                            keyword={keyword}
                            publication={publication}
                            onAdd={openCreateForm}
                            onImport={openImportPanel}
                            onKeywordChange={setKeyword}
                            onPublicationChange={setPublication}
                        />
                        <SpatialLayerExplorer
                            isLoading={isLoadingLayers}
                            layerGroups={layerGroups}
                            selectedLayer={selectedLayer}
                            onSelectLayer={setSelectedLayer}
                        />
                        <div className="grid gap-4 2xl:grid-cols-[minmax(0,1fr)_320px]">
                            <FeatureTable features={features} isLoading={isLoadingFeatures} onEdit={openEditForm} />
                            <ActivityLog activities={activity} isLoading={isLoadingActivity} />
                        </div>
                    </div>
                )}

            </AdminShell>

            {isFormOpen && <FeatureFormDrawer feature={editingFeature} onClose={() => setIsFormOpen(false)} onSave={saveFeature} />}
        </>
    );
}
