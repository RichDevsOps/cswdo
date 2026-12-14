<?php

return [
    'indicators' => [
        'out_of_school' => [
            'label' => 'School attendance (out of school)',
            'answer_key' => 'school_attendance',
            'question' => 'Are you currently attending school or an accredited learning program?',
            'options' => [
                'attending' => 'Yes, currently attending',
                'not_attending' => 'No, not currently attending',
            ],
            'severity' => [
                'attending' => 0,
                'not_attending' => 1,
            ],
            'default_weight' => 1.0,
            'default_cutoff' => 1.0,
            'program_categories' => [
                '15-17' => ['educational_subsidy', 'skills_training'],
                '18-30' => ['skills_training', 'educational_subsidy'],
            ],
        ],
        'low_education' => [
            'label' => 'Low educational attainment',
            'answer_key' => 'education_attainment',
            'question' => 'What is your highest completed education level?',
            'options' => [
                'no_formal_education' => 'No formal education',
                'elementary' => 'Elementary level or graduate',
                'junior_high' => 'Junior high school graduate',
                'senior_high_or_vocational' => 'Senior high school or vocational graduate',
                'college_or_higher' => 'College level or graduate',
            ],
            'severity' => [
                'no_formal_education' => 1,
                'elementary' => 0.75,
                'junior_high' => 0.5,
                'senior_high_or_vocational' => 0.25,
                'college_or_higher' => 0,
            ],
            'default_weight' => 1.0,
            'default_cutoff' => 0.5,
            'program_categories' => [
                '15-17' => ['educational_subsidy', 'skills_training'],
                '18-30' => ['educational_subsidy', 'skills_training'],
            ],
        ],
        'unemployed' => [
            'label' => 'Unemployed or underemployed',
            'answer_key' => 'employment_status',
            'question' => 'Which best describes your current employment status?',
            'options' => [
                'employed' => 'Employed or self-employed',
                'underemployed' => 'Employed but seeking additional work or hours',
                'unemployed' => 'Unemployed and looking for work',
                'not_in_labor_force' => 'Not currently looking for work',
            ],
            'severity' => [
                'employed' => 0,
                'underemployed' => 0.5,
                'unemployed' => 1,
                'not_in_labor_force' => 0,
            ],
            'default_weight' => 1.0,
            'default_cutoff' => 0.5,
            'program_categories' => [
                '15-17' => ['educational_subsidy', 'skills_training'],
                '18-30' => ['skills_training', 'livelihood'],
            ],
        ],
        'food_insecure' => [
            'label' => 'Food insecurity',
            'answer_key' => 'food_security',
            'question' => 'In the past 30 days, how often did your household reduce or skip meals because food was insufficient?',
            'options' => [
                'secure' => 'Never',
                'mild_insecurity' => 'Once or twice',
                'moderate_insecurity' => 'Several times',
                'severe_insecurity' => 'Often or almost every day',
            ],
            'severity' => [
                'secure' => 0,
                'mild_insecurity' => 0.33,
                'moderate_insecurity' => 0.67,
                'severe_insecurity' => 1,
            ],
            'default_weight' => 1.0,
            'default_cutoff' => 0.5,
            'program_categories' => [
                'all' => ['welfare_relief'],
            ],
        ],
        'poor_housing' => [
            'label' => 'Poor housing materials',
            'answer_key' => 'housing_condition',
            'question' => 'Which best describes the main materials of your household dwelling?',
            'options' => [
                'durable' => 'Durable materials',
                'vulnerable' => 'Partly light or vulnerable materials',
                'makeshift' => 'Makeshift or predominantly light materials',
            ],
            'severity' => [
                'durable' => 0,
                'vulnerable' => 0.5,
                'makeshift' => 1,
            ],
            'default_weight' => 1.0,
            'default_cutoff' => 0.5,
            'program_categories' => [
                'all' => ['shelter_assistance'],
            ],
        ],
        'insecure_housing_tenure' => [
            'label' => 'Insecure housing tenure',
            'answer_key' => 'housing_tenure',
            'question' => 'Does your household have secure permission or tenure to occupy its dwelling?',
            'options' => [
                'secure' => 'Yes, the household has secure permission or tenure',
                'insecure' => 'No, the household has no secure permission or tenure',
            ],
            'severity' => [
                'secure' => 0,
                'insecure' => 1,
            ],
            'default_weight' => 1.0,
            'default_cutoff' => 1.0,
            'program_categories' => [
                'all' => ['shelter_assistance'],
            ],
        ],
        'unsafe_water' => [
            'label' => 'Unsafe drinking water',
            'answer_key' => 'water_source',
            'question' => 'Is your household drinking water from a safe, improved source?',
            'options' => [
                'safe' => 'Yes, from a safe and improved source',
                'unsafe' => 'No, from an unprotected or unsafe source',
            ],
            'severity' => [
                'safe' => 0,
                'unsafe' => 1,
            ],
            'default_weight' => 1.0,
            'default_cutoff' => 1.0,
            'program_categories' => [
                'all' => ['shelter_assistance'],
            ],
        ],
        'poor_sanitation' => [
            'label' => 'Inadequate sanitation',
            'answer_key' => 'sanitation_facility',
            'question' => 'Which best describes your household sanitation facility?',
            'options' => [
                'improved' => 'Improved, private facility',
                'shared' => 'Shared facility',
                'unimproved' => 'Unimproved facility or no facility',
            ],
            'severity' => [
                'improved' => 0,
                'shared' => 0.5,
                'unimproved' => 1,
            ],
            'default_weight' => 1.0,
            'default_cutoff' => 0.5,
            'program_categories' => [
                'all' => ['shelter_assistance'],
            ],
        ],
        'no_electricity' => [
            'label' => 'No electricity access',
            'answer_key' => 'electricity_access',
            'question' => 'Does your household have access to electricity?',
            'options' => [
                'connected' => 'Yes',
                'no_access' => 'No',
            ],
            'severity' => [
                'connected' => 0,
                'no_access' => 1,
            ],
            'default_weight' => 1.0,
            'default_cutoff' => 1.0,
            'program_categories' => [
                'all' => ['shelter_assistance'],
            ],
        ],
    ],
];
