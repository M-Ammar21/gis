<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DataImport extends Model
{
    protected $fillable = [
        'filename',
        'status',
        'summary',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'summary' => 'array',
        ];
    }
}
