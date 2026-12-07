import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    GraduationCap,
    Home,
    MapPin,
    Save,
    Sparkles,
    Users,
} from 'lucide-react';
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

interface EditProps {
    household: {
        id: number;
        household_code: string;
        purok_sitio: string;
        street_address: string | null;
        head_first_name: string;
        head_middle_name: string | null;
        head_last_name: string;
        head_suffix: string | null;
        head_gender: string;
        head_civil_status: string;
        head_birthdate: string;
        head_contact_number: string | null;
        head_occupation: string | null;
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
        ip_tribe_name: string | null;
        has_pwd_member: boolean;
        has_senior_member: boolean;
        is_solo_parent: boolean;
        vulnerability_level: string;
        vulnerability_score: number;
    };
}

export default function BarangayProfilingEdit({ household }: EditProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Barangay Profiling', href: '/barangay/profiling' },
        { title: `Edit ${household.household_code}`, href: `/barangay/profiling/${household.id}/edit` },
    ];

    const form = useForm({
        purok_sitio: household.purok_sitio,
        street_address: household.street_address || '',
        head_first_name: household.head_first_name,
        head_middle_name: household.head_middle_name || '',
        head_last_name: household.head_last_name,
        head_suffix: household.head_suffix || '',
        head_gender: household.head_gender,
        head_civil_status: household.head_civil_status,
        head_birthdate: household.head_birthdate,
        head_contact_number: household.head_contact_number || '',
        head_occupation: household.head_occupation || '',
        head_employment_status: household.head_employment_status,
        monthly_income: household.monthly_income,
        total_members: household.total_members,
        dependents_count: household.dependents_count,
        housing_material: household.housing_material,
        water_source: household.water_source,
        sanitation_facility: household.sanitation_facility,
        electricity_source: household.electricity_source,
        is_4ps_beneficiary: household.is_4ps_beneficiary,
        is_indigenous_people: household.is_indigenous_people,
        ip_tribe_name: household.ip_tribe_name || '',
        has_pwd_member: household.has_pwd_member,
        has_senior_member: household.has_senior_member,
        is_solo_parent: household.is_solo_parent,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.put(`/barangay/profiling/${household.id}`);
    };

    return (
        <>
            <Head title={`Edit Household - ${household.household_code}`} />

            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center gap-3">
                    <Button asChild variant="outline" size="sm" className="size-9 p-0">
                        <Link href="/barangay/profiling">
                            <ArrowLeft className="size-4" />
                        </Link>
                    </Button>
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-2xl font-bold tracking-tight">
                                Edit Profile: {household.head_first_name} {household.head_last_name}
                            </h1>
                            <span className="font-mono text-sm text-muted-foreground bg-muted px-2 py-0.5 rounded">
                                {household.household_code}
                            </span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Saving updates will automatically trigger the XGBoost algorithm to re-evaluate this household's priority score.
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Location */}
                    <Card className="border-border/60">
                        <CardHeader className="bg-muted/10 pb-3">
                            <CardTitle className="text-base">Location</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4 grid gap-4 sm:grid-cols-2">
                            <div>
                                <Label htmlFor="ep-purok">Purok / Sitio *</Label>
                                <Input
                                    id="ep-purok"
                                    required
                                    value={form.data.purok_sitio}
                                    onChange={(e) => form.setData('purok_sitio', e.target.value)}
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <Label htmlFor="ep-street">Street Address / Landmark</Label>
                                <Input
                                    id="ep-street"
                                    value={form.data.street_address}
                                    onChange={(e) => form.setData('street_address', e.target.value)}
                                    className="mt-1"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Head Info */}
                    <Card className="border-border/60">
                        <CardHeader className="bg-muted/10 pb-3">
                            <CardTitle className="text-base">Household Head Information</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4 space-y-4">
                            <div className="grid gap-4 sm:grid-cols-4">
                                <div>
                                    <Label>First Name *</Label>
                                    <Input
                                        required
                                        value={form.data.head_first_name}
                                        onChange={(e) => form.setData('head_first_name', e.target.value)}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label>Middle Name</Label>
                                    <Input
                                        value={form.data.head_middle_name}
                                        onChange={(e) => form.setData('head_middle_name', e.target.value)}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label>Last Name *</Label>
                                    <Input
                                        required
                                        value={form.data.head_last_name}
                                        onChange={(e) => form.setData('head_last_name', e.target.value)}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label>Suffix</Label>
                                    <Input
                                        value={form.data.head_suffix}
                                        onChange={(e) => form.setData('head_suffix', e.target.value)}
                                        className="mt-1"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-4">
                                <div>
                                    <Label>Gender</Label>
                                    <Select
                                        value={form.data.head_gender}
                                        onValueChange={(val) => form.setData('head_gender', val)}
                                    >
                                        <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Male">Male</SelectItem>
                                            <SelectItem value="Female">Female</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>Civil Status</Label>
                                    <Select
                                        value={form.data.head_civil_status}
                                        onValueChange={(val) => form.setData('head_civil_status', val)}
                                    >
                                        <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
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
                                    <Label>Birthdate</Label>
                                    <Input
                                        type="date"
                                        required
                                        value={form.data.head_birthdate}
                                        onChange={(e) => form.setData('head_birthdate', e.target.value)}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label>Contact Number</Label>
                                    <Input
                                        value={form.data.head_contact_number}
                                        onChange={(e) => form.setData('head_contact_number', e.target.value)}
                                        className="mt-1"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <Label>Occupation</Label>
                                    <Input
                                        value={form.data.head_occupation}
                                        onChange={(e) => form.setData('head_occupation', e.target.value)}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label>Employment Status</Label>
                                    <Select
                                        value={form.data.head_employment_status}
                                        onValueChange={(val) => form.setData('head_employment_status', val)}
                                    >
                                        <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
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

                    {/* Socioeconomic Indicators */}
                    <Card className="border-border/60">
                        <CardHeader className="bg-muted/10 pb-3">
                            <CardTitle className="text-base">Socioeconomic & Living Conditions</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4 space-y-4">
                            <div className="grid gap-4 sm:grid-cols-3">
                                <div>
                                    <Label>Monthly Income (₱) *</Label>
                                    <Input
                                        type="number"
                                        required
                                        min="0"
                                        value={form.data.monthly_income}
                                        onChange={(e) => form.setData('monthly_income', Number(e.target.value))}
                                        className="mt-1 font-bold text-emerald-700 dark:text-emerald-400"
                                    />
                                </div>
                                <div>
                                    <Label>Total Members *</Label>
                                    <Input
                                        type="number"
                                        required
                                        min="1"
                                        value={form.data.total_members}
                                        onChange={(e) => form.setData('total_members', Number(e.target.value))}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label>Dependents *</Label>
                                    <Input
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
                                    <Label>Housing Materials</Label>
                                    <Select
                                        value={form.data.housing_material}
                                        onValueChange={(val) => form.setData('housing_material', val)}
                                    >
                                        <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Concrete / Sturdy Brick & Steel">Concrete / Sturdy Brick & Steel</SelectItem>
                                            <SelectItem value="Semi-Concrete / Mixed Wood">Semi-Concrete / Mixed Wood</SelectItem>
                                            <SelectItem value="Light Materials (Wood / Bamboo / Nipa)">Light Materials (Wood / Bamboo / Nipa)</SelectItem>
                                            <SelectItem value="Makeshift / Salvaged / Scrap Materials">Makeshift / Salvaged / Scrap Materials</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>Water Source</Label>
                                    <Select
                                        value={form.data.water_source}
                                        onValueChange={(val) => form.setData('water_source', val)}
                                    >
                                        <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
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
                                    <Label>Sanitation Facility</Label>
                                    <Select
                                        value={form.data.sanitation_facility}
                                        onValueChange={(val) => form.setData('sanitation_facility', val)}
                                    >
                                        <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Own Flush / Sanitary Pit Toilet">Own Flush / Sanitary Pit Toilet</SelectItem>
                                            <SelectItem value="Shared Toilet / Pit Latrine">Shared Toilet / Pit Latrine</SelectItem>
                                            <SelectItem value="None / Open Defecation">None / Open Defecation</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>Electricity Source</Label>
                                    <Select
                                        value={form.data.electricity_source}
                                        onValueChange={(val) => form.setData('electricity_source', val)}
                                    >
                                        <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Own Electric Meter (DASURECO)">Own Electric Meter (DASURECO)</SelectItem>
                                            <SelectItem value="Shared / Sub-metered Connection">Shared / Sub-metered Connection</SelectItem>
                                            <SelectItem value="None / Kerosene Lamp / Battery">None / Kerosene Lamp / Battery</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            {/* Checkboxes */}
                            <div className="grid gap-3 sm:grid-cols-3 pt-2">
                                <label className="flex items-center gap-2 text-sm cursor-pointer">
                                    <Checkbox
                                        checked={form.data.is_4ps_beneficiary}
                                        onCheckedChange={(c) => form.setData('is_4ps_beneficiary', Boolean(c))}
                                    />
                                    <span>4Ps Beneficiary</span>
                                </label>
                                <label className="flex items-center gap-2 text-sm cursor-pointer">
                                    <Checkbox
                                        checked={form.data.has_pwd_member}
                                        onCheckedChange={(c) => form.setData('has_pwd_member', Boolean(c))}
                                    />
                                    <span>Has PWD Member</span>
                                </label>
                                <label className="flex items-center gap-2 text-sm cursor-pointer">
                                    <Checkbox
                                        checked={form.data.has_senior_member}
                                        onCheckedChange={(c) => form.setData('has_senior_member', Boolean(c))}
                                    />
                                    <span>Has Senior Citizen</span>
                                </label>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex items-center justify-end gap-3">
                        <Button asChild variant="outline">
                            <Link href="/barangay/profiling">Cancel</Link>
                        </Button>
                        <Button type="submit" disabled={form.processing} className="bg-emerald-600 text-white hover:bg-emerald-700">
                            <Save className="mr-2 size-4" /> Save & Re-evaluate
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

BarangayProfilingEdit.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Barangay Profiling', href: '/barangay/profiling' },
    ],
};
