import { Head, Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowUpDown,
    CheckCircle2,
    Eye,
    FileSpreadsheet,
    GraduationCap,
    MapPin,
    RefreshCw,
    Search,
    SlidersHorizontal,
    Sparkles,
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

interface BarangayOption {
    id: number;
    name: string;
    code: string;
}

interface HouseholdItem {
    id: number;
    household_code: string;
    barangay_id: number;
    purok_sitio: string;
    head_first_name: string;
    head_last_name: string;
    head_occupation: string | null;
    head_employment_status: string;
    monthly_income: number;
    per_capita_income: number;
    total_members: number;
    dependents_count: number;
    minors_15_17_count: number;
    young_adults_18_30_count: number;
    out_of_school_youth_count: number;
    vulnerability_score: number;
    vulnerability_level: string;
    ml_confidence: number;
    assistance_status: string;
    barangay?: { name: string; code: string };
    youth_count: number;
    als_count: number;
    tesda_count: number;
}

interface HouseholdIndexProps {
    households: {
        data: HouseholdItem[];
        current_page: number;
        last_page: number;
        total: number;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    barangays: BarangayOption[];
    filters: {
        search?: string;
        vulnerability_level?: string;
        barangay_id?: string;
        youth_bracket?: string;
        assistance_status?: string;
        sort_by?: string;
        sort_order?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'CSWDO Operations', href: '/cswdo/households' },
    { title: 'Consolidated Household Profiles', href: '/cswdo/households' },
];

export default function HouseholdConsolidationIndex({
    households,
    barangays,
    filters,
}: HouseholdIndexProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedLevel, setSelectedLevel] = useState(filters.vulnerability_level || 'all');
    const [selectedBarangay, setSelectedBarangay] = useState(filters.barangay_id || 'all');
    const [selectedYouthBracket, setSelectedYouthBracket] = useState(filters.youth_bracket || 'all');
    const [selectedSort, setSelectedSort] = useState(filters.sort_by || 'vulnerability_score');

    const handleFilterChange = (overrides: Record<string, string>) => {
        const query: Record<string, string> = {
            search,
            vulnerability_level: selectedLevel === 'all' ? '' : selectedLevel,
            barangay_id: selectedBarangay === 'all' ? '' : selectedBarangay,
            youth_bracket: selectedYouthBracket === 'all' ? '' : selectedYouthBracket,
            sort_by: selectedSort,
            ...overrides,
        };

        Object.keys(query).forEach((k) => !query[k] && delete query[k]);
        router.get('/cswdo/households', query, { preserveState: true, replace: true });
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleFilterChange({ search });
    };

    const handleReclassify = (id: number) => {
        router.post(`/cswdo/households/${id}/reclassify`, {}, { preserveScroll: true });
    };

    return (
        <>
            <Head title="Consolidated Household Profiles - CSWDO Digos City" />

            <div className="flex flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Consolidated Household Profiles</h1>
                    <p className="text-sm text-muted-foreground">
                        CSWDO Objectives 2.1 & 2.2: City-wide profile consolidation across all 26 Digos City barangays with XGBoost vulnerability filtering and youth sorting.
                    </p>
                </div>

                {/* Filter and Sorting Panel */}
                <Card className="border-border/60">
                    <CardContent className="pt-6">
                        <form onSubmit={handleSearchSubmit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                            {/* Search */}
                            <div>
                                <Label htmlFor="hh-search" className="text-xs">Search Family Name / Code</Label>
                                <div className="relative mt-1">
                                    <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                                    <Input
                                        id="hh-search"
                                        placeholder="Search household..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="pl-9"
                                    />
                                </div>
                            </div>

                            {/* Vulnerability Level Filter (2.2) */}
                            <div>
                                <Label className="text-xs">Vulnerability Score Level</Label>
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
                                        <SelectItem value="Low Priority">Low Priority (Self-Sustaining)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Barangay Location Filter (2.2) */}
                            <div>
                                <Label className="text-xs">Barangay Location (26 Barangays)</Label>
                                <Select
                                    value={selectedBarangay}
                                    onValueChange={(val) => {
                                        setSelectedBarangay(val);
                                        handleFilterChange({ barangay_id: val === 'all' ? '' : val });
                                    }}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="City-wide (All)" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">City-wide (All 26 Barangays)</SelectItem>
                                        {barangays.map((b) => (
                                            <SelectItem key={b.id} value={String(b.id)}>
                                                {b.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Youth Age Bracket Filter (2.2) */}
                            <div>
                                <Label className="text-xs">Youth Age Bracket / Needs</Label>
                                <Select
                                    value={selectedYouthBracket}
                                    onValueChange={(val) => {
                                        setSelectedYouthBracket(val);
                                        handleFilterChange({ youth_bracket: val === 'all' ? '' : val });
                                    }}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="All Demographics" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Demographics</SelectItem>
                                        <SelectItem value="minors_15_17">Minors (Ages 15 to 17)</SelectItem>
                                        <SelectItem value="youth_18_30">Young Adults (Ages 18 to 30)</SelectItem>
                                        <SelectItem value="out_of_school">Out-of-School Youth (OSCY)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Sorting (2.2) */}
                            <div>
                                <Label className="text-xs">Sort By</Label>
                                <Select
                                    value={selectedSort}
                                    onValueChange={(val) => {
                                        setSelectedSort(val);
                                        handleFilterChange({ sort_by: val });
                                    }}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="Sort by" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="vulnerability_score">Vulnerability Score (Highest First)</SelectItem>
                                        <SelectItem value="monthly_income">Monthly Family Income</SelectItem>
                                        <SelectItem value="total_members">Family Size / Dependents</SelectItem>
                                        <SelectItem value="created_at">Date Profiled</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Consolidated Table */}
                <Card className="border-border/60">
                    <CardHeader className="flex flex-row items-center justify-between pb-3">
                        <div>
                            <CardTitle className="text-base">City-wide Profiling Register</CardTitle>
                            <CardDescription>
                                Showing {households.data.length} of {households.total} consolidated household records
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
                                    <tr>
                                        <th className="px-6 py-3.5">Household & Head</th>
                                        <th className="px-6 py-3.5">Barangay & Purok</th>
                                        <th className="px-6 py-3.5">Income & Per Capita</th>
                                        <th className="px-6 py-3.5">Youth Demographics</th>
                                        <th className="px-6 py-3.5">XGBoost Vulnerability</th>
                                        <th className="px-6 py-3.5">Assistance Status</th>
                                        <th className="px-6 py-3.5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/60">
                                    {households.data.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} className="py-8 text-center text-muted-foreground">
                                                No household profiles match the specified filters.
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
                                                        {hh.head_employment_status} &bull; {hh.total_members} members
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-1 font-medium">
                                                        <MapPin className="size-3.5 text-emerald-600" />
                                                        <span>{hh.barangay?.name || 'Digos'}</span>
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">{hh.purok_sitio}</div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="font-semibold">
                                                        ₱{Number(hh.monthly_income).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        ₱{Number(hh.per_capita_income).toLocaleString('en-US', { minimumFractionDigits: 2 })} / cap
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="space-y-1 text-xs">
                                                        <div>{hh.minors_15_17_count} Minors (15-17) &bull; {hh.young_adults_18_30_count} Adults (18-30)</div>
                                                        {hh.out_of_school_youth_count > 0 && (
                                                            <Badge variant="outline" className="border-rose-500/40 text-rose-600 dark:text-rose-400 font-semibold text-[10px]">
                                                                {hh.out_of_school_youth_count} Out of School
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="space-y-1">
                                                        <VulnerabilityBadge level={hh.vulnerability_level} />
                                                        <div className="text-xs font-mono text-muted-foreground">
                                                            Score: {(hh.vulnerability_score * 100).toFixed(1)}% (Conf: {(hh.ml_confidence * 100).toFixed(0)}%)
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <Badge variant="secondary" className="text-xs font-normal">
                                                        {hh.assistance_status}
                                                    </Badge>
                                                </td>

                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            onClick={() => handleReclassify(hh.id)}
                                                            className="size-8 p-0"
                                                            title="Re-run XGBoost inference"
                                                        >
                                                            <RefreshCw className="size-3.5 text-muted-foreground" />
                                                        </Button>

                                                        <Button asChild size="sm" variant="outline" className="border-border">
                                                            <Link href={`/cswdo/households/${hh.id}`}>
                                                                <Eye className="mr-1.5 size-3.5" /> Dossier
                                                            </Link>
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

function VulnerabilityBadge({ level }: { level: string }) {
    switch (level) {
        case 'High Priority':
            return (
                <Badge className="bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30 font-semibold">
                    <AlertTriangle className="mr-1 size-3" /> High Priority
                </Badge>
            );
        case 'Moderate Priority':
            return (
                <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30 font-semibold">
                    Moderate Priority
                </Badge>
            );
        default:
            return (
                <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 font-semibold">
                    <CheckCircle2 className="mr-1 size-3" /> Low Priority
                </Badge>
            );
    }
}

HouseholdConsolidationIndex.layout = { breadcrumbs };
