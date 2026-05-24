<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('map_layers', function (Blueprint $table): void {
            $table->foreignId('data_import_id')->nullable()->after('category_id')->constrained('data_imports')->nullOnDelete();
            $table->json('metadata')->nullable()->after('legend_config');

            $table->index('data_import_id');
        });
    }

    public function down(): void
    {
        Schema::table('map_layers', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('data_import_id');
            $table->dropColumn('metadata');
        });
    }
};
