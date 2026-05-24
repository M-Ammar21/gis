<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MapLayer extends Model
{
    protected $fillable = [
        'category_id',
        'data_import_id',
        'name',
        'slug',
        'geometry_type',
        'style_config',
        'legend_config',
        'metadata',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'style_config' => 'array',
            'legend_config' => 'array',
            'metadata' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(MapCategory::class, 'category_id');
    }

    public function features(): HasMany
    {
        return $this->hasMany(MapFeature::class, 'layer_id');
    }
}
