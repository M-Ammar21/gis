<?php

namespace App\Support;

use App\Models\AuditLog;
use App\Models\DataImport;
use App\Models\MapCategory;
use App\Models\MapFeature;
use App\Models\MapLayer;
use App\Models\Region;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

class DataImportFeatureImporter
{
    public function import(DataImport $import): array
    {
        $summary = $import->summary ?? [];
        $features = $this->featuresFromSummary($summary);

        if ($features === []) {
            throw new RuntimeException('Tidak ada fitur yang bisa disimpan dari import ini.');
        }

        return DB::transaction(function () use ($features, $import): array {
            $created = 0;
            $skipped = 0;
            $layers = [];
            $layerByGeometry = [];

            foreach ($features as $feature) {
                $normalized = $this->normalizeFeature($feature);

                if ($normalized === null) {
                    $skipped++;
                    continue;
                }

                $layer = $layerByGeometry[$normalized['geometry_type']]
                    ??= $this->layerForImport($import, $normalized['geometry_type']);
                $layers[$layer->slug] = $layer->name;

                $mapFeature = MapFeature::query()->create([
                    'layer_id' => $layer->id,
                    'region_id' => $this->resolveRegionId($normalized['properties']),
                    'name' => $normalized['name'],
                    'status' => $normalized['status'],
                    'progress' => $normalized['progress'],
                    'properties' => [
                        ...$normalized['properties'],
                        'description' => $normalized['description'],
                        'import_id' => $import->id,
                        'import_filename' => $import->filename,
                    ],
                    'geometry' => $normalized['geometry'],
                    'published_at' => $normalized['published_at'],
                    'source' => $normalized['source'],
                    'updated_by' => $import->created_by,
                ]);

                AuditLog::query()->create([
                    'user_id' => $import->created_by,
                    'action' => 'imported',
                    'entity_type' => MapFeature::class,
                    'entity_id' => $mapFeature->id,
                    'after' => [
                        'import_id' => $import->id,
                        'name' => $mapFeature->name,
                        'layer' => $layer->slug,
                    ],
                ]);

                $created++;
            }

            return [
                'created' => $created,
                'skipped' => $skipped,
                'layers' => array_values($layers),
            ];
        });
    }

    private function featuresFromSummary(array $summary): array
    {
        $previewGeojson = data_get($summary, 'preview.geojson');

        if (is_array($previewGeojson)) {
            return $this->featuresFromGeojson($previewGeojson);
        }

        $files = collect($summary['files'] ?? []);
        $geojsonFile = $files->first(fn (array $file) => in_array($file['extension'] ?? '', ['geojson', 'json'], true));

        if ($geojsonFile) {
            $decoded = json_decode(Storage::disk('local')->get($geojsonFile['path']), true);

            if (json_last_error() !== JSON_ERROR_NONE || ! is_array($decoded)) {
                throw new RuntimeException('GeoJSON tidak valid saat proses penyimpanan.');
            }

            return $this->featuresFromGeojson($decoded);
        }

        $csvFile = $files->firstWhere('extension', 'csv');

        if ($csvFile) {
            return $this->featuresFromCsv(Storage::disk('local')->path($csvFile['path']));
        }

        return [];
    }

    private function featuresFromGeojson(array $geojson): array
    {
        return match ($geojson['type'] ?? null) {
            'FeatureCollection' => array_values($geojson['features'] ?? []),
            'Feature' => [$geojson],
            default => [],
        };
    }

    private function featuresFromCsv(string $path): array
    {
        $handle = fopen($path, 'r');

        if ($handle === false) {
            throw new RuntimeException('CSV tidak bisa dibaca saat proses penyimpanan.');
        }

        $headers = fgetcsv($handle) ?: [];
        $normalizedHeaders = array_map(fn (string $header) => Str::of($header)->lower()->trim()->toString(), $headers);
        $latitudeIndex = $this->firstHeaderIndex($normalizedHeaders, ['lat', 'latitude', 'y']);
        $longitudeIndex = $this->firstHeaderIndex($normalizedHeaders, ['lng', 'lon', 'longitude', 'x']);
        $features = [];

        if ($latitudeIndex === null || $longitudeIndex === null) {
            fclose($handle);

            return [];
        }

        while (($row = fgetcsv($handle)) !== false) {
            $properties = [];

            foreach ($headers as $index => $header) {
                $properties[$header] = $row[$index] ?? null;
            }

            $latitude = (float) str_replace(',', '.', (string) ($row[$latitudeIndex] ?? ''));
            $longitude = (float) str_replace(',', '.', (string) ($row[$longitudeIndex] ?? ''));

            if ($latitude === 0.0 && $longitude === 0.0) {
                continue;
            }

            $features[] = [
                'type' => 'Feature',
                'properties' => $properties,
                'geometry' => [
                    'type' => 'Point',
                    'coordinates' => [$longitude, $latitude],
                ],
            ];
        }

        fclose($handle);

        return $features;
    }

    private function firstHeaderIndex(array $headers, array $candidates): ?int
    {
        foreach ($candidates as $candidate) {
            $index = array_search($candidate, $headers, true);

            if ($index !== false) {
                return $index;
            }
        }

        return null;
    }

    private function normalizeFeature(array $feature): ?array
    {
        $properties = $feature['properties'] ?? [];
        $geometry = $feature['geometry'] ?? null;

        if (! is_array($geometry) || ! is_array($properties)) {
            return null;
        }

        $convertedGeometry = $this->convertGeometry($geometry);

        if ($convertedGeometry === null) {
            return null;
        }

        $name = $this->firstFilled($properties, ['name', 'nama', 'namobj', 'wadmkd', 'judul', 'title', 'lokasi', 'objectid'])
            ?? 'Import '.$this->humanGeometryType($geometry['type'] ?? 'Feature').' '.Str::upper(Str::random(5));
        $status = $this->normalizeStatus($this->firstFilled($properties, ['status', 'kondisi', 'state']));
        $progress = $this->normalizeProgress($this->firstFilled($properties, ['progress', 'progres', 'persen', 'percentage']));

        return [
            'name' => Str::limit((string) $name, 255, ''),
            'status' => $status,
            'progress' => $progress,
            'properties' => $properties,
            'geometry' => $convertedGeometry,
            'geometry_type' => $this->simpleGeometryType((string) ($geometry['type'] ?? '')),
            'description' => $this->firstFilled($properties, ['description', 'deskripsi', 'keterangan', 'catatan']) ?? 'Dibuat otomatis dari import data.',
            'source' => $this->firstFilled($properties, ['source', 'sumber', 'opd', 'organization']) ?? 'Import data',
            'published_at' => Carbon::now(),
        ];
    }

    private function convertGeometry(array $geometry): ?array
    {
        $type = $geometry['type'] ?? null;
        $coordinates = $geometry['coordinates'] ?? null;

        if (! is_array($coordinates)) {
            return null;
        }

        return match ($type) {
            'Point' => ['position' => $this->latLng($coordinates)],
            'MultiPoint' => ['position' => $this->latLng($coordinates[0] ?? [])],
            'LineString' => ['path' => $this->latLngPath($coordinates)],
            'MultiLineString' => ['path' => $this->latLngPath($coordinates[0] ?? [])],
            'Polygon' => ['polygon' => $this->latLngPath($coordinates[0] ?? [])],
            'MultiPolygon' => ['polygon' => $this->latLngPath($coordinates[0][0] ?? [])],
            default => null,
        };
    }

    private function latLng(array $coordinate): array
    {
        return [(float) ($coordinate[1] ?? 0), (float) ($coordinate[0] ?? 0)];
    }

    private function latLngPath(array $coordinates): array
    {
        return array_values(array_map(fn (array $coordinate) => $this->latLng($coordinate), $coordinates));
    }

    private function layerForImport(DataImport $import, string $geometryType): MapLayer
    {
        $category = MapCategory::query()->firstOrCreate(
            ['slug' => 'imported-data'],
            [
                'name' => 'Imported Data',
                'theme' => 'dukungan',
                'sort_order' => 90,
            ],
        );

        $datasetName = $this->datasetName($import);
        $name = $this->layerName($datasetName, $geometryType);
        $slug = $this->uniqueLayerSlug(Str::slug($name), $import->id);

        $style = $this->styleForImport($import);

        return MapLayer::query()->firstOrCreate(
            ['slug' => $slug],
            [
                'category_id' => $category->id,
                'data_import_id' => $import->id,
                'name' => $name,
                'geometry_type' => $geometryType,
                'style_config' => $style,
                'legend_config' => ['statuses' => ['selesai', 'proses', 'belum', 'fungsional', 'terbatas', 'terputus']],
                'metadata' => [
                    'dataset_name' => $datasetName,
                    'source_filename' => $import->filename,
                    'created_from' => 'import',
                    'style_source' => $style['source_file'] ?? null,
                    'style_format' => $style['source_format'] ?? null,
                ],
                'is_active' => true,
            ],
        );
    }

    private function styleForImport(DataImport $import): array
    {
        $files = collect(data_get($import->summary ?? [], 'files', []));
        $styleFile = $files->first(fn (array $file) => in_array($file['extension'] ?? '', ['sld', 'qml', 'lyrx', 'lyr'], true));

        if (! $styleFile || ! Storage::disk('local')->exists($styleFile['path'] ?? '')) {
            return ['weight' => 3];
        }

        $extension = $styleFile['extension'] ?? '';
        $content = Storage::disk('local')->get($styleFile['path']);
        $style = match ($extension) {
            'sld' => $this->styleFromSld($content),
            'qml' => $this->styleFromQml($content),
            'lyrx' => $this->styleFromLyrx($content),
            default => [],
        };

        return [
            'weight' => 3,
            ...$style,
            'source_file' => $styleFile['original_name'] ?? null,
            'source_format' => $extension,
        ];
    }

    private function styleFromSld(string $content): array
    {
        $style = [];

        foreach (['stroke' => 'color', 'fill' => 'fillColor', 'stroke-width' => 'weight', 'stroke-opacity' => 'opacity', 'fill-opacity' => 'fillOpacity'] as $parameter => $target) {
            if (preg_match('/<(?:sld:)?CssParameter[^>]+name=["\']'.preg_quote($parameter, '/').'["\'][^>]*>\s*([^<]+)\s*<\/(?:sld:)?CssParameter>/i', $content, $match)) {
                $style[$target] = in_array($target, ['weight', 'opacity', 'fillOpacity'], true) ? (float) $match[1] : trim($match[1]);
            }
        }

        return $style;
    }

    private function styleFromQml(string $content): array
    {
        $style = $this->simpleQmlStyle($content);

        if (! preg_match('/<renderer-v2\b[^>]*type=["\']categorizedSymbol["\'][^>]*attr=["\']([^"\']+)["\'][^>]*>/i', $content, $rendererMatch)) {
            return $style;
        }

        $attribute = html_entity_decode($rendererMatch[1], ENT_QUOTES | ENT_XML1);
        $symbolStyles = $this->qmlSymbolStyles($content);

        if ($symbolStyles === [] || ! preg_match('/<categories\b[^>]*>(.*?)<\/categories>/is', $content, $categoriesMatch)) {
            return $style;
        }

        $categories = [];

        preg_match_all('/<category\b([^>]*)\/?>/i', $categoriesMatch[1], $categoryMatches);

        foreach ($categoryMatches[1] as $attributes) {
            $symbol = $this->xmlAttribute($attributes, 'symbol');
            $value = $this->xmlAttribute($attributes, 'value');
            $label = $this->xmlAttribute($attributes, 'label');
            $key = $value !== null && $value !== '' ? $value : $label;

            if ($key === null || $key === '' || ! isset($symbolStyles[$symbol])) {
                continue;
            }

            $categories[$key] = $symbolStyles[$symbol];
        }

        if ($categories === []) {
            return $style;
        }

        $firstCategory = reset($categories) ?: [];

        return [
            ...$style,
            ...$firstCategory,
            'renderer' => 'categorized',
            'attribute' => $attribute,
            'categories' => $categories,
        ];
    }

    private function simpleQmlStyle(string $content): array
    {
        $style = [];
        $propertyMap = [
            'color' => 'fillColor',
            'outline_color' => 'color',
            'line_color' => 'color',
            'outline_width' => 'weight',
            'line_width' => 'weight',
        ];

        foreach ($propertyMap as $key => $target) {
            $value = $this->qmlProperty($content, $key);

            if ($value !== null) {
                $style[$target] = $target === 'weight' ? (float) $value : $this->normalizeColor($value);
            }
        }

        return $style;
    }

    private function qmlSymbolStyles(string $content): array
    {
        $styles = [];

        preg_match_all('/<symbol\b([^>]*)>(.*?)<\/symbol>/is', $content, $symbolMatches, PREG_SET_ORDER);

        foreach ($symbolMatches as $match) {
            $symbolName = $this->xmlAttribute($match[1], 'name');

            if ($symbolName === null || $symbolName === '') {
                continue;
            }

            $style = $this->simpleQmlStyle($match[2]);

            if ($style !== []) {
                $styles[$symbolName] = $style;
            }
        }

        return $styles;
    }

    private function qmlProperty(string $content, string $key): ?string
    {
        if (preg_match('/<Option\b(?=[^>]*\bname=["\']'.preg_quote($key, '/').'["\'])(?=[^>]*\bvalue=["\']([^"\']+)["\'])[^>]*>/i', $content, $match)) {
            return html_entity_decode($match[1], ENT_QUOTES | ENT_XML1);
        }

        if (preg_match('/<prop\b(?=[^>]*\bk=["\']'.preg_quote($key, '/').'["\'])(?=[^>]*\bv=["\']([^"\']+)["\'])[^>]*>/i', $content, $match)) {
            return html_entity_decode($match[1], ENT_QUOTES | ENT_XML1);
        }

        return null;
    }

    private function xmlAttribute(string $attributes, string $key): ?string
    {
        if (! preg_match('/\b'.preg_quote($key, '/').'=["\']([^"\']*)["\']/i', $attributes, $match)) {
            return null;
        }

        return html_entity_decode($match[1], ENT_QUOTES | ENT_XML1);
    }

    private function styleFromLyrx(string $content): array
    {
        $decoded = json_decode($content, true);

        if (! is_array($decoded)) {
            return [];
        }

        $colors = $this->findColorArrays($decoded);

        return [
            ...($colors[0] ?? null ? ['fillColor' => $this->rgbaArrayToHex($colors[0])] : []),
            ...($colors[1] ?? null ? ['color' => $this->rgbaArrayToHex($colors[1])] : []),
        ];
    }

    private function findColorArrays(array $value): array
    {
        $colors = [];

        foreach ($value as $key => $item) {
            if ($key === 'color' && is_array($item) && count($item) >= 3 && collect($item)->take(3)->every(fn ($channel) => is_numeric($channel))) {
                $colors[] = array_values($item);
                continue;
            }

            if (is_array($item)) {
                $colors = [...$colors, ...$this->findColorArrays($item)];
            }
        }

        return $colors;
    }

    private function normalizeColor(string $value): string
    {
        $parts = array_map('trim', explode(',', $value));

        if (count($parts) >= 3 && collect($parts)->take(3)->every(fn ($channel) => is_numeric($channel))) {
            return $this->rgbaArrayToHex($parts);
        }

        return $value;
    }

    private function rgbaArrayToHex(array $channels): string
    {
        return sprintf(
            '#%02x%02x%02x',
            max(0, min(255, (int) $channels[0])),
            max(0, min(255, (int) $channels[1])),
            max(0, min(255, (int) $channels[2])),
        );
    }

    private function datasetName(DataImport $import): string
    {
        $files = collect(data_get($import->summary ?? [], 'files', []));
        $preferredFile = $files->first(fn (array $file) => ($file['extension'] ?? '') === 'shp')
            ?? $files->first(fn (array $file) => in_array($file['extension'] ?? '', ['geojson', 'json', 'csv'], true));

        $filename = $preferredFile['original_name'] ?? $import->filename;
        $filename = pathinfo($filename, PATHINFO_FILENAME) ?: $filename;

        return Str::of($filename)
            ->replace(['-', '_'], ' ')
            ->squish()
            ->title()
            ->toString();
    }

    private function layerName(string $datasetName, string $geometryType): string
    {
        return $datasetName;
    }

    private function uniqueLayerSlug(string $baseSlug, int $importId): string
    {
        $slug = $baseSlug;
        $counter = 2;

        if (MapLayer::query()->where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-import-{$importId}";
        }

        while (MapLayer::query()->where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-import-{$importId}-{$counter}";
            $counter++;
        }

        return $slug;
    }

    private function resolveRegionId(array $properties): ?int
    {
        $candidate = $this->firstFilled($properties, ['region', 'district', 'kecamatan', 'kabupaten', 'kode_wilayah', 'kode']);

        if (! $candidate) {
            return null;
        }

        $normalized = Str::of((string) $candidate)->lower()->trim()->toString();

        return Region::query()
            ->whereRaw('lower(code) = ?', [$normalized])
            ->orWhereRaw('lower(name) = ?', [$normalized])
            ->value('id');
    }

    private function firstFilled(array $properties, array $keys): mixed
    {
        $lookup = collect($properties)
            ->mapWithKeys(fn ($value, $key) => [Str::of((string) $key)->lower()->trim()->toString() => $value]);

        foreach ($keys as $key) {
            $value = $lookup->get($key);

            if ($value !== null && $value !== '') {
                return $value;
            }
        }

        return null;
    }

    private function normalizeStatus(mixed $status): string
    {
        $value = Str::of((string) $status)->lower()->trim()->replace(' ', '-')->toString();

        return in_array($value, ['selesai', 'proses', 'belum', 'fungsional', 'terbatas', 'terputus'], true)
            ? $value
            : 'proses';
    }

    private function normalizeProgress(mixed $progress): int
    {
        if ($progress === null || $progress === '') {
            return 0;
        }

        return max(0, min(100, (int) $progress));
    }

    private function simpleGeometryType(string $geometryType): string
    {
        return match ($geometryType) {
            'Point', 'MultiPoint' => 'point',
            'LineString', 'MultiLineString' => 'line',
            'Polygon', 'MultiPolygon' => 'polygon',
            default => 'point',
        };
    }

    private function humanGeometryType(string $geometryType): string
    {
        return match ($geometryType) {
            'point' => 'Point',
            'line' => 'Line',
            'polygon' => 'Polygon',
            default => Str::headline($geometryType)->toString(),
        };
    }
}
