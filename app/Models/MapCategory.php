<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MapCategory extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'theme',
        'sort_order',
    ];

    public function layers(): HasMany
    {
        return $this->hasMany(MapLayer::class, 'category_id');
    }
}
