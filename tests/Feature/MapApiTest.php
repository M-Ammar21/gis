<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use App\Models\MapCategory;
use App\Models\MapFeature;
use App\Models\MapLayer;
use App\Models\DataImport;
use Tests\TestCase;

class MapApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_map_config_endpoint_returns_layers(): void
    {
        $this->seed();
        $this->seedMapFixture();

        $this->getJson('/api/map/config')
            ->assertOk()
            ->assertJsonPath('themes.0.id', 'dampak')
            ->assertJsonPath('categories.0.theme', 'dampak')
            ->assertJsonStructure([
                'themes' => [['id', 'label']],
                'categories' => [[
                    'id',
                    'name',
                    'slug',
                    'theme',
                    'layers' => [[
                        'id',
                        'name',
                        'slug',
                        'geometry_type',
                        'count',
                    ]],
                ]],
            ]);
    }

    public function test_map_features_endpoint_filters_by_theme(): void
    {
        $this->seed();
        $this->seedMapFixture();

        $this->getJson('/api/map/features?theme=dukungan')
            ->assertOk()
            ->assertJsonPath('meta.count', 2)
            ->assertJsonFragment(['theme' => 'dukungan'])
            ->assertJsonMissing(['theme' => 'penanganan']);
    }

    public function test_map_statistics_endpoint_returns_summary(): void
    {
        $this->seed();
        $this->seedMapFixture();

        $this->getJson('/api/map/statistics?theme=penanganan')
            ->assertOk()
            ->assertJsonPath('data.total', 3)
            ->assertJsonStructure([
                'data' => [
                    'total',
                    'complete',
                    'inProgress',
                    'blocked',
                    'average',
                    'by_status',
                    'by_category',
                ],
            ]);
    }

    public function test_regions_endpoint_returns_dependent_districts(): void
    {
        $this->seed();

        $this->getJson('/api/regions?level=district&parent=sumbar')
            ->assertOk()
            ->assertJsonFragment(['code' => 'padang'])
            ->assertJsonFragment(['code' => 'agam'])
            ->assertJsonMissing(['code' => 'pekanbaru']);
    }

    public function test_admin_features_endpoint_returns_lightweight_spatial_data(): void
    {
        $this->seed();
        $this->seedMapFixture();

        $this->getJson('/api/admin/features?limit=5')
            ->assertOk()
            ->assertJsonStructure([
                'data' => [[
                    'id',
                    'databaseId',
                    'name',
                    'category',
                    'layer',
                    'status',
                    'publication',
                    'progress',
                    'updatedAt',
                    'source',
                ]],
                'stats' => [
                    'total',
                    'published',
                    'review',
                    'draft',
                ],
                'meta' => [
                    'count',
                    'limit',
                ],
            ])
            ->assertJsonPath('meta.limit', 5);
    }

    public function test_admin_layers_endpoint_returns_database_layers(): void
    {
        $this->seed();
        $this->seedMapFixture();

        $this->getJson('/api/admin/layers')
            ->assertOk()
            ->assertJsonStructure([
                'data' => [[
                    'id',
                    'category',
                    'theme',
                    'layers' => [[
                        'id',
                        'slug',
                        'name',
                        'geometry',
                        'count',
                        'active',
                    ]],
                ]],
            ]);
    }

    public function test_admin_layer_can_be_renamed_and_toggled(): void
    {
        $this->seed();
        $this->seedMapFixture();

        $layerId = MapLayer::query()->where('slug', 'jembatan')->value('id');

        $this->patchJson("/api/admin/layers/{$layerId}", [
            'name' => 'Jembatan Prioritas',
            'is_active' => false,
        ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Jembatan Prioritas')
            ->assertJsonPath('data.active', false);

        $this->assertDatabaseHas('map_layers', [
            'id' => $layerId,
            'name' => 'Jembatan Prioritas',
            'is_active' => false,
            ]);
    }

    private function seedMapFixture(): void
    {
        $dampak = MapCategory::query()->create([
            'name' => 'Sumber Daya Air',
            'slug' => 'sumber-daya-air',
            'theme' => 'dampak',
            'sort_order' => 1,
        ]);
        $penanganan = MapCategory::query()->create([
            'name' => 'Bina Marga',
            'slug' => 'bina-marga',
            'theme' => 'penanganan',
            'sort_order' => 2,
        ]);
        $dukungan = MapCategory::query()->create([
            'name' => 'Dukungan Operasional',
            'slug' => 'dukungan-operasional',
            'theme' => 'dukungan',
            'sort_order' => 3,
        ]);

        $layers = [
            'embung' => MapLayer::query()->create([
                'category_id' => $dampak->id,
                'name' => 'Embung',
                'slug' => 'embung',
                'geometry_type' => 'polygon',
                'is_active' => true,
            ]),
            'jembatan' => MapLayer::query()->create([
                'category_id' => $penanganan->id,
                'name' => 'Jembatan',
                'slug' => 'jembatan',
                'geometry_type' => 'point',
                'is_active' => true,
            ]),
            'jalan' => MapLayer::query()->create([
                'category_id' => $penanganan->id,
                'name' => 'Jalan Nasional',
                'slug' => 'jalan-nasional',
                'geometry_type' => 'line',
                'is_active' => true,
            ]),
            'posko' => MapLayer::query()->create([
                'category_id' => $dukungan->id,
                'name' => 'Posko',
                'slug' => 'posko',
                'geometry_type' => 'point',
                'is_active' => true,
            ]),
        ];

        $rows = [
            ['name' => 'Embung Kampar', 'layer' => 'embung', 'status' => 'belum', 'progress' => 20, 'geometry' => ['polygon' => [[0.42, 101.06], [0.48, 101.18], [0.36, 101.25]]]],
            ['name' => 'Jembatan Kuranji', 'layer' => 'jembatan', 'status' => 'proses', 'progress' => 62, 'geometry' => ['position' => [-0.924, 100.36]]],
            ['name' => 'Jalan Padang', 'layer' => 'jalan', 'status' => 'terbatas', 'progress' => 48, 'geometry' => ['path' => [[-0.78, 100.32], [-0.57, 100.36]]]],
            ['name' => 'Jalan Bukittinggi', 'layer' => 'jalan', 'status' => 'selesai', 'progress' => 100, 'geometry' => ['path' => [[-0.57, 100.36], [-0.31, 100.37]]]],
            ['name' => 'Posko Padang', 'layer' => 'posko', 'status' => 'fungsional', 'progress' => 84, 'geometry' => ['position' => [-0.95, 100.35]]],
            ['name' => 'Posko Agam', 'layer' => 'posko', 'status' => 'proses', 'progress' => 70, 'geometry' => ['position' => [-0.31, 100.37]]],
        ];

        foreach ($rows as $row) {
            MapFeature::query()->create([
                'layer_id' => $layers[$row['layer']]->id,
                'name' => $row['name'],
                'status' => $row['status'],
                'progress' => $row['progress'],
                'geometry' => $row['geometry'],
                'properties' => ['description' => 'Fixture test'],
                'published_at' => now(),
                'source' => 'Fixture',
            ]);
        }
    }

    public function test_geojson_import_waits_for_review_then_can_be_saved_as_map_features(): void
    {
        Storage::fake('local');
        $this->seed();

        $geojson = [
            'type' => 'FeatureCollection',
            'features' => [
                [
                    'type' => 'Feature',
                    'properties' => [
                        'name' => 'Titik Import Padang',
                        'status' => 'selesai',
                        'progress' => 100,
                        'district' => 'padang',
                    ],
                    'geometry' => [
                        'type' => 'Point',
                        'coordinates' => [100.36, -0.924],
                    ],
                ],
            ],
        ];

        $response = $this
            ->withHeader('Accept', 'application/json')
            ->post('/api/imports', [
                'files' => [
                    UploadedFile::fake()->createWithContent('features.geojson', json_encode($geojson)),
                    UploadedFile::fake()->createWithContent('features.sld', <<<XML
<?xml version="1.0" encoding="UTF-8"?>
<StyledLayerDescriptor>
    <NamedLayer>
        <UserStyle>
            <FeatureTypeStyle>
                <Rule>
                    <PolygonSymbolizer>
                        <Fill><CssParameter name="fill">#22c55e</CssParameter></Fill>
                        <Stroke>
                            <CssParameter name="stroke">#166534</CssParameter>
                            <CssParameter name="stroke-width">2</CssParameter>
                        </Stroke>
                    </PolygonSymbolizer>
                </Rule>
            </FeatureTypeStyle>
        </UserStyle>
    </NamedLayer>
</StyledLayerDescriptor>
XML),
                ],
                'preview_feature_count' => 1,
                'preview_geometry_types' => 'Point',
                'preview_geojson' => json_encode($geojson),
            ]);

        $response
            ->assertCreated()
            ->assertJsonPath('data.status', 'validated')
            ->assertJsonPath('data.imported', 0);

        $importId = $response->json('data.id');

        $this->assertDatabaseMissing('map_features', [
            'name' => 'Titik Import Padang',
        ]);

        $this->postJson("/api/imports/{$importId}/approve")
            ->assertOk()
            ->assertJsonPath('data.status', 'imported')
            ->assertJsonPath('data.imported', 1);

        $this->assertDatabaseHas('map_features', [
            'name' => 'Titik Import Padang',
            'status' => 'selesai',
            'progress' => 100,
            'source' => 'Import data',
        ]);

        $this->assertDatabaseHas('map_layers', [
            'slug' => 'features',
            'name' => 'Features',
            'geometry_type' => 'point',
        ]);

        $style = MapLayer::query()->where('slug', 'features')->firstOrFail()->style_config;

        $this->assertSame('#22c55e', $style['fillColor']);
        $this->assertSame('#166534', $style['color']);
        $this->assertSame('sld', $style['source_format']);
    }

    public function test_csv_import_waits_for_review_then_can_be_saved_as_point_features(): void
    {
        Storage::fake('local');
        $this->seed();

        $csv = implode("\n", [
            'name,latitude,longitude,status,progress',
            'CSV Import One,-0.95,100.35,proses,45',
        ]);

        $response = $this
            ->withHeader('Accept', 'application/json')
            ->post('/api/imports', [
                'files' => [
                    UploadedFile::fake()->createWithContent('features.csv', $csv),
                ],
                'preview_feature_count' => 1,
                'preview_geometry_types' => 'Point',
            ]);

        $response
            ->assertCreated()
            ->assertJsonPath('data.status', 'validated')
            ->assertJsonPath('data.imported', 0);

        $importId = $response->json('data.id');

        $this->postJson("/api/imports/{$importId}/approve")
            ->assertOk()
            ->assertJsonPath('data.status', 'imported')
            ->assertJsonPath('data.imported', 1);

        $this->assertDatabaseHas('map_features', [
            'name' => 'CSV Import One',
            'status' => 'proses',
            'progress' => 45,
        ]);
    }

    public function test_qml_categorized_style_is_saved_for_imported_layer(): void
    {
        Storage::fake('local');
        $this->seed();

        $geojson = [
            'type' => 'FeatureCollection',
            'features' => [
                [
                    'type' => 'Feature',
                    'properties' => [
                        'NAMOBJ' => 'Agak',
                        'name' => 'Desa Agak',
                    ],
                    'geometry' => [
                        'type' => 'Polygon',
                        'coordinates' => [[
                            [100.1, -0.9],
                            [100.2, -0.9],
                            [100.2, -0.8],
                            [100.1, -0.8],
                            [100.1, -0.9],
                        ]],
                    ],
                ],
            ],
        ];

        $response = $this
            ->withHeader('Accept', 'application/json')
            ->post('/api/imports', [
                'files' => [
                    UploadedFile::fake()->createWithContent('batas_desa.geojson', json_encode($geojson)),
                    UploadedFile::fake()->createWithContent('batas_desa.qml', <<<XML
<!DOCTYPE qgis PUBLIC 'http://mrcc.com/qgis.dtd' 'SYSTEM'>
<qgis version="3.44.1-Solothurn">
    <renderer-v2 type="categorizedSymbol" attr="NAMOBJ">
        <categories>
            <category symbol="0" value="Agak" label="Agak"/>
        </categories>
        <symbols>
            <symbol type="fill" name="0" alpha="1">
                <layer class="SimpleFill">
                    <Option type="Map">
                        <Option type="QString" name="color" value="190,40,216,255"/>
                        <Option type="QString" name="outline_color" value="35,35,35,255"/>
                        <Option type="QString" name="outline_width" value="0.26"/>
                    </Option>
                </layer>
            </symbol>
        </symbols>
    </renderer-v2>
</qgis>
XML),
                ],
                'preview_feature_count' => 1,
                'preview_geometry_types' => 'Polygon',
                'preview_geojson' => json_encode($geojson),
            ])
            ->assertCreated();

        $this->postJson('/api/imports/'.$response->json('data.id').'/approve')
            ->assertOk()
            ->assertJsonPath('data.status', 'imported');

        $style = MapLayer::query()->where('slug', 'batas-desa')->firstOrFail()->style_config;

        $this->assertSame('categorized', $style['renderer']);
        $this->assertSame('NAMOBJ', $style['attribute']);
        $this->assertSame('#be28d8', $style['categories']['Agak']['fillColor']);
        $this->assertSame('#232323', $style['categories']['Agak']['color']);
        $this->assertSame('qml', $style['source_format']);
    }

    public function test_validated_import_can_be_rejected_without_creating_features(): void
    {
        Storage::fake('local');
        $this->seed();

        $geojson = [
            'type' => 'FeatureCollection',
            'features' => [
                [
                    'type' => 'Feature',
                    'properties' => ['name' => 'Rejected Import Feature'],
                    'geometry' => [
                        'type' => 'Point',
                        'coordinates' => [100.36, -0.924],
                    ],
                ],
            ],
        ];

        $response = $this
            ->withHeader('Accept', 'application/json')
            ->post('/api/imports', [
                'files' => [
                    UploadedFile::fake()->createWithContent('reject.geojson', json_encode($geojson)),
                ],
                'preview_feature_count' => 1,
                'preview_geometry_types' => 'Point',
                'preview_geojson' => json_encode($geojson),
            ]);

        $importId = $response->json('data.id');

        $this->postJson("/api/imports/{$importId}/reject")
            ->assertOk()
            ->assertJsonPath('data.status', 'rejected');

        $this->assertDatabaseMissing('map_features', [
            'name' => 'Rejected Import Feature',
        ]);
    }

    public function test_import_list_is_lightweight_and_detail_backfills_geojson_preview_from_stored_file(): void
    {
        Storage::fake('local');
        $this->seed();

        $geojson = [
            'type' => 'FeatureCollection',
            'features' => [
                [
                    'type' => 'Feature',
                    'properties' => ['name' => 'Kawasan Hutane2'],
                    'geometry' => [
                        'type' => 'Polygon',
                        'coordinates' => [[
                            [100.1, -0.9],
                            [100.2, -0.9],
                            [100.2, -0.8],
                            [100.1, -0.8],
                            [100.1, -0.9],
                        ]],
                    ],
                ],
            ],
        ];

        $response = $this
            ->withHeader('Accept', 'application/json')
            ->post('/api/imports', [
                'files' => [
                    UploadedFile::fake()->createWithContent('kawasan_hutane2.geojson', json_encode($geojson)),
                ],
                'preview_feature_count' => 1,
                'preview_geometry_types' => 'Polygon',
            ])
            ->assertCreated()
            ->assertJsonPath('data.status', 'validated');

        $importId = $response->json('data.id');

        $this->getJson('/api/imports')
            ->assertOk()
            ->assertJsonMissingPath('data.0.summary.preview.geojson')
            ->assertJsonPath('data.0.summary.preview.feature_count', 1);

        $this->getJson("/api/imports/{$importId}")
            ->assertOk()
            ->assertJsonPath('data.summary.preview.geojson.type', 'FeatureCollection')
            ->assertJsonPath('data.summary.preview.geojson.features.0.properties.name', 'Kawasan Hutane2');
    }

    public function test_validated_import_without_stored_preview_can_be_approved_with_preview_payload(): void
    {
        $this->seed();

        $import = DataImport::query()->create([
            'filename' => 'legacy-shapefile.shp',
            'status' => 'validated',
            'summary' => [
                'files' => [],
                'preview' => [
                    'feature_count' => 1,
                    'geometry_types' => 'Polygon',
                    'geojson' => null,
                ],
                'validation' => [
                    'status' => 'validated',
                    'feature_count' => 1,
                    'geometry_types' => ['Polygon'],
                    'errors' => [],
                    'warnings' => [],
                ],
            ],
        ]);

        $geojson = [
            'type' => 'FeatureCollection',
            'features' => [
                [
                    'type' => 'Feature',
                    'properties' => ['name' => 'Approved Legacy Polygon'],
                    'geometry' => [
                        'type' => 'Polygon',
                        'coordinates' => [[
                            [100.1, -0.9],
                            [100.2, -0.9],
                            [100.2, -0.8],
                            [100.1, -0.8],
                            [100.1, -0.9],
                        ]],
                    ],
                ],
            ],
        ];

        $this->postJson("/api/imports/{$import->id}/approve", [
            'preview_geojson' => json_encode($geojson),
        ])
            ->assertOk()
            ->assertJsonPath('data.status', 'imported')
            ->assertJsonPath('data.imported', 1);

        $this->assertDatabaseHas('map_features', [
            'name' => 'Approved Legacy Polygon',
        ]);
    }
}
