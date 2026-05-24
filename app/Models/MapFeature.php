<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MapFeature extends Model
{
    protected $fillable = [
        'layer_id',
        'region_id',
        'name',
        'status',
        'progress',
        'properties',
        'geometry',
        'published_at',
        'source',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'properties' => 'array',
            'geometry' => 'array',
            'published_at' => 'datetime',
            'progress' => 'integer',
        ];
    }

    public function layer(): BelongsTo
    {
        return $this->belongsTo(MapLayer::class, 'layer_id');
    }

    public function region(): BelongsTo
    {
        return $this->belongsTo(Region::class, 'region_id');
    }

    public function media(): HasMany
    {
        return $this->hasMany(FeatureMedia::class, 'feature_id');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->whereNotNull('published_at');
    }
}
