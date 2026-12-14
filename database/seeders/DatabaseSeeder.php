<?php

namespace Database\Seeders;

use App\Models\Barangay;
use App\Models\PovertyThresholdSetting;
use App\Models\User;
use App\Models\WelfareProgram;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->seedBarangays();
        $this->seedPovertyThresholdSettings();
        $this->seedWelfarePrograms();
        $this->seedUsers();
        $this->seedHouseholdsAndMembers();
    }

    private function seedBarangays(): void
    {
        $barangays = [
            ['name' => 'Aplaya', 'code' => 'BRGY-APL', 'district_zone' => 'Coastal Zone', 'captain_name' => 'Hon. Nelson Alcantara', 'contact_number' => '0917-111-2201', 'estimated_population' => 9400],
            ['name' => 'Balabag', 'code' => 'BRGY-BLB', 'district_zone' => 'Rural District I', 'captain_name' => 'Hon. Ernesto S. Dela Cruz', 'contact_number' => '0917-111-2202', 'estimated_population' => 4800],
            ['name' => 'San Agustin', 'code' => 'BRGY-SAG', 'district_zone' => 'District II', 'captain_name' => 'Hon. Maria Elena Santos', 'contact_number' => '0917-111-2203', 'estimated_population' => 6100],
            ['name' => 'Cogon', 'code' => 'BRGY-CGN', 'district_zone' => 'Urban Central', 'captain_name' => 'Hon. Francisco Tan', 'contact_number' => '0917-111-2204', 'estimated_population' => 18500],
            ['name' => 'Colorado', 'code' => 'BRGY-COL', 'district_zone' => 'Rural District II', 'captain_name' => 'Hon. Rogelio Bautista', 'contact_number' => '0917-111-2205', 'estimated_population' => 3900],
            ['name' => 'Dawis', 'code' => 'BRGY-DWS', 'district_zone' => 'Coastal Zone', 'captain_name' => 'Hon. Jocelyn Mercado', 'contact_number' => '0917-111-2206', 'estimated_population' => 5200],
            ['name' => 'Dulangan', 'code' => 'BRGY-DLG', 'district_zone' => 'Upland District', 'captain_name' => 'Hon. Mario C. Gador', 'contact_number' => '0917-111-2207', 'estimated_population' => 3100],
            ['name' => 'Goma', 'code' => 'BRGY-GOM', 'district_zone' => 'Upland District', 'captain_name' => 'Hon. Vicente L. Soriano', 'contact_number' => '0917-111-2208', 'estimated_population' => 2800],
            ['name' => 'Igpit', 'code' => 'BRGY-IGP', 'district_zone' => 'District I', 'captain_name' => 'Hon. Rolando F. Perez', 'contact_number' => '0917-111-2209', 'estimated_population' => 5700],
            ['name' => 'Kapatagan (Rizal)', 'code' => 'BRGY-KPT', 'district_zone' => 'Highland Agro Zone', 'captain_name' => 'Hon. Arturo V. Fernandez', 'contact_number' => '0917-111-2210', 'estimated_population' => 12400],
            ['name' => 'Kiagot', 'code' => 'BRGY-KGT', 'district_zone' => 'District II', 'captain_name' => 'Hon. Belinda T. Rivera', 'contact_number' => '0917-111-2211', 'estimated_population' => 7800],
            ['name' => 'Lungag', 'code' => 'BRGY-LNG', 'district_zone' => 'Rural District I', 'captain_name' => 'Hon. Danilo P. Ramos', 'contact_number' => '0917-111-2212', 'estimated_population' => 3600],
            ['name' => 'Mahayahay', 'code' => 'BRGY-MHY', 'district_zone' => 'District II', 'captain_name' => 'Hon. Carlos R. Villanueva', 'contact_number' => '0917-111-2213', 'estimated_population' => 4200],
            ['name' => 'Matti', 'code' => 'BRGY-MAT', 'district_zone' => 'Government Center', 'captain_name' => 'Hon. Rodrigo M. Palma', 'contact_number' => '0917-111-2214', 'estimated_population' => 14200],
            ['name' => 'Ruparan', 'code' => 'BRGY-RUP', 'district_zone' => 'Rural District II', 'captain_name' => 'Hon. Salvador D. Morales', 'contact_number' => '0917-111-2215', 'estimated_population' => 5400],
            ['name' => 'San Jose', 'code' => 'BRGY-SJO', 'district_zone' => 'Urban North', 'captain_name' => 'Hon. Gregorio Q. Lim', 'contact_number' => '0917-111-2216', 'estimated_population' => 16300],
            ['name' => 'San Miguel', 'code' => 'BRGY-SMG', 'district_zone' => 'District I', 'captain_name' => 'Hon. Antonio B. Garcia', 'contact_number' => '0917-111-2217', 'estimated_population' => 8900],
            ['name' => 'San Roque', 'code' => 'BRGY-SRQ', 'district_zone' => 'District I', 'captain_name' => 'Hon. Teresa N. Castro', 'contact_number' => '0917-111-2218', 'estimated_population' => 6400],
            ['name' => 'Sinawilan', 'code' => 'BRGY-SNW', 'district_zone' => 'Rural District II', 'captain_name' => 'Hon. Felimon C. Suazo', 'contact_number' => '0917-111-2219', 'estimated_population' => 6900],
            ['name' => 'Soong', 'code' => 'BRGY-SNG', 'district_zone' => 'Highland Forest Zone', 'captain_name' => 'Hon. Benjamin G. Datu', 'contact_number' => '0917-111-2220', 'estimated_population' => 2400],
            ['name' => 'Tiguman', 'code' => 'BRGY-TGM', 'district_zone' => 'Rural District I', 'captain_name' => 'Hon. Ramon K. Castillo', 'contact_number' => '0917-111-2221', 'estimated_population' => 4500],
            ['name' => 'Tres de Mayo', 'code' => 'BRGY-TDM', 'district_zone' => 'Urban South', 'captain_name' => 'Hon. Eduardo S. Camasura', 'contact_number' => '0917-111-2222', 'estimated_population' => 21300],
            ['name' => 'Zone 1 (Poblacion)', 'code' => 'BRGY-ZN1', 'district_zone' => 'Poblacion Commercial', 'captain_name' => 'Hon. Henry P. Go', 'contact_number' => '0917-111-2223', 'estimated_population' => 9700],
            ['name' => 'Zone 2 (Poblacion)', 'code' => 'BRGY-ZN2', 'district_zone' => 'Poblacion Commercial', 'captain_name' => 'Hon. Cynthia L. Chavez', 'contact_number' => '0917-111-2224', 'estimated_population' => 8800],
            ['name' => 'Zone 3 (Poblacion)', 'code' => 'BRGY-ZN3', 'district_zone' => 'Poblacion Commercial', 'captain_name' => 'Hon. Alfredo B. Ong', 'contact_number' => '0917-111-2225', 'estimated_population' => 9100],
            ['name' => 'Binaton', 'code' => 'BRGY-BNT', 'district_zone' => 'Upland Agro Zone', 'captain_name' => 'Hon. Datu Jerry M. Saldua', 'contact_number' => '0917-111-2226', 'estimated_population' => 3800],
        ];

        foreach ($barangays as $b) {
            Barangay::updateOrCreate(['code' => $b['code']], $b);
        }
    }

    private function seedPovertyThresholdSettings(): void
    {
        $settings = [
            [
                'key' => 'minor_age_min',
                'label' => 'Minor Youth Minimum Age Bracket',
                'value' => 15.00,
                'unit' => 'Years',
                'category' => 'Youth Demographics',
                'description' => 'Lower bound for minors eligible for DepEd Balik-Aral and Alternative Learning System (ALS).',
            ],
            [
                'key' => 'minor_age_max',
                'label' => 'Minor Youth Maximum Age Bracket',
                'value' => 17.00,
                'unit' => 'Years',
                'category' => 'Youth Demographics',
                'description' => 'Upper bound for minors eligible for Alternative Learning System (ALS) interventions.',
            ],
            [
                'key' => 'young_adult_age_min',
                'label' => 'Young Adult Minimum Age Bracket',
                'value' => 18.00,
                'unit' => 'Years',
                'category' => 'Youth Demographics',
                'description' => 'Lower bound for young adults eligible for TESDA technical skills training & livelihood grants.',
            ],
            [
                'key' => 'young_adult_age_max',
                'label' => 'Young Adult Maximum Age Bracket',
                'value' => 30.00,
                'unit' => 'Years',
                'category' => 'Youth Demographics',
                'description' => 'Upper bound definition of youth according to Republic Act 8044 (Youth in Nation-Building Act).',
            ],
            [
                'key' => 'af_poverty_cutoff',
                'label' => 'Multidimensional deprivation cutoff',
                'value' => 0.3333,
                'unit' => 'Weighted share (0–1)',
                'category' => 'MPI Decision Support',
                'description' => 'Provisional multidimensional poverty cutoff. Confirm the value against the approved PSA/CBMS methodology before operational use.',
            ],
            [
                'key' => 'af_moderate_priority_cutoff',
                'label' => 'Moderate priority cutoff',
                'value' => 0.25,
                'unit' => 'Weighted share (0–1)',
                'category' => 'MPI Decision Support',
                'description' => 'Provisional deterministic priority threshold; confirm with CSWDO before operational use.',
            ],
            [
                'key' => 'af_high_priority_cutoff',
                'label' => 'High priority cutoff',
                'value' => 0.50,
                'unit' => 'Weighted share (0–1)',
                'category' => 'MPI Decision Support',
                'description' => 'Provisional deterministic priority threshold; confirm with CSWDO before operational use.',
            ],
        ];

        foreach (config('poverty.indicators', []) as $indicator => $definition) {
            $settings[] = [
                'key' => "af_indicator_weight_{$indicator}",
                'label' => "Relative indicator weight: {$indicator}",
                'value' => $definition['default_weight'],
                'unit' => 'Relative weight',
                'category' => 'MPI Decision Support',
                'description' => 'Provisional relative weight. All configured indicator weights are normalized to a total of 1.0 when scoring; confirm values against the approved PSA/CBMS methodology before operational use.',
            ];
            $settings[] = [
                'key' => "af_deprivation_cutoff_{$indicator}",
                'label' => "Deprivation cutoff: {$indicator}",
                'value' => $definition['default_cutoff'],
                'unit' => 'Severity cutoff (0–1)',
                'category' => 'MPI Decision Support',
                'description' => "Answers with a configured severity at or above this cutoff trigger the {$indicator} deprivation flag. Confirm the cutoff against the approved PSA/CBMS methodology before operational use.",
            ];
        }

        foreach ($settings as $s) {
            PovertyThresholdSetting::updateOrCreate(['key' => $s['key']], $s);
        }
    }

    private function seedWelfarePrograms(): void
    {
        $programs = [
            [
                'name' => 'Alternative Learning System (ALS) Accreditation & Equivalency',
                'code' => 'CSWDO-ALS-01',
                'category' => 'educational_subsidy',
                'target_age_group' => 'minors_15_17',
                'description' => 'Non-formal modular secondary education pathway for out-of-school youth minors aged 15 to 17 in Digos City.',
                'funding_source' => 'DepEd-CSWDO Joint Special Education Fund',
                'standard_grant_amount' => 5000.00,
                'slots_available' => 250,
                'slots_enrolled' => 45,
                'is_active' => true,
            ],
            [
                'name' => 'DepEd Balik-Aral & Minor Schooling Educational Subsidy',
                'code' => 'CSWDO-EDU-02',
                'category' => 'educational_subsidy',
                'target_age_group' => 'minors_15_17',
                'description' => 'Direct financial schooling assistance for underprivileged high school students at risk of dropping out.',
                'funding_source' => 'Digos City Local Youth Development Council (LYDC)',
                'standard_grant_amount' => 6000.00,
                'slots_available' => 300,
                'slots_enrolled' => 110,
                'is_active' => true,
            ],
            [
                'name' => 'TESDA Technical-Vocational NC II Skills Training',
                'code' => 'CSWDO-TSD-03',
                'category' => 'skills_training',
                'target_age_group' => 'youth_18_30',
                'description' => 'Certified skills training program (Welding, Automotive, Electrical Installation, Cookery) for unemployed youth aged 18-30.',
                'funding_source' => 'TESDA Regional Training Center & CSWDO',
                'standard_grant_amount' => 12500.00,
                'slots_available' => 200,
                'slots_enrolled' => 68,
                'is_active' => true,
            ],
            [
                'name' => 'DSWD Sustainable Livelihood Program (SLP) Seed Capital Assistance',
                'code' => 'CSWDO-SLP-04',
                'category' => 'livelihood',
                'target_age_group' => 'youth_18_30',
                'description' => 'Micro-enterprise seed capital grant for young adults and vulnerable household heads to establish community enterprises.',
                'funding_source' => 'DSWD Field Office XI & CSWDO LGU Matching',
                'standard_grant_amount' => 15000.00,
                'slots_available' => 150,
                'slots_enrolled' => 52,
                'is_active' => true,
            ],
            [
                'name' => 'CSWDO Emergency Assistance to Individuals in Crisis Situations (AICS)',
                'code' => 'CSWDO-AICS-05',
                'category' => 'welfare_relief',
                'target_age_group' => 'all_ages',
                'description' => 'Immediate financial and medical assistance for families facing acute distress, medical shocks, or calamity.',
                'funding_source' => 'Digos City CSWDO Trust Fund',
                'standard_grant_amount' => 7500.00,
                'slots_available' => 500,
                'slots_enrolled' => 140,
                'is_active' => true,
            ],
            [
                'name' => 'CSWDO Emergency Shelter & Housing Rehabilitation Assistance',
                'code' => 'CSWDO-SHL-06',
                'category' => 'shelter_assistance',
                'target_age_group' => 'families',
                'description' => 'Building materials and financial subsidy for vulnerable families living in light/makeshift or disaster-damaged dwellings.',
                'funding_source' => 'Digos City Calamity & Shelter Fund',
                'standard_grant_amount' => 20000.00,
                'slots_available' => 100,
                'slots_enrolled' => 32,
                'is_active' => true,
            ],
        ];

        foreach ($programs as $p) {
            WelfareProgram::updateOrCreate(['code' => $p['code']], $p);
        }
    }

    private function seedUsers(): void
    {
        $password = Hash::make('password');

        // Super Admin
        User::updateOrCreate(
            ['email' => 'superadmin@digos.gov.ph'],
            [
                'name' => 'Engr. Vincent D. SuperAdmin',
                'password' => $password,
                'role' => 'super_admin',
                'barangay_id' => null,
                'position_title' => 'City MIS & Data Systems Director',
                'phone_number' => '0917-800-0001',
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );

        // CSWDO Admin
        User::updateOrCreate(
            ['email' => 'cswdo@digos.gov.ph'],
            [
                'name' => 'Maria Theresa Santos, RSW',
                'password' => $password,
                'role' => 'cswdo_admin',
                'barangay_id' => null,
                'position_title' => 'City Social Welfare & Development Officer IV',
                'phone_number' => '0917-800-0002',
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );

        // Welfare Officer
        User::updateOrCreate(
            ['email' => 'officer@digos.gov.ph'],
            [
                'name' => 'Kristine Joy Alcantara, RSW',
                'password' => $password,
                'role' => 'welfare_officer',
                'barangay_id' => null,
                'position_title' => 'Senior Welfare Triage Officer',
                'phone_number' => '0917-800-0003',
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );

        // Barangay Captain (Cogon)
        $cogon = Barangay::where('name', 'Cogon')->first();
        if ($cogon) {
            User::updateOrCreate(
                ['email' => 'cogon.captain@digos.gov.ph'],
                [
                    'name' => 'Hon. Francisco Tan (Captain)',
                    'password' => $password,
                    'role' => 'barangay_captain',
                    'barangay_id' => $cogon->id,
                    'position_title' => 'Punong Barangay',
                    'phone_number' => '0917-800-0004',
                    'is_active' => true,
                    'email_verified_at' => now(),
                ]
            );

            User::updateOrCreate(
                ['email' => 'cogon@digos.gov.ph'],
                [
                    'name' => 'Jennifer Morales (Staff)',
                    'password' => $password,
                    'role' => 'barangay_staff',
                    'barangay_id' => $cogon->id,
                    'position_title' => 'Barangay Profiling Focal Person',
                    'phone_number' => '0917-800-0005',
                    'is_active' => true,
                    'email_verified_at' => now(),
                ]
            );
        }

        // Barangay Staff (Tres de Mayo)
        $tres = Barangay::where('name', 'Tres de Mayo')->first();
        if ($tres) {
            User::updateOrCreate(
                ['email' => 'tresdemayo@digos.gov.ph'],
                [
                    'name' => 'Rodolfo Villafuerte (Staff)',
                    'password' => $password,
                    'role' => 'barangay_staff',
                    'barangay_id' => $tres->id,
                    'position_title' => 'Barangay Profiling Focal Person',
                    'phone_number' => '0917-800-0006',
                    'is_active' => true,
                    'email_verified_at' => now(),
                ]
            );
        }

        // Barangay Staff (Aplaya)
        $aplaya = Barangay::where('name', 'Aplaya')->first();
        if ($aplaya) {
            User::updateOrCreate(
                ['email' => 'aplaya@digos.gov.ph'],
                [
                    'name' => 'Roberto Tan (Staff)',
                    'password' => $password,
                    'role' => 'barangay_staff',
                    'barangay_id' => $aplaya->id,
                    'position_title' => 'Barangay Profiling Focal Person',
                    'phone_number' => '0917-800-0007',
                    'is_active' => true,
                    'email_verified_at' => now(),
                ]
            );
        }

        // Demo Youth Users (Ages 15-17 and 18-30)
        if ($cogon) {
            User::updateOrCreate(
                ['email' => 'youth.minor@digos.gov.ph'],
                [
                    'name' => 'Angela Mae Reyes',
                    'password' => $password,
                    'role' => 'youth',
                    'barangay_id' => $cogon->id,
                    'birthdate' => now()->subYears(16)->toDateString(),
                    'position_title' => null,
                    'phone_number' => '0917-800-0101',
                    'is_active' => true,
                    'email_verified_at' => now(),
                ]
            );
        }

        if ($tres) {
            User::updateOrCreate(
                ['email' => 'youth.adult@digos.gov.ph'],
                [
                    'name' => 'Mark Anthony Bautista',
                    'password' => $password,
                    'role' => 'youth',
                    'barangay_id' => $tres->id,
                    'birthdate' => now()->subYears(22)->toDateString(),
                    'position_title' => null,
                    'phone_number' => '0917-800-0102',
                    'is_active' => true,
                    'email_verified_at' => now(),
                ]
            );
        }
    }

    private function seedHouseholdsAndMembers(): void
    {
        // Covered by existing database rows or refreshed dynamically
    }
}
