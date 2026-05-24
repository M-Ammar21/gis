import { publicationStatuses } from '../data/adminDashboard';

export function createAdminFeature(feature, layerName) {
    return {
        id: feature.id,
        name: feature.name,
        category: feature.category,
        layer: layerName,
        status: feature.status,
        publication: feature.id === 'F-003' ? 'review' : feature.id === 'F-007' ? 'draft' : 'published',
        progress: feature.progress,
        updatedAt: feature.updatedAt,
        source: feature.source,
    };
}

export function calculateAdminStats(features) {
    return {
        total: features.length,
        published: features.filter((feature) => feature.publication === 'published').length,
        review: features.filter((feature) => feature.publication === 'review').length,
        draft: features.filter((feature) => feature.publication === 'draft').length,
    };
}

export function publicationBadge(publication) {
    return publicationStatuses[publication] ?? publicationStatuses.draft;
}
