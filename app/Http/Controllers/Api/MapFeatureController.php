<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MapFeature;
use App\Support\MapFeatureFilters;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MapFeatureController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $features = MapFeatureFilters::apply($request)
            ->latest('updated_at')
            ->limit((int) $request->integer('limit', 500))
            ->get();

        return response()->json([
            'data' => $features->map(fn (MapFeature $feature) => $this->transform($feature))->values(),
            'meta' => [
                'count' => $features->count(),
                'limit' => (int) $request->integer('limit', 500),
            ],
        ]);
    }

    public function show(MapFeature $mapFeature): JsonResponse
    {
        abort_if($mapFeature->published_at === null, 404);

        $mapFeature->load(['layer.category', 'region.parent', 'media']);

        return response()->json([
            'data' => [
                ...$this->transform($mapFeature),
                'media' => $mapFeature->media->map(fn ($media) => [
                    'id' => $media->id,
                    'type' => $media->type,
                    'path' => $media->path,
                    'caption' => $media->caption,
                ])->values(),
            ],
        ]);
    }

    private function transform(MapFeature $feature): array
    {
        $geometry = $feature->geometry ?? [];

        return [
            'id' => $feature->id,
            'name' => $feature->name,
            'layerId' => $feature->layer?->slug,
            'layer' => $feature->layer?->name,
            'style' => $feature->layer?->style_config,
            'category' => $feature->layer?->category?->name,
            'theme' => $feature->layer?->category?->theme,
            'status' => $feature->status,
            'region' => $feature->region?->parent?->code ?? $feature->region?->code,
            'district' => $feature->region?->code,
            'position' => $geometry['position'] ?? null,
            'path' => $geometry['path'] ?? null,
            'polygon' => $geometry['polygon'] ?? null,
            'progress' => $feature->progress,
            'properties' => $feature->properties,
            'updatedAt' => $feature->updated_at?->translatedFormat('d F Y'),
            'source' => $feature->source,
            'description' => data_get($feature->properties, 'description'),
        ];
    }
}
