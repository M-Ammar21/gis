import { layerCatalog, statusMeta } from '../data/mapConfig.jsx';
import { regions } from '../data/regions';

export function geometryLabel(geometry) {
    return {
        point: 'Point',
        line: 'LineString',
        polygon: 'Polygon',
    }[geometry];
}

export function layerName(layerId) {
    return layerCatalog.flatMap((group) => group.layers).find((layer) => layer.id === layerId)?.name ?? layerId;
}

export function districtName(districtId) {
    if (!districtId || districtId === 'all') {
        return regions.kabupaten.name;
    }

    return (
        regions.kecamatan.find((region) => region.id === districtId)?.name ??
        Object.values(regions.desa).flat().find((region) => region.id === districtId)?.name ??
        districtId
    );
}

export function coordinateText(feature) {
    if (feature.position) {
        return feature.position.map((value) => value.toFixed(4)).join(', ');
    }

    if (feature.path) {
        return `${feature.path.length} titik garis`;
    }

    return `${feature.polygon.length} titik area`;
}

const internalPropertyKeys = new Set(['description', 'import_id']);

const priorityPropertyKeys = [
    'NAMOBJ',
    'WADMKD',
    'WADMKC',
    'WADMKK',
    'WADMPR',
    'KDEPUM',
    'KDCPUM',
    'KDPKAB',
    'KDPPUM',
    'LUASWH',
    'Luas_CEA',
    'FCODE',
    'METADATA',
    'UUPP',
    'REMARK',
    'import_filename',
];

export function featureAttributeRows(feature, { limit = null } = {}) {
    const properties = feature?.properties ?? {};
    const rows = Object.entries(properties)
        .filter(([key, value]) => !internalPropertyKeys.has(key) && value !== null && value !== undefined && value !== '')
        .map(([key, value]) => ({
            key,
            label: attributeLabel(key),
            value: attributeValue(value),
            priority: priorityPropertyKeys.findIndex((priorityKey) => priorityKey.toLowerCase() === key.toLowerCase()),
        }))
        .sort((a, b) => {
            const priorityA = a.priority === -1 ? 999 : a.priority;
            const priorityB = b.priority === -1 ? 999 : b.priority;

            return priorityA - priorityB || a.label.localeCompare(b.label);
        })
        .map(({ priority, ...row }) => row);

    return limit ? rows.slice(0, limit) : rows;
}

export function attributeLabel(key) {
    const labels = {
        NAMOBJ: 'Nama Objek',
        WADMKD: 'Desa/Kelurahan',
        WADMKC: 'Kecamatan',
        WADMKK: 'Kabupaten/Kota',
        WADMPR: 'Provinsi',
        KDEPUM: 'Kode Desa',
        KDCPUM: 'Kode Kecamatan',
        KDPKAB: 'Kode Kabupaten',
        KDPPUM: 'Kode Provinsi',
        LUASWH: 'Luas Wilayah',
        Luas_CEA: 'Luas CEA',
        FCODE: 'Kode Fitur',
        METADATA: 'Metadata',
        UUPP: 'Dasar/Sumber',
        REMARK: 'Catatan',
        import_filename: 'File Import',
    };

    return labels[key] ?? key.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function attributeValue(value) {
    if (Array.isArray(value)) {
        return value.join(', ');
    }

    if (typeof value === 'object' && value !== null) {
        return JSON.stringify(value);
    }

    return String(value);
}

export function getVisibleLayerGroups(activeTheme, layerSearch) {
    const query = layerSearch.trim().toLowerCase();

    return layerCatalog
        .filter((group) => group.theme === activeTheme || group.theme === 'referensi')
        .map((group) => ({
            ...group,
            layers: group.layers.filter((layer) => `${group.category} ${group.organization ?? ''} ${layer.name}`.toLowerCase().includes(query)),
        }))
        .filter((group) => group.layers.length > 0);
}

export function getActiveLayerDetails(activeTheme, activeLayers) {
    return layerCatalog
        .filter((group) => group.theme === activeTheme || group.theme === 'referensi')
        .flatMap((group) =>
            group.layers
                .filter((layer) => activeLayers.includes(layer.id))
                .map((layer) => ({ ...layer, category: group.category, organization: group.organization }))
        );
}

export function filterFeatures(features, activeTheme, activeLayers, filters) {
    return features.filter((feature) => {
        const keyword = filters.keyword.trim().toLowerCase();
        const matchTheme = feature.theme === activeTheme || feature.theme === 'referensi';
        const matchLayer = activeLayers.includes(feature.layerId);
        const matchSubdistrict = filters.subdistrict === 'all' || feature.subdistrict === filters.subdistrict;
        const matchVillage = filters.village === 'all' || feature.village === filters.village;
        const matchCategory = filters.category === 'all' || feature.category === filters.category;
        const matchOrganization = filters.organization === 'all' || feature.organization === filters.organization;
        const matchStatus = filters.status === 'all' || feature.status === filters.status;
        const matchKeyword =
            keyword.length === 0 ||
            `${feature.name} ${feature.category} ${feature.organization} ${feature.description}`.toLowerCase().includes(keyword);

        return matchTheme && matchLayer && matchSubdistrict && matchVillage && matchCategory && matchOrganization && matchStatus && matchKeyword;
    });
}

export function calculateStats(features) {
    const operationalFeatures = features.filter((feature) => feature.theme !== 'referensi');
    const total = operationalFeatures.length;
    const complete = operationalFeatures.filter((feature) => feature.status === 'selesai' || feature.status === 'fungsional').length;
    const inProgress = operationalFeatures.filter((feature) => feature.status === 'proses' || feature.status === 'terbatas').length;
    const blocked = operationalFeatures.filter((feature) => feature.status === 'belum' || feature.status === 'terputus').length;
    const average = total ? Math.round(operationalFeatures.reduce((sum, feature) => sum + feature.progress, 0) / total) : 0;

    return { total, complete, inProgress, blocked, average };
}

export function getStatusMeta(status) {
    return statusMeta[status] ?? statusMeta.belum;
}

export function filterDatasets(datasets, filters) {
    const keyword = filters.keyword.trim().toLowerCase();

    return datasets.filter((dataset) => {
        const matchKeyword =
            keyword.length === 0 ||
            `${dataset.name} ${dataset.category} ${dataset.organization} ${dataset.description}`.toLowerCase().includes(keyword);
        const matchCategory = filters.category === 'all' || dataset.categoryId === filters.category;
        const matchOrganization = filters.organization === 'all' || dataset.organizationId === filters.organization;

        return matchKeyword && matchCategory && matchOrganization;
    });
}
