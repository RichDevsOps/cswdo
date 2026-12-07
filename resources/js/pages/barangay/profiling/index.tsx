import { Head, Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    CheckCircle2,
    Clock,
    Edit2,
    Eye,
    GraduationCap,
    HeartHandshake,
    Home,
    MapPin,
    Plus,
    Search,
    Trash2,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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

interface MemberSummary {
    id: number;
    age: number;
    is_youth: boolean;
    als_recommended: boolean;
    tesda_recommended: boolean;
}

interface HouseholdItem {
    id: number;
    household_code: string;
    purok_sitio: string;
    head_first_name: string;
    head_last_name: string;
    head_employment_status: string;
    monthly_income: number;
    per_capita_income: number;
    total_members: number;
    dependents_count: number;
    vulnerability_level: string;
    vulnerability_score: number;
    assistance_status: string;
    created_at: string;
    members?: MemberSummary[];
}

interface ProfilingIndexProps {
    households: {
        data: HouseholdItem[];
        current_page: number;
        last_page: number;
        total: number;
    };
    assignedBarangay: {
        id: number;
        name: string;
        code: string;
        district_zone: string;
        captain_name: string;
    };
    filters: {
        search?: string;
        vulnerability_level?: string;
    };
}

export default function BarangayProfilingIndex({
    households,
    assignedBarangay,
    filters,
}: ProfilingIndexProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedLevel, setSelectedLevel] = useState(filters.vulnerability_level || 'all');

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: `Brgy. ${assignedBarangay.name}`, href: '/barangay/profiling' },
        { title: 'Household Profiling', href: '/barangay/profiling' },
    ];

    const handleFilterChange = (overrides: Record<string, string>) => {
        const query: Record<string, string> = {
            search,
            vulnerability_level: selectedLevel === 'all' ? '' : selectedLevel,
            ...overrides,
        };
        Object.keys(query).forEach((k) => !query[k] && delete query[k]);
        router.get('/barangay/profiling', query, { preserveState: true, replace: true });
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        handleFilterChange({ search });
    };

    const handleDelete = (hh: HouseholdItem) => {
        if (confirm(`Delete household profile "${hh.household_code}" (${hh.head_first_name} ${hh.head_last_name})?`)) {
            router.delete(`/barangay/profiling/${hh.id}`);
        }
    };

    return (
        <>
            <Head title={`Household Profiling - Brgy. ${assignedBarangay.name}`} />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                            <MapPin className="size-3.5" /> Barangay Jurisdiction: {assignedBarangay.name} ({assignedBarangay.code})
                        </div>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight">Household & Youth Profiling</h1>
                        <p className="text-sm text-muted-foreground">
                            Barangay Level Objectives 3.1 & 3.2: CRUD household and youth socioeconomic profiling data within your assigned jurisdiction.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button asChild className="bg-emerald-600 text-white hover:bg-emerald-700 shadow-md">
                            <Link href="/barangay/profiling/create">
                                <Plus className="mr-2 size-4" /> Profile New Household
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Filters */}
                <Card className="border-border/60">
                    <CardContent className="pt-6">
                        <form onSubmit={handleSearch} className="grid gap-4 sm:grid-cols-3">
                            <div className="sm:col-span-2">
                                <Label htmlFor="p-search" className="text-xs">Search Household Code / Head Name / Purok</Label>
                                <div className="relative mt-1">
                                    <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                                    <Input
                                        id="p-search"
                                        placeholder="Search by code, family name, or purok..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="pl-9"
                                    />
                                </div>
                            </div>

                            <div>
                                <Label className="text-xs">Vulnerability Priority Level</Label>
                                <Select
                                    value={selectedLevel}
                                    onValueChange={(val) => {
                                        setSelectedLevel(val);
                                        handleFilterChange({ vulnerability_level: val === 'all' ? '' : val });
                                    }}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="All Priority Levels" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Vulnerability Levels</SelectItem>
                                        <SelectItem value="High Priority">High Priority (Urgent)</SelectItem>
                                        <SelectItem value="Moderate Priority">Moderate Priority</SelectItem>
                                        <SelectItem value="Low Priority">Low Priority</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Profiles Table */}
                <Card className="border-border/60">
                    <CardHeader className="flex flex-row items-center justify-between pb-3">
                        <div>
                            <CardTitle className="text-base">Barangay Profiling Register: {assignedBarangay.name}</CardTitle>
                            <CardDescription>
                                Showing {households.data.length} of {households.total} registered families in {assignedBarangay.name}
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
                                    <tr>
                                        <th className="px-6 py-3.5">Household Code & Head</th>
                                        <th className="px-6 py-3.5">Purok / Sitio</th>
                                        <th className="px-6 py-3.5">Monthly Income</th>
                                        <th className="px-6 py-3.5">Family & Dependents</th>
                                        <th className="px-6 py-3.5">XGBoost Vulnerability</th>
                                        <th className="px-6 py-3.5">CSWDO Assistance</th>
                                        <th className="px-6 py-3.5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/60">
                                    {households.data.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} className="py-8 text-center text-muted-foreground">
                                                No profiled households found in this barangay yet. Click "Profile New Household" to get started.
                                            </td>
                                        </tr>
                                    ) : (
                                        households.data.map((hh) => (
                                            <tr key={hh.id} className="transition-colors hover:bg-muted/20">
                                                <td className="px-6 py-4">
                                                    <div className="font-semibold text-foreground">
                                                        {hh.head_first_name} {hh.head_last_name}
                                                    </div>
                                                    <div className="text-xs font-mono text-muted-foreground">
                                                        {hh.household_code}
                                                    </div>
                                                    <div className="text-xs text-neutral-500">
                                                        {hh.head_employment_status}
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="font-medium text-foreground">{hh.purok_sitio}</div>
                                                    <div className="text-xs text-muted-foreground">Brgy. {assignedBarangay.name}</div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="font-bold text-foreground">
                                                        ₱{Number(hh.monthly_income).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        ₱{Number(hh.per_capita_income).toLocaleString('en-US', { minimumFractionDigits: 2 })} / person
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div>{hh.total_members} total members</div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {hh.dependents_count} dependents
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <Badge
                                                        className={
                                                            hh.vulnerability_level === 'High Priority'
                                                                ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30 font-semibold'
                                                                : hh.vulnerability_level === 'Moderate Priority'
                                                                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30 font-semibold'
                                                                  : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 font-semibold'
                                                        }
                                                    >
                                                        {hh.vulnerability_level}
                                                    </Badge>
                                                    <div className="text-xs font-mono text-muted-foreground mt-0.5">
                                                        Score: {(hh.vulnerability_score * 100).toFixed(1)}%
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <Badge variant="outline" className="text-xs">
                                                        {hh.assistance_status}
                                                    </Badge>
                                                </td>

                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <Button asChild size="sm" variant="ghost" className="size-8 p-0" title="Edit Profile">
                                                            <Link href={`/barangay/profiling/${hh.id}/edit`}>
                                                                <Edit2 className="size-4" />
                                                            </Link>
                                                        </Button>

                                                        <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            onClick={() => handleDelete(hh)}
                                                            className="size-8 p-0 text-rose-600 hover:text-rose-700"
                                                            title="Delete Profile"
                                                        >
                                                            <Trash2 className="size-4" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

BarangayProfilingIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Barangay Profiling', href: '/barangay/profiling' },
    ],
};
