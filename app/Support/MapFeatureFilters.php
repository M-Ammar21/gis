<?php

namespace App\Support;

use App\Models\MapFeature;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

class MapFeatureFilters
{
    public static function apply(Request $request): Builder
    {
        $query = MapFeature::query()
            ->published()
            ->with(['layer.category', 'region.parent']);

        if ($theme = $request->string('theme')->toString()) {
            $query->whereHas('layer.category', fn (Builder $builder) => $builder->where('theme', $theme));
        }

        $layers = collect(explode(',', $request->string('layers')->toString()))
            ->map(fn (string $layer) => trim($layer))
            ->filter()
            ->values();

        if ($layers->isNotEmpty()) {
            $query->whereHas('layer', fn (Builder $builder) => $builder->whereIn('slug', $layers));
        }

        if (($status = $request->string('status')->toString()) && $status !== 'all') {
            $query->where('status', $status);
        }

        if (($keyword = $request->string('keyword')->toString()) !== '') {
            $query->where(function (Builder $builder) use ($keyword): void {
                $builder
                    ->where('name', 'like', "%{$keyword}%")
                    ->orWhere('source', 'like', "%{$keyword}%")
                    ->orWhereHas('layer', fn (Builder $layer) => $layer->where('name', 'like', "%{$keyword}%"))
                    ->orWhereHas('layer.category', fn (Builder $category) => $category->where('name', 'like', "%{$keyword}%"));
            });
        }

        if (($district = $request->string('district')->toString()) && $district !== 'all') {
            $query->whereHas('region', fn (Builder $region) => $region->where('code', $district));
        } elseif (($province = $request->string('province')->toString()) && $province !== 'all') {
            $query->whereHas('region', function (Builder $region) use ($province): void {
                $region
                    ->where('code', $province)
                    ->orWhereHas('parent', fn (Builder $parent) => $parent->where('code', $province));
            });
        }

        return $query;
    }
}
