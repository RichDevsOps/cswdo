import { Head, Link, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    CheckCircle2,
    GraduationCap,
    HeartHandshake,
    Home,
    MapPin,
    Plus,
    Save,
    Sparkles,
    Trash2,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { BreadcrumbItem } from '@/types';

interface MemberInput {
    first_name: string;
    middle_name: string;
    last_name: string;
    relationship_to_head: string;
    gender: string;
    birthdate: string;
    school_attendance: string;
    highest_educational_attainment: string;
    employment_status: string;
    is_pwd: boolean;
}

interface CreateProfilingProps {
    barangay: {
        id: number;
        name: string;
        code: string;
        district_zone: string;
    };
    codeSuggestion: string;
}

export default function BarangayProfilingCreate({ barangay, codeSuggestion }: CreateProfilingProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: `Brgy. ${barangay.name}`, href: '/barangay/profiling' },
        { title: 'New Household Survey', href: '/barangay/profiling/create' },
    ];

    const form = useForm<{
        household_code: string;
        purok_sitio: string;
        street_address: string;
        head_first_name: string;
        head_middle_name: string;
        head_last_name: string;
        head_suffix: string;
        head_gender: string;
        head_civil_status: string;
        head_birthdate: string;
        head_contact_number: string;
        head_occupation: string;
        head_employment_status: string;
        monthly_income: number;
        total_members: number;
        dependents_count: number;
        housing_material: string;
        water_source: string;
        sanitation_facility: string;
        electricity_source: string;
        is_4ps_beneficiary: boolean;
        is_indigenous_people: boolean;
        ip_tribe_name: string;
        has_pwd_member: boolean;
        has_senior_member: boolean;
        is_solo_parent: boolean;
        members: MemberInput[];
    }>({
        household_code: codeSuggestion,
        purok_sitio: 'Purok 1',
        street_address: '',
        head_first_name: '',
        head_middle_name: '',
        head_last_name: '',
        head_suffix: '',
        head_gender: 'Male',
        head_civil_status: 'Married',
        head_birthdate: '1985-01-01',
        head_contact_number: '',
        head_occupation: '',
        head_employment_status: 'Informal / Daily Wage Worker',
        monthly_income: 8500,
        total_members: 5,
        dependents_count: 3,
        housing_material: 'Light Materials (Wood / Bamboo / Nipa)',
        water_source: 'Shared Faucet / Community Standpipe',
        sanitation_facility: 'Shared Toilet / Pit Latrine',
        electricity_source: 'Own Electric Meter (DASURECO)',
        is_4ps_beneficiary: false,
        is_indigenous_people: false,
        ip_tribe_name: '',
        has_pwd_member: false,
        has_senior_member: false,
        is_solo_parent: false,
        members: [
            {
                first_name: '',
                middle_name: '',
                last_name: '',
                relationship_to_head: 'Child',
                gender: 'Female',
                birthdate: '2009-06-15',
                school_attendance: 'Out of School (Dropped out)',
                highest_educational_attainment: 'High School Undergraduate',
                employment_status: 'Unemployed',
                is_pwd: false,
            },
        ],
    });

    const addMemberRow = () => {
        form.setData('members', [
            ...form.data.members,
            {
                first_name: '',
                middle_name: '',
                last_name: form.data.head_last_name,
                relationship_to_head: 'Child',
                gender: 'Male',
                birthdate: '2005-04-10',
                school_attendance: 'Attending School',
                highest_educational_attainment: 'High School Graduate',
                employment_status: 'Unemployed',
                is_pwd: false,
            },
        ]);
    };

    const removeMemberRow = (index: number) => {
        const next = [...form.data.members];
        next.splice(index, 1);
        form.setData('members', next);
    };

    const updateMemberField = (index: number, field: keyof MemberInput, val: any) => {
        const next = [...form.data.members];
        next[index] = { ...next[index], [field]: val };
        form.setData('members', next);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/barangay/profiling');
    };

    return (
        <>
            <Head title={`New Household Profiling - Brgy. ${barangay.name}`} />

            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center gap-3">
                    <Button asChild variant="outline" size="sm" className="size-9 p-0">
                        <Link href="/barangay/profiling">
                            <ArrowLeft className="size-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Household & Youth Socioeconomic Survey Form</h1>
                        <p className="text-sm text-muted-foreground">
                            Profile constituents for <strong className="text-foreground">Brgy. {barangay.name}</strong> ({barangay.district_zone}). Input indicators are processed live by the sequential gradient-boosted XGBoost classifier.
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Section 1: Location & Household Identification */}
                    <Card className="border-border/60">
                        <CardHeader className="bg-muted/10 pb-3">
                            <CardTitle className="text-base flex items-center gap-2">
                                <MapPin className="size-4 text-emerald-600" />
                                Section 1: Household Identification & Jurisdiction
                            </CardTitle>
                            <CardDescription>
                                Strictly scoped to your assigned barangay jurisdiction
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="pt-4 grid gap-4 sm:grid-cols-3">
                            <div>
                                <Label htmlFor="hh-code">Unique Household Code *</Label>
                                <Input
                                    id="hh-code"
                                    required
                                    value={form.data.household_code}
                                    onChange={(e) => form.setData('household_code', e.target.value)}
                                    className="font-mono mt-1"
                                />
                                {form.errors.household_code && (
                                    <p className="text-xs text-rose-500 mt-1">{form.errors.household_code}</p>
                                )}
                            </div>

                            <div>
                                <Label>Barangay Jurisdiction (Locked)</Label>
                                <Input
                                    disabled
                                    value={`${barangay.name} (${barangay.code})`}
                                    className="mt-1 bg-muted/60 font-semibold"
                                />
                            </div>

                            <div>
                                <Label htmlFor="purok">Purok / Sitio *</Label>
                                <Input
                                    id="purok"
                                    required
                                    value={form.data.purok_sitio}
                                    onChange={(e) => form.setData('purok_sitio', e.target.value)}
                                    placeholder="e.g. Purok 3, Sitio Riverside"
                                    className="mt-1"
                                />
                            </div>

                            <div className="sm:col-span-3">
                                <Label htmlFor="street">Street Address / Landmark (Optional)</Label>
                                <Input
                                    id="street"
                                    value={form.data.street_address}
                                    onChange={(e) => form.setData('street_address', e.target.value)}
                                    placeholder="e.g. Near Barangay Health Center, Km. 3"
                                    className="mt-1"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Section 2: Household Head Information */}
                    <Card className="border-border/60">
                        <CardHeader className="bg-muted/10 pb-3">
                            <CardTitle className="text-base flex items-center gap-2">
                                <Users className="size-4 text-teal-600" />
                                Section 2: Household Head Demographic & Employment Profile
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4 space-y-4">
                            <div className="grid gap-4 sm:grid-cols-4">
                                <div>
                                    <Label htmlFor="h-fname">First Name *</Label>
                                    <Input
                                        id="h-fname"
                                        required
                                        value={form.data.head_first_name}
                                        onChange={(e) => form.setData('head_first_name', e.target.value)}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="h-mname">Middle Name</Label>
                                    <Input
                                        id="h-mname"
                                        value={form.data.head_middle_name}
                                        onChange={(e) => form.setData('head_middle_name', e.target.value)}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="h-lname">Last Name *</Label>
                                    <Input
                                        id="h-lname"
                                        required
                                        value={form.data.head_last_name}
                                        onChange={(e) => form.setData('head_last_name', e.target.value)}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="h-suffix">Suffix (Jr, III)</Label>
                                    <Input
                                        id="h-suffix"
                                        value={form.data.head_suffix}
                                        onChange={(e) => form.setData('head_suffix', e.target.value)}
                                        className="mt-1"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-4">
                                <div>
                                    <Label>Gender *</Label>
                                    <Select
                                        value={form.data.head_gender}
                                        onValueChange={(val) => form.setData('head_gender', val)}
                                    >
                                        <SelectTrigger className="mt-1">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Male">Male</SelectItem>
                                            <SelectItem value="Female">Female</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <Label>Civil Status *</Label>
                                    <Select
                                        value={form.data.head_civil_status}
                                        onValueChange={(val) => form.setData('head_civil_status', val)}
                                    >
                                        <SelectTrigger className="mt-1">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Married">Married</SelectItem>
                                            <SelectItem value="Single">Single</SelectItem>
                                            <SelectItem value="Widowed">Widowed</SelectItem>
                                            <SelectItem value="Separated">Separated</SelectItem>
                                            <SelectItem value="Live-in">Live-in Partner</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <Label htmlFor="h-bday">Birthdate *</Label>
                                    <Input
                                        id="h-bday"
                                        type="date"
                                        required
                                        value={form.data.head_birthdate}
                                        onChange={(e) => form.setData('head_birthdate', e.target.value)}
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="h-contact">Contact Number</Label>
                                    <Input
                                        id="h-contact"
                                        value={form.data.head_contact_number}
                                        onChange={(e) => form.setData('head_contact_number', e.target.value)}
                                        placeholder="0917-000-0000"
                                        className="mt-1"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <Label htmlFor="h-occ">Primary Occupation / Source of Livelihood</Label>
                                    <Input
                                        id="h-occ"
                                        value={form.data.head_occupation}
                                        onChange={(e) => form.setData('head_occupation', e.target.value)}
                                        placeholder="e.g. Pedicab Driver, Construction Worker, Farmer"
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <Label>Employment Status (Vulnerability Indicator) *</Label>
                                    <Select
                                        value={form.data.head_employment_status}
                                        onValueChange={(val) => form.setData('head_employment_status', val)}
                                    >
                                        <SelectTrigger className="mt-1">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Permanent / Regular Employment">Permanent / Regular Employment</SelectItem>
                                            <SelectItem value="Underemployed / Contractual">Underemployed / Contractual</SelectItem>
                                            <SelectItem value="Informal / Daily Wage Worker">Informal / Daily Wage / Seasonal Worker</SelectItem>
                                            <SelectItem value="Unemployed / Jobless">Unemployed / Jobless</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Section 3: Socioeconomic & Living Standards Survey Indicators */}
                    <Card className="border-border/60">
                        <CardHeader className="bg-muted/10 pb-3">
                            <CardTitle className="text-base flex items-center gap-2">
                                <Sparkles className="size-4 text-emerald-600" />
                                Section 3: DSWD & PSA Socioeconomic Survey Indicators
                            </CardTitle>
                            <CardDescription>
                                Input parameters mapped to official PSA food subsistence and poverty thresholds
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="pt-4 space-y-4">
                            <div className="grid gap-4 sm:grid-cols-3">
                                <div>
                                    <Label htmlFor="s-income">Monthly Household Family Income (₱) *</Label>
                                    <Input
                                        id="s-income"
                                        type="number"
                                        required
                                        min="0"
                                        value={form.data.monthly_income}
                                        onChange={(e) => form.setData('monthly_income', Number(e.target.value))}
                                        className="font-bold text-emerald-700 dark:text-emerald-400 mt-1"
                                    />
                                    <p className="text-[11px] text-muted-foreground mt-1">
                                        Per capita = ₱{(form.data.monthly_income / Math.max(1, form.data.total_members)).toFixed(2)} (PSA Poverty line: ₱2,969.00)
                                    </p>
                                </div>

                                <div>
                                    <Label htmlFor="s-members">Total Family Size / Members *</Label>
                                    <Input
                                        id="s-members"
                                        type="number"
                                        required
                                        min="1"
                                        value={form.data.total_members}
                                        onChange={(e) => form.setData('total_members', Number(e.target.value))}
                                        className="mt-1 font-semibold"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="s-dep">Number of Dependents (Children, PWD, Elderly) *</Label>
                                    <Input
                                        id="s-dep"
                                        type="number"
                                        required
                                        min="0"
                                        value={form.data.dependents_count}
                                        onChange={(e) => form.setData('dependents_count', Number(e.target.value))}
                                        className="mt-1"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <Label>Housing Wall & Roof Materials *</Label>
                                    <Select
                                        value={form.data.housing_material}
                                        onValueChange={(val) => form.setData('housing_material', val)}
                                    >
                                        <SelectTrigger className="mt-1">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Concrete / Sturdy Brick & Steel">Concrete / Sturdy Brick & Steel</SelectItem>
                                            <SelectItem value="Semi-Concrete / Mixed Wood">Semi-Concrete / Mixed Wood</SelectItem>
                                            <SelectItem value="Light Materials (Wood / Bamboo / Nipa)">Light Materials (Wood / Bamboo / Nipa)</SelectItem>
                                            <SelectItem value="Makeshift / Salvaged / Scrap Materials">Makeshift / Salvaged / Scrap Materials</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <Label>Drinking Water Source *</Label>
                                    <Select
                                        value={form.data.water_source}
                                        onValueChange={(val) => form.setData('water_source', val)}
                                    >
                                        <SelectTrigger className="mt-1">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Piped Water to Dwelling (Water District)">Piped Water to Dwelling (Water District)</SelectItem>
                                            <SelectItem value="Shared Faucet / Community Standpipe">Shared Faucet / Community Standpipe</SelectItem>
                                            <SelectItem value="Unsafe Source / Dug Well / Surface River">Unsafe Source / Dug Well / Surface River</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <Label>Toilet & Sanitation Facility *</Label>
                                    <Select
                                        value={form.data.sanitation_facility}
                                        onValueChange={(val) => form.setData('sanitation_facility', val)}
                                    >
                                        <SelectTrigger className="mt-1">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Own Flush / Sanitary Pit Toilet">Own Flush / Sanitary Pit Toilet</SelectItem>
                                            <SelectItem value="Shared Toilet / Pit Latrine">Shared Toilet / Pit Latrine</SelectItem>
                                            <SelectItem value="None / Open Defecation">None / Open Defecation</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <Label>Source of Electricity / Lighting *</Label>
                                    <Select
                                        value={form.data.electricity_source}
                                        onValueChange={(val) => form.setData('electricity_source', val)}
                                    >
                                        <SelectTrigger className="mt-1">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Own Electric Meter (DASURECO)">Own Electric Meter (DASURECO)</SelectItem>
                                            <SelectItem value="Shared / Sub-metered Connection">Shared / Sub-metered Connection</SelectItem>
                                            <SelectItem value="None / Kerosene Lamp / Battery">None / Kerosene Lamp / Battery</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            {/* Checkbox Vulnerability Shocks */}
                            <div className="rounded-lg border p-4 bg-muted/20 space-y-3">
                                <Label className="text-xs font-semibold text-muted-foreground uppercase">
                                    Special Protection & Vulnerability Markers
                                </Label>
                                <div className="grid gap-3 sm:grid-cols-3">
                                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                                        <Checkbox
                                            checked={form.data.is_4ps_beneficiary}
                                            onCheckedChange={(checked) => form.setData('is_4ps_beneficiary', Boolean(checked))}
                                        />
                                        <span>4Ps Beneficiary Household</span>
                                    </label>

                                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                                        <Checkbox
                                            checked={form.data.has_pwd_member}
                                            onCheckedChange={(checked) => form.setData('has_pwd_member', Boolean(checked))}
                                        />
                                        <span>Has PWD Member</span>
                                    </label>

                                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                                        <Checkbox
                                            checked={form.data.has_senior_member}
                                            onCheckedChange={(checked) => form.setData('has_senior_member', Boolean(checked))}
                                        />
                                        <span>Has Senior Citizen (60+)</span>
                                    </label>

                                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                                        <Checkbox
                                            checked={form.data.is_solo_parent}
                                            onCheckedChange={(checked) => form.setData('is_solo_parent', Boolean(checked))}
                                        />
                                        <span>Solo Parent Head</span>
                                    </label>

                                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                                        <Checkbox
                                            checked={form.data.is_indigenous_people}
                                            onCheckedChange={(checked) => form.setData('is_indigenous_people', Boolean(checked))}
                                        />
                                        <span>Indigenous People (IP) Tribe</span>
                                    </label>

                                    {form.data.is_indigenous_people && (
                                        <Input
                                            placeholder="Tribe name (e.g. Bagobo-Tagabawa)"
                                            value={form.data.ip_tribe_name}
                                            onChange={(e) => form.setData('ip_tribe_name', e.target.value)}
                                            className="text-xs"
                                        />
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Section 4: Family & Youth Members Profiling (3.2) */}
                    <Card className="border-border/60">
                        <CardHeader className="flex flex-row items-center justify-between pb-3 bg-muted/10">
                            <div>
                                <CardTitle className="text-base flex items-center gap-2">
                                    <GraduationCap className="size-4 text-emerald-600" />
                                    Section 4: Family & Youth Members Profiling (School Attendance & Employment)
                                </CardTitle>
                                <CardDescription>
                                    Minors (15-17) out of school automatically receive ALS recommendations; Young adults (18-30) unemployed receive TESDA/livelihood recommendations.
                                </CardDescription>
                            </div>

                            <Button type="button" onClick={addMemberRow} size="sm" variant="outline" className="border-emerald-600 text-emerald-700 dark:text-emerald-300">
                                <Plus className="mr-1.5 size-3.5" /> Add Member
                            </Button>
                        </CardHeader>
                        <CardContent className="pt-4 space-y-4">
                            {form.data.members.map((m, idx) => (
                                <div key={idx} className="rounded-xl border p-4 bg-card/60 space-y-3 relative">
                                    <div className="flex items-center justify-between border-b pb-2">
                                        <span className="font-semibold text-xs text-muted-foreground uppercase">
                                            Member #{idx + 1}
                                        </span>
                                        {form.data.members.length > 1 && (
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => removeMemberRow(idx)}
                                                className="size-7 p-0 text-rose-500 hover:text-rose-700"
                                            >
                                                <Trash2 className="size-3.5" />
                                            </Button>
                                        )}
                                    </div>

                                    <div className="grid gap-3 sm:grid-cols-4">
                                        <div>
                                            <Label className="text-xs">First Name *</Label>
                                            <Input
                                                required
                                                value={m.first_name}
                                                onChange={(e) => updateMemberField(idx, 'first_name', e.target.value)}
                                                className="mt-1"
                                                placeholder="e.g. John"
                                            />
                                        </div>
                                        <div>
                                            <Label className="text-xs">Last Name *</Label>
                                            <Input
                                                required
                                                value={m.last_name}
                                                onChange={(e) => updateMemberField(idx, 'last_name', e.target.value)}
                                                className="mt-1"
                                                placeholder="e.g. Santos"
                                            />
                                        </div>
                                        <div>
                                            <Label className="text-xs">Relationship to Head *</Label>
                                            <Select
                                                value={m.relationship_to_head}
                                                onValueChange={(val) => updateMemberField(idx, 'relationship_to_head', val)}
                                            >
                                                <SelectTrigger className="mt-1">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Spouse">Spouse</SelectItem>
                                                    <SelectItem value="Child">Child</SelectItem>
                                                    <SelectItem value="Grandchild">Grandchild</SelectItem>
                                                    <SelectItem value="Parent">Parent</SelectItem>
                                                    <SelectItem value="Sibling">Sibling</SelectItem>
                                                    <SelectItem value="Other Relative">Other Relative</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div>
                                            <Label className="text-xs">Birthdate *</Label>
                                            <Input
                                                type="date"
                                                required
                                                value={m.birthdate}
                                                onChange={(e) => updateMemberField(idx, 'birthdate', e.target.value)}
                                                className="mt-1"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid gap-3 sm:grid-cols-3">
                                        <div>
                                            <Label className="text-xs">School Attendance (Youth Focus) *</Label>
                                            <Select
                                                value={m.school_attendance}
                                                onValueChange={(val) => updateMemberField(idx, 'school_attendance', val)}
                                            >
                                                <SelectTrigger className="mt-1">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Attending School">Attending School (Enrolled)</SelectItem>
                                                    <SelectItem value="Out of School (Dropped out)">Out of School (Dropped out / Not Enrolled)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div>
                                            <Label className="text-xs">Highest Educational Attainment *</Label>
                                            <Select
                                                value={m.highest_educational_attainment}
                                                onValueChange={(val) => updateMemberField(idx, 'highest_educational_attainment', val)}
                                            >
                                                <SelectTrigger className="mt-1">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="No Formal Education">No Formal Education</SelectItem>
                                                    <SelectItem value="Elementary Undergraduate">Elementary Undergraduate</SelectItem>
                                                    <SelectItem value="Elementary Graduate">Elementary Graduate</SelectItem>
                                                    <SelectItem value="High School Undergraduate">High School Undergraduate</SelectItem>
                                                    <SelectItem value="High School Graduate">High School Graduate</SelectItem>
                                                    <SelectItem value="Vocational / College Level">Vocational / College Level</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div>
                                            <Label className="text-xs">Employment Status *</Label>
                                            <Select
                                                value={m.employment_status}
                                                onValueChange={(val) => updateMemberField(idx, 'employment_status', val)}
                                            >
                                                <SelectTrigger className="mt-1">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Student">Student</SelectItem>
                                                    <SelectItem value="Unemployed">Unemployed / Seeking Work</SelectItem>
                                                    <SelectItem value="Informal / Daily Worker">Informal / Daily Worker</SelectItem>
                                                    <SelectItem value="Employed">Employed</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    {/* Submit Bar */}
                    <div className="flex items-center justify-end gap-3 pt-2">
                        <Button asChild variant="outline">
                            <Link href="/barangay/profiling">Cancel</Link>
                        </Button>
                        <Button type="submit" disabled={form.processing} className="bg-emerald-600 text-white hover:bg-emerald-700 font-semibold px-8 shadow-lg">
                            <Save className="mr-2 size-4" />
                            {form.processing ? 'Running XGBoost Triage...' : 'Save Profile & Run XGBoost'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

BarangayProfilingCreate.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Barangay Profiling', href: '/barangay/profiling' },
        { title: 'New Household Survey', href: '/barangay/profiling/create' },
    ],
};
