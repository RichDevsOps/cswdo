import { Head, router } from '@inertiajs/react';
import {
    CheckCircle2,
    Clock,
    FileSpreadsheet,
    HeartHandshake,
    MapPin,
    Search,
    Shield,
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

interface AssignmentItem {
    id: number;
    batch_reference: string;
    status: 'Pending Review' | 'Approved' | 'Disbursed' | 'Completed' | 'Cancelled';
    grant_amount: number;
    approval_notes: string | null;
    assigned_at: string;
    completed_at: string | null;
    household?: {
        household_code: string;
        head_first_name: string;
        head_last_name: string;
        purok_sitio: string;
    };
    member?: {
        first_name: string;
        last_name: string;
        age: number;
    };
    program?: {
        name: string;
        code: string;
        category: string;
    };
    approvedByUser?: {
        name: string;
    };
}

interface TrackingPageProps {
    assignments: {
        data: AssignmentItem[];
        current_page: number;
        last_page: number;
        total: number;
    };
    barangay: {
        id: number;
        name: string;
        code: string;
        district_zone: string;
    };
    stats: {
        total: number;
        pending: number;
        approved: number;
        disbursed: number;
        completed: number;
    };
    filters: {
        search?: string;
        status?: string;
    };
}

export default function BarangayAssistanceTracking({
    assignments,
    barangay,
    stats,
    filters,
}: TrackingPageProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || 'all');

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: `Brgy. ${barangay.name}`, href: '/barangay/profiling' },
        { title: 'Assistance Status Tracking', href: '/barangay/tracking' },
    ];

    const handleFilterChange = (overrides: Record<string, string>) => {
        const query: Record<string, string> = {
            search,
            status: selectedStatus === 'all' ? '' : selectedStatus,
            ...overrides,
        };
        Object.keys(query).forEach((k) => !query[k] && delete query[k]);
        router.get('/barangay/tracking', query, { preserveState: true, replace: true });
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        handleFilterChange({ search });
    };

    return (
        <>
            <Head title={`Assistance Status Tracking - Brgy. ${barangay.name}`} />

            <div className="flex flex-col gap-6 p-6">
                <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        <MapPin className="size-3.5" /> Barangay Jurisdiction: {barangay.name} ({barangay.code})
                    </div>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight">CSWDO Assistance Status Tracking</h1>
                    <p className="text-sm text-muted-foreground">
                        Barangay Objective 3.3: Real-time tracking of CSWDO assistance, ALS enrollment, and TESDA/livelihood grants for your profiled constituents.
                    </p>
                </div>

                {/* Progress KPI Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card className="border-border/60">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Total Enrolled Constituents</CardTitle>
                            <Users className="size-4 text-neutral-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total}</div>
                            <p className="mt-1 text-xs text-muted-foreground">Across all programs in {barangay.name}</p>
                        </CardContent>
                    </Card>

                    <Card className="border-border/60 border-l-4 border-l-blue-600 bg-blue-50/10">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-300">CSWDO Approved</CardTitle>
                            <Clock className="size-4 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-700 dark:text-blue-400">{stats.approved}</div>
                            <p className="mt-1 text-xs text-muted-foreground">Awaiting fund/voucher release</p>
                        </CardContent>
                    </Card>

                    <Card className="border-border/60 border-l-4 border-l-teal-600 bg-teal-50/10">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-teal-700 dark:text-teal-300">Grants Disbursed</CardTitle>
                            <HeartHandshake className="size-4 text-teal-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-teal-700 dark:text-teal-400">{stats.disbursed}</div>
                            <p className="mt-1 text-xs text-muted-foreground">Aid received by constituent</p>
                        </CardContent>
                    </Card>

                    <Card className="border-border/60 border-l-4 border-l-emerald-600 bg-emerald-50/10">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-emerald-700 dark:text-emerald-300">Interventions Completed</CardTitle>
                            <CheckCircle2 className="size-4 text-emerald-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">{stats.completed}</div>
                            <p className="mt-1 text-xs text-muted-foreground">ALS passed / TVET certified</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <Card className="border-border/60">
                    <CardContent className="pt-6">
                        <form onSubmit={handleSearch} className="grid gap-4 sm:grid-cols-3">
                            <div className="sm:col-span-2">
                                <Label htmlFor="t-search" className="text-xs">Search Constituent Name / Batch Reference</Label>
                                <div className="relative mt-1">
                                    <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                                    <Input
                                        id="t-search"
                                        placeholder="Search by constituent family or batch..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="pl-9"
                                    />
                                </div>
                            </div>

                            <div>
                                <Label className="text-xs">Intervention Status</Label>
                                <Select
                                    value={selectedStatus}
                                    onValueChange={(val) => {
                                        setSelectedStatus(val);
                                        handleFilterChange({ status: val === 'all' ? '' : val });
                                    }}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="All Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Statuses</SelectItem>
                                        <SelectItem value="Pending Review">Pending Review</SelectItem>
                                        <SelectItem value="Approved">Approved</SelectItem>
                                        <SelectItem value="Disbursed">Disbursed</SelectItem>
                                        <SelectItem value="Completed">Completed</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Tracking Table */}
                <Card className="border-border/60">
                    <CardHeader className="flex flex-row items-center justify-between pb-3">
                        <div>
                            <CardTitle className="text-base">Beneficiary Assistance Records ({barangay.name})</CardTitle>
                            <CardDescription>
                                Showing {assignments.data.length} of {assignments.total} assistance records
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
                                    <tr>
                                        <th className="px-6 py-3.5">Batch Ref & Date</th>
                                        <th className="px-6 py-3.5">Constituent & Purok</th>
                                        <th className="px-6 py-3.5">Welfare Program</th>
                                        <th className="px-6 py-3.5">Grant / Subsidy</th>
                                        <th className="px-6 py-3.5">Current CSWDO Status</th>
                                        <th className="px-6 py-3.5">Approval Remarks</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/60">
                                    {assignments.data.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="py-8 text-center text-muted-foreground">
                                                No assistance records found for this barangay yet.
                                            </td>
                                        </tr>
                                    ) : (
                                        assignments.data.map((a) => (
                                            <tr key={a.id} className="transition-colors hover:bg-muted/20">
                                                <td className="px-6 py-4">
                                                    <div className="font-mono font-semibold text-xs text-foreground">
                                                        {a.batch_reference}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {new Date(a.assigned_at).toLocaleDateString()}
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="font-semibold text-foreground">
                                                        {a.household?.head_first_name} {a.household?.head_last_name}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {a.household?.purok_sitio} &bull; {a.household?.household_code}
                                                    </div>
                                                    {a.member && (
                                                        <div className="text-xs text-cyan-700 dark:text-cyan-400 font-medium mt-0.5">
                                                            Youth Member: {a.member.first_name} {a.member.last_name} ({a.member.age} yrs)
                                                        </div>
                                                    )}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="font-medium text-foreground">{a.program?.name}</div>
                                                    <div className="text-xs text-muted-foreground font-mono">{a.program?.code}</div>
                                                </td>

                                                <td className="px-6 py-4 font-bold">
                                                    ₱{Number(a.grant_amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <Badge
                                                        className={
                                                            a.status === 'Completed'
                                                                ? 'bg-emerald-600 text-white font-semibold'
                                                                : a.status === 'Disbursed'
                                                                  ? 'bg-teal-600 text-white font-semibold'
                                                                  : a.status === 'Approved'
                                                                    ? 'bg-blue-600 text-white font-semibold'
                                                                    : 'bg-neutral-600 text-white'
                                                        }
                                                    >
                                                        {a.status}
                                                    </Badge>
                                                </td>

                                                <td className="px-6 py-4 text-xs text-muted-foreground max-w-xs">
                                                    {a.approval_notes || 'Endorsed by CSWDO.'}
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

BarangayAssistanceTracking.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Assistance Tracking', href: '/barangay/tracking' },
    ],
};
