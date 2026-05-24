<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Region;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RegionController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $query = Region::query()->orderBy('name');

        if ($level = $request->string('level')->toString()) {
            $query->where('level', $level);
        }

        if ($parent = $request->string('parent')->toString()) {
            $query->whereHas('parent', fn ($builder) => $builder->where('code', $parent));
        }

        return response()->json([
            'data' => $query->get()->map(fn (Region $region) => [
                'id' => $region->id,
                'parent_id' => $region->parent_id,
                'code' => $region->code,
                'name' => $region->name,
                'level' => $region->level,
            ])->values(),
        ]);
    }
}
