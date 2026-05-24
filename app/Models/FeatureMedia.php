<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FeatureMedia extends Model
{
    protected $fillable = [
        'feature_id',
        'type',
        'path',
        'caption',
    ];

    public function feature(): BelongsTo
    {
        return $this->belongsTo(MapFeature::class, 'feature_id');
    }
}
