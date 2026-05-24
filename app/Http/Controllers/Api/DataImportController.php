<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\ValidateDataImport;
use App\Models\DataImport;
use App\Support\DataImportFeatureImporter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class DataImportController extends Controller
{
    private const ALLOWED_EXTENSIONS = [
        'zip',
        'rar',
        'shp',
        'shx',
        'dbf',
        'prj',
        'cpg',
        'sbn',
        'sbx',
        'geojson',
        'json',
        'csv',
        'qml',
        'sld',
        'lyr',
        'lyrx',
    ];

    public function index(): JsonResponse
    {
        $imports = DataImport::query()
            ->latest()
            ->limit(25)
            ->get();

        return response()->json([
            'data' => $imports->map(fn (DataImport $import) => $this->transform($import))->values(),
        ]);
    }

    public function show(DataImport $import): JsonResponse
    {
        return response()->json([
            'data' => $this->transform($import, includeDetail: true),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'files' => ['required', 'array', 'min:1', 'max:12'],
            'files.*' => ['required', 'file', 'max:51200'],
            'preview_feature_count' => ['nullable', 'integer', 'min:0'],
            'preview_geometry_types' => ['nullable', 'string', 'max:255'],
            'preview_geojson' => ['nullable', 'json'],
        ]);

        $files = collect($validated['files']);
        $unsupported = $files
            ->map(fn (UploadedFile $file) => strtolower($file->getClientOriginalExtension()))
            ->reject(fn (string $extension) => in_array($extension, self::ALLOWED_EXTENSIONS, true))
            ->unique()
            ->values();

        if ($unsupported->isNotEmpty()) {
            return response()->json([
                'message' => 'Ada format file yang belum didukung.',
                'errors' => [
                    'files' => ['Format tidak didukung: .'.$unsupported->join(', .')],
                ],
            ], 422);
        }

        $primaryFile = $this->primaryDatasetFile($files);
        $import = DataImport::query()->create([
            'filename' => $primaryFile->getClientOriginalName(),
            'status' => 'queued',
            'created_by' => $request->user()?->id,
            'summary' => [
                'files' => [],
                'preview' => [
                    'feature_count' => $request->integer('preview_feature_count'),
                    'geometry_types' => $request->string('preview_geometry_types')->toString() ?: null,
                    'geojson' => $request->filled('preview_geojson') ? json_decode($request->string('preview_geojson')->toString(), true) : null,
                ],
                'validation' => null,
                'import' => null,
            ],
        ]);

        $storedFiles = $files->map(function (UploadedFile $file) use ($import): array {
            $extension = strtolower($file->getClientOriginalExtension());
            $storedName = Str::uuid()->toString().'.'.$extension;
            $path = $file->storeAs("imports/{$import->id}", $storedName, 'local');

            return [
                'original_name' => $file->getClientOriginalName(),
                'extension' => $extension,
                'size' => $file->getSize(),
                'path' => $path,
            ];
        })->values()->all();

        $import->update([
            'summary' => [
                ...($import->summary ?? []),
                'files' => $storedFiles,
            ],
        ]);

        ValidateDataImport::dispatch($import);

        return response()->json([
            'data' => $this->transform($import->fresh()),
        ], 201);
    }

    public function approve(Request $request, DataImport $import, DataImportFeatureImporter $featureImporter): JsonResponse
    {
        if ($import->status !== 'validated') {
            return response()->json([
                'message' => 'Import hanya bisa disetujui setelah status valid.',
            ], 422);
        }

        $request->validate([
            'preview_geojson' => ['nullable', 'json'],
        ]);

        $summary = $import->summary ?? [];

        if (! data_get($summary, 'preview.geojson') && $request->filled('preview_geojson')) {
            data_set($summary, 'preview.geojson', json_decode($request->string('preview_geojson')->toString(), true));
            $import->forceFill(['summary' => $summary]);
        }

        try {
            $result = $featureImporter->import($import);
        } catch (\RuntimeException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
            ], 422);
        }

        $import->update([
            'status' => 'imported',
            'summary' => [
                ...$summary,
                'import' => [
                    ...$result,
                    'approved_at' => now()->toISOString(),
                    'completed_at' => now()->toISOString(),
                ],
                'review' => [
                    'status' => 'approved',
                    'reviewed_at' => now()->toISOString(),
                ],
            ],
        ]);

        return response()->json([
            'data' => $this->transform($import->fresh(), includeDetail: true),
        ]);
    }

    public function reject(DataImport $import): JsonResponse
    {
        if (! in_array($import->status, ['validated', 'needs_review'], true)) {
            return response()->json([
                'message' => 'Import ini belum bisa ditolak dari tahap review.',
            ], 422);
        }

        $summary = $import->summary ?? [];

        $import->update([
            'status' => 'rejected',
            'summary' => [
                ...$summary,
                'review' => [
                    'status' => 'rejected',
                    'reviewed_at' => now()->toISOString(),
                ],
            ],
        ]);

        return response()->json([
            'data' => $this->transform($import->fresh(), includeDetail: true),
        ]);
    }

    public function file(DataImport $import, int $index)
    {
        $file = collect(data_get($import->summary ?? [], 'files', []))->values()->get($index);

        abort_if(! $file || ! Storage::disk('local')->exists($file['path'] ?? ''), 404);

        return response()->file(Storage::disk('local')->path($file['path']), [
            'Content-Type' => 'application/octet-stream',
        ]);
    }

    private function transform(DataImport $import, bool $includeDetail = false): array
    {
        $summary = $includeDetail ? $this->ensurePreviewGeojson($import->summary ?? []) : ($import->summary ?? []);
        $files = collect($summary['files'] ?? []);
        $summary = $this->formatSummary($summary, $import, $includeDetail);

        return [
            'id' => $import->id,
            'code' => 'IMP-'.str_pad((string) $import->id, 4, '0', STR_PAD_LEFT),
            'file' => $this->displayFilename($import, $files),
            'type' => $this->detectType($files->pluck('extension')->all()),
            'status' => $import->status,
            'status_label' => str($import->status)->replace('_', ' ')->headline()->toString(),
            'rows' => data_get($summary, 'validation.row_count')
                ?? data_get($summary, 'validation.feature_count')
                ?? data_get($summary, 'preview.feature_count')
                ?? 0,
            'imported' => data_get($summary, 'import.created', 0),
            'summary' => $summary,
            'created_at' => $import->created_at?->toISOString(),
            'updated_at' => $import->updated_at?->toISOString(),
        ];
    }

    private function formatSummary(array $summary, DataImport $import, bool $includeDetail): array
    {
        $files = collect($summary['files'] ?? []);

        $summary['files'] = $files
            ->values()
            ->map(function (array $file, int $index) use ($import, $includeDetail): array {
                $formatted = [
                    'original_name' => $file['original_name'] ?? null,
                    'extension' => $file['extension'] ?? null,
                    'size' => $file['size'] ?? null,
                ];

                if ($includeDetail) {
                    $formatted['path'] = $file['path'] ?? null;
                    $formatted['url'] = route('imports.file', ['import' => $import->id, 'index' => $index], false);
                }

                return $formatted;
            })
            ->all();

        if (! $includeDetail) {
            data_forget($summary, 'preview.geojson');
        }

        return $summary;
    }

    private function ensurePreviewGeojson(array $summary): array
    {
        if (data_get($summary, 'preview.geojson')) {
            return $summary;
        }

        $geojsonFile = collect($summary['files'] ?? [])
            ->first(fn (array $file) => in_array($file['extension'] ?? '', ['geojson', 'json'], true));

        if (! $geojsonFile || ! Storage::disk('local')->exists($geojsonFile['path'] ?? '')) {
            return $summary;
        }

        $decoded = json_decode(Storage::disk('local')->get($geojsonFile['path']), true);

        if (json_last_error() !== JSON_ERROR_NONE || ! is_array($decoded)) {
            return $summary;
        }

        data_set($summary, 'preview.geojson', $this->normalizeGeojson($decoded));

        return $summary;
    }

    private function normalizeGeojson(array $geojson): array
    {
        if (($geojson['type'] ?? null) === 'Feature') {
            return [
                'type' => 'FeatureCollection',
                'features' => [$geojson],
            ];
        }

        return $geojson;
    }

    private function detectType(array $extensions): string
    {
        if (in_array('csv', $extensions, true)) {
            return 'CSV';
        }

        if (array_intersect($extensions, ['geojson', 'json'])) {
            return 'GeoJSON';
        }

        if (in_array('rar', $extensions, true)) {
            return 'Shapefile RAR';
        }

        if (in_array('zip', $extensions, true)) {
            return 'Shapefile ZIP';
        }

        if (in_array('shp', $extensions, true)) {
            return 'Shapefile';
        }

        return 'Import';
    }

    private function primaryDatasetFile($files): UploadedFile
    {
        return $files->first(fn (UploadedFile $file) => strtolower($file->getClientOriginalExtension()) === 'shp')
            ?? $files->first(fn (UploadedFile $file) => in_array(strtolower($file->getClientOriginalExtension()), ['geojson', 'json', 'csv'], true))
            ?? $files->first();
    }

    private function displayFilename(DataImport $import, $files): string
    {
        $preferredFile = $files->first(fn (array $file) => ($file['extension'] ?? '') === 'shp')
            ?? $files->first(fn (array $file) => in_array($file['extension'] ?? '', ['geojson', 'json', 'csv'], true));

        return $preferredFile['original_name'] ?? $import->filename;
    }
}
