<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MapCategory;
use App\Models\MapFeature;
use Illuminate\Http\JsonResponse;

class MapConfigController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $categories = MapCategory::query()
            ->with(['layers' => fn ($query) => $query->where('is_active', true)->withCount('features')->orderBy('name')])
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'themes' => [
                ['id' => 'dampak', 'label' => 'Dampak'],
                ['id' => 'penanganan', 'label' => 'Penanganan'],
                ['id' => 'dukungan', 'label' => 'Dukungan'],
            ],
            'statuses' => collect(['selesai', 'proses', 'belum', 'fungsional', 'terbatas', 'terputus'])
                ->map(fn (string $status) => [
                    'id' => $status,
                    'label' => str($status)->replace('-', ' ')->headline()->toString(),
                ])
                ->values(),
            'categories' => $categories->map(fn (MapCategory $category) => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'theme' => $category->theme,
                'layers' => $category->layers->map(fn ($layer) => [
                    'id' => $layer->id,
                    'name' => $layer->name,
                    'slug' => $layer->slug,
                    'geometry_type' => $layer->geometry_type,
                    'count' => $layer->features_count,
                    'style' => $layer->style_config,
                    'legend' => $layer->legend_config,
                ])->values(),
            ])->values(),
            'updated_at' => MapFeature::query()->max('updated_at'),
        ]);
    }
}
