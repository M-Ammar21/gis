<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\MapFeatureFilters;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MapStatisticsController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $features = MapFeatureFilters::apply($request)->get();
        $total = $features->count();

        return response()->json([
            'data' => [
                'total' => $total,
                'complete' => $features->whereIn('status', ['selesai', 'fungsional'])->count(),
                'inProgress' => $features->whereIn('status', ['proses', 'terbatas'])->count(),
                'blocked' => $features->whereIn('status', ['belum', 'terputus'])->count(),
                'average' => $total > 0 ? (int) round($features->avg('progress')) : 0,
                'by_status' => $features->groupBy('status')->map->count(),
                'by_category' => $features
                    ->groupBy(fn ($feature) => $feature->layer?->category?->name ?? 'Tidak diketahui')
                    ->map->count(),
            ],
        ]);
    }
}
