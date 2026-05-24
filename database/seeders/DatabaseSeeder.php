<?php

namespace Database\Seeders;

use App\Models\Region;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $user = User::query()->firstOrCreate(
            ['email' => 'test@example.com'],
            User::factory()->make(['name' => 'Test User'])->toArray(),
        );

        Model::unguard();

        $this->seedRegions();

        Model::reguard();
    }

    private function seedRegions(): array
    {
        $provinceRows = [
            ['code' => 'sumbar', 'name' => 'Sumatera Barat'],
            ['code' => 'riau', 'name' => 'Riau'],
            ['code' => 'jambi', 'name' => 'Jambi'],
            ['code' => 'sumsel', 'name' => 'Sumatera Selatan'],
        ];

        $provinces = [];
        foreach ($provinceRows as $row) {
            $provinces[$row['code']] = Region::query()->updateOrCreate(
                ['code' => $row['code']],
                ['name' => $row['name'], 'level' => 'province', 'parent_id' => null],
            );
        }

        $districtRows = [
            ['code' => 'padang', 'name' => 'Kota Padang', 'parent' => 'sumbar'],
            ['code' => 'agam', 'name' => 'Kab. Agam', 'parent' => 'sumbar'],
            ['code' => 'pekanbaru', 'name' => 'Kota Pekanbaru', 'parent' => 'riau'],
            ['code' => 'kampar', 'name' => 'Kab. Kampar', 'parent' => 'riau'],
            ['code' => 'kerinci', 'name' => 'Kab. Kerinci', 'parent' => 'jambi'],
            ['code' => 'palembang', 'name' => 'Kota Palembang', 'parent' => 'sumsel'],
        ];

        $districts = [];
        foreach ($districtRows as $row) {
            $districts[$row['code']] = Region::query()->updateOrCreate(
                ['code' => $row['code']],
                [
                    'name' => $row['name'],
                    'level' => 'district',
                    'parent_id' => $provinces[$row['parent']]->id,
                ],
            );
        }

        return [...$provinces, ...$districts];
    }
}
