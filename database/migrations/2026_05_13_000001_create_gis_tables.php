<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('regions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('parent_id')->nullable()->constrained('regions')->nullOnDelete();
            $table->string('code')->unique();
            $table->string('name');
            $table->string('level');
            $table->json('geometry')->nullable();
            $table->timestamps();

            $table->index(['level', 'parent_id']);
        });

        Schema::create('map_categories', function (Blueprint $table): void {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('theme');
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();

            $table->index(['theme', 'sort_order']);
        });

        Schema::create('map_layers', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('category_id')->constrained('map_categories')->cascadeOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('geometry_type');
            $table->json('style_config')->nullable();
            $table->json('legend_config')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['category_id', 'is_active']);
            $table->index('geometry_type');
        });

        Schema::create('map_features', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('layer_id')->constrained('map_layers')->cascadeOnDelete();
            $table->foreignId('region_id')->nullable()->constrained('regions')->nullOnDelete();
            $table->string('name');
            $table->string('status')->index();
            $table->unsignedTinyInteger('progress')->default(0);
            $table->json('properties')->nullable();
            $table->json('geometry');
            $table->timestamp('published_at')->nullable()->index();
            $table->string('source')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['layer_id', 'status']);
            $table->index(['region_id', 'published_at']);
            $table->index(['layer_id', 'status', 'region_id']);
        });

        Schema::create('feature_media', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('feature_id')->constrained('map_features')->cascadeOnDelete();
            $table->string('type');
            $table->string('path');
            $table->string('caption')->nullable();
            $table->timestamps();
        });

        Schema::create('data_imports', function (Blueprint $table): void {
            $table->id();
            $table->string('filename');
            $table->string('status')->default('queued');
            $table->json('summary')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('audit_logs', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action');
            $table->string('entity_type');
            $table->unsignedBigInteger('entity_id')->nullable();
            $table->json('before')->nullable();
            $table->json('after')->nullable();
            $table->timestamps();

            $table->index(['entity_type', 'entity_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('data_imports');
        Schema::dropIfExists('feature_media');
        Schema::dropIfExists('map_features');
        Schema::dropIfExists('map_layers');
        Schema::dropIfExists('map_categories');
        Schema::dropIfExists('regions');
    }
};
