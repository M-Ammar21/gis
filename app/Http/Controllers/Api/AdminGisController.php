<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\MapCategory;
use App\Models\MapFeature;
use App\Models\MapLayer;
use App\Models\DataImport;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminGisController extends Controller
{
    public function features(Request $request): JsonResponse
    {
        $query = MapFeature::query()
            ->with(['layer.category', 'region.parent'])
            ->latest('updated_at');

        if (($keyword = $request->string('keyword')->trim()->toString()) !== '') {
            $query->where(function (Builder $builder) use ($keyword): void {
                $builder
                    ->where('name', 'like', "%{$keyword}%")
                    ->orWhere('source', 'like', "%{$keyword}%")
                    ->orWhereHas('layer', fn (Builder $layer) => $layer->where('name', 'like', "%{$keyword}%"))
                    ->orWhereHas('layer.category', fn (Builder $category) => $category->where('name', 'like', "%{$keyword}%"));
            });
        }

        if (($publication = $request->string('publication')->toString()) && $publication !== 'all') {
            match ($publication) {
                'published' => $query->whereNotNull('published_at'),
                'draft' => $query->whereNull('published_at'),
                default => null,
            };
        }

        if (($layer = $request->string('layer')->toString()) && $layer !== 'all') {
            $query->whereHas('layer', function (Builder $builder) use ($layer): void {
                $builder
                    ->where('slug', $layer)
                    ->orWhere('id', (int) $layer);
            });
        }

        $features = $query
            ->limit(min((int) $request->integer('limit', 100), 200))
            ->get();

        $stats = MapFeature::query()
            ->selectRaw('COUNT(*) as total')
            ->selectRaw('SUM(CASE WHEN published_at IS NOT NULL THEN 1 ELSE 0 END) as published')
            ->selectRaw('SUM(CASE WHEN published_at IS NULL THEN 1 ELSE 0 END) as draft')
            ->first();

        return response()->json([
            'data' => $features->map(fn (MapFeature $feature) => $this->transformFeature($feature))->values(),
            'stats' => [
                'total' => (int) ($stats->total ?? 0),
                'layers' => MapLayer::query()->count(),
                'datasets' => DataImport::query()->where('status', 'imported')->count(),
                'published' => (int) ($stats->published ?? 0),
                'review' => 0,
                'draft' => (int) ($stats->draft ?? 0),
            ],
            'meta' => [
                'count' => $features->count(),
                'limit' => min((int) $request->integer('limit', 100), 200),
            ],
        ]);
    }

    public function layers(): JsonResponse
    {
        $categories = MapCategory::query()
            ->with(['layers' => fn ($query) => $query
                ->withCount([
                    'features',
                    'features as published_features_count' => fn (Builder $builder) => $builder->whereNotNull('published_at'),
                    'features as draft_features_count' => fn (Builder $builder) => $builder->whereNull('published_at'),
                ])
                ->orderBy('name')])
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'data' => $categories->map(fn (MapCategory $category) => [
                'id' => $category->id,
                'category' => $category->name,
                'theme' => $category->theme,
                'layers' => $category->layers->map(fn ($layer) => [
                    'id' => $layer->id,
                    'slug' => $layer->slug,
                    'name' => $layer->name,
                    'geometry' => $layer->geometry_type,
                    'count' => $layer->features_count,
                    'published' => $layer->published_features_count,
                    'draft' => $layer->draft_features_count,
                    'active' => $layer->is_active,
                    'updatedAt' => $layer->updated_at?->translatedFormat('d F Y H:i'),
                    'dataset' => data_get($layer->metadata, 'dataset_name'),
                    'source' => data_get($layer->metadata, 'source_filename'),
                ])->values(),
            ])->values(),
        ]);
    }

    public function updateLayer(Request $request, MapLayer $mapLayer): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'is_active' => ['sometimes', 'required', 'boolean'],
        ]);

        $mapLayer->update($validated);

        return response()->json([
            'data' => [
                'id' => $mapLayer->id,
                'slug' => $mapLayer->slug,
                'name' => $mapLayer->name,
                'geometry' => $mapLayer->geometry_type,
                'active' => $mapLayer->is_active,
                'updatedAt' => $mapLayer->updated_at?->translatedFormat('d F Y H:i'),
            ],
        ]);
    }

    public function activity(): JsonResponse
    {
        $logs = AuditLog::query()
            ->latest()
            ->limit(10)
            ->get();

        return response()->json([
            'data' => $logs->map(fn (AuditLog $log) => [
                'id' => $log->id,
                'title' => str($log->action)->headline()->toString().' '.class_basename($log->entity_type),
                'actor' => $log->user_id ? 'User #'.$log->user_id : 'Sistem',
                'time' => $log->created_at?->translatedFormat('d F Y H:i'),
            ])->values(),
        ]);
    }

    private function transformFeature(MapFeature $feature): array
    {
        return [
            'id' => 'F-'.$feature->id,
            'databaseId' => $feature->id,
            'name' => $feature->name,
            'category' => $feature->layer?->category?->name ?? '-',
            'layer' => $feature->layer?->name ?? '-',
            'status' => $feature->status,
            'publication' => $feature->published_at ? 'published' : 'draft',
            'progress' => $feature->progress,
            'updatedAt' => $feature->updated_at?->translatedFormat('d F Y H:i'),
            'source' => $feature->source,
        ];
    }
}
