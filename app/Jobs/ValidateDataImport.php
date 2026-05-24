<?php

namespace App\Jobs;

use App\Models\DataImport;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Throwable;
use ZipArchive;

class ValidateDataImport implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public DataImport $import,
    ) {}

    public function handle(): void
    {
        $this->import->update(['status' => 'validating']);

        try {
            $summary = $this->import->summary ?? [];
            $files = collect($summary['files'] ?? []);

            if ($files->isEmpty()) {
                throw new RuntimeException('Tidak ada file yang tersimpan untuk divalidasi.');
            }

            $validation = $this->validateFiles($files->all());

            $status = empty($validation['errors']) ? $validation['status'] : 'failed';
            $summary = [
                ...$summary,
                'validation' => $validation,
            ];

            $this->import->update([
                'status' => $status,
                'summary' => $summary,
            ]);
        } catch (Throwable $exception) {
            $this->import->update([
                'status' => 'failed',
                'summary' => [
                    ...($this->import->summary ?? []),
                    'validation' => [
                        'status' => 'failed',
                        'errors' => [$exception->getMessage()],
                        'warnings' => [],
                    ],
                ],
            ]);

            throw $exception;
        }
    }

    private function validateFiles(array $files): array
    {
        $extensions = collect($files)->pluck('extension')->filter()->values()->all();

        if (in_array('csv', $extensions, true)) {
            return $this->validateCsv($this->firstPathByExtension($files, 'csv'));
        }

        if (array_intersect($extensions, ['geojson', 'json'])) {
            return $this->validateGeojson($this->firstPathByExtension($files, 'geojson') ?? $this->firstPathByExtension($files, 'json'));
        }

        if (in_array('zip', $extensions, true)) {
            return $this->validateZip($this->firstPathByExtension($files, 'zip'));
        }

        if (in_array('rar', $extensions, true)) {
            return [
                'status' => 'needs_review',
                'errors' => [],
                'warnings' => ['RAR sudah tersimpan, tetapi ekstraksi RAR belum tersedia di backend ini. Validasi perlu dilanjutkan manual atau dengan extractor server.'],
                'file_count' => count($files),
            ];
        }

        if (in_array('shp', $extensions, true)) {
            return $this->validateShapefileParts($extensions, count($files));
        }

        return [
            'status' => 'failed',
            'errors' => ['Format file belum dikenali.'],
            'warnings' => [],
        ];
    }

    private function validateCsv(?string $path): array
    {
        $absolutePath = $this->absolutePath($path);
        $handle = fopen($absolutePath, 'r');

        if ($handle === false) {
            throw new RuntimeException('CSV tidak bisa dibaca.');
        }

        $headers = fgetcsv($handle) ?: [];
        $normalizedHeaders = array_map(fn (string $header) => str($header)->lower()->trim()->toString(), $headers);
        $coordinateColumns = ['lat', 'latitude', 'y', 'lng', 'lon', 'longitude', 'x'];
        $hasCoordinate = count(array_intersect($normalizedHeaders, $coordinateColumns)) >= 2;
        $rowCount = 0;

        while (fgetcsv($handle) !== false) {
            $rowCount++;
        }

        fclose($handle);

        return [
            'status' => $hasCoordinate ? 'validated' : 'failed',
            'errors' => $hasCoordinate ? [] : ['CSV harus punya minimal dua kolom koordinat, misalnya latitude dan longitude.'],
            'warnings' => [],
            'row_count' => $rowCount,
            'columns' => $headers,
        ];
    }

    private function validateGeojson(?string $path): array
    {
        $content = Storage::disk('local')->get($this->assertPath($path));
        $decoded = json_decode($content, true);

        if (json_last_error() !== JSON_ERROR_NONE || ! is_array($decoded)) {
            return [
                'status' => 'failed',
                'errors' => ['GeoJSON tidak valid: '.json_last_error_msg()],
                'warnings' => [],
            ];
        }

        $features = match ($decoded['type'] ?? null) {
            'FeatureCollection' => $decoded['features'] ?? [],
            'Feature' => [$decoded],
            default => [],
        };

        if ($features === []) {
            return [
                'status' => 'failed',
                'errors' => ['GeoJSON harus berupa FeatureCollection atau Feature.'],
                'warnings' => [],
            ];
        }

        $geometryTypes = collect($features)
            ->map(fn (array $feature) => data_get($feature, 'geometry.type'))
            ->filter()
            ->unique()
            ->values()
            ->all();

        return [
            'status' => empty($geometryTypes) ? 'failed' : 'validated',
            'errors' => empty($geometryTypes) ? ['Tidak ada geometry yang valid di GeoJSON.'] : [],
            'warnings' => [],
            'feature_count' => count($features),
            'geometry_types' => $geometryTypes,
        ];
    }

    private function validateZip(?string $path): array
    {
        $absolutePath = $this->absolutePath($path);

        if (! class_exists(ZipArchive::class)) {
            return [
                'status' => 'needs_review',
                'errors' => [],
                'warnings' => ['Ekstensi PHP ZipArchive belum aktif, jadi isi ZIP belum bisa diperiksa otomatis.'],
            ];
        }

        $zip = new ZipArchive;

        if ($zip->open($absolutePath) !== true) {
            return [
                'status' => 'failed',
                'errors' => ['ZIP tidak bisa dibuka.'],
                'warnings' => [],
            ];
        }

        $extensions = [];

        for ($index = 0; $index < $zip->numFiles; $index++) {
            $name = $zip->getNameIndex($index);
            $extensions[] = strtolower(pathinfo($name, PATHINFO_EXTENSION));
        }

        $zip->close();

        return $this->validateShapefileParts($extensions, count(array_filter($extensions)));
    }

    private function validateShapefileParts(array $extensions, int $fileCount): array
    {
        $missingRequired = collect(['shp', 'dbf'])
            ->reject(fn (string $extension) => in_array($extension, $extensions, true))
            ->values()
            ->all();
        $missingRecommended = collect(['shx', 'prj'])
            ->reject(fn (string $extension) => in_array($extension, $extensions, true))
            ->values()
            ->all();

        return [
            'status' => empty($missingRequired) ? 'validated' : 'failed',
            'errors' => collect($missingRequired)->map(fn (string $extension) => "File .{$extension} wajib ada untuk Shapefile.")->all(),
            'warnings' => collect($missingRecommended)->map(fn (string $extension) => "File .{$extension} disarankan untuk validasi Shapefile yang lebih aman.")->all(),
            'file_count' => $fileCount,
        ];
    }

    private function firstPathByExtension(array $files, string $extension): ?string
    {
        return collect($files)->firstWhere('extension', $extension)['path'] ?? null;
    }

    private function absolutePath(?string $path): string
    {
        return Storage::disk('local')->path($this->assertPath($path));
    }

    private function assertPath(?string $path): string
    {
        if (! $path || ! Storage::disk('local')->exists($path)) {
            throw new RuntimeException('File import tidak ditemukan di storage.');
        }

        return $path;
    }
}
