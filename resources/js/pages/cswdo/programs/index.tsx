import { Head, router, useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    Clock,
    Edit2,
    Eye,
    HeartHandshake,
    Layers,
    MapPin,
    Search,
    ShieldAlert,
    Sparkles,
    UserCheck,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { BreadcrumbItem } from '@/types';

interface AssignmentItem {
    id: number;
    household_id: number;
    household_member_id: number | null;
    welfare_program_id: number;
    status: 'Pending Review' | 'Approved' | 'Disbursed' | 'Completed' | 'Cancelled';
    grant_amount: number;
    batch_reference: string;
    approval_notes: string | null;
    assigned_at: string;
    completed_at: string | null;
    household?: {
        household_code: string;
        head_first_name: string;
        head_last_name: string;
        vulnerability_level: string;
        barangay?: { name: string; code: string };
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

interface ProgramAssignmentsProps {
    assignments: {
        data: AssignmentItem[];
        current_page: number;
        last_page: number;
        total: number;
    };
    programs: Array<{ id: number; name: string; code: string }>;
    barangays: Array<{ id: number; name: string; code: string }>;
    filters: {
        search?: string;
        status?: string;
        welfare_program_id?: string;
        barangay_id?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'CSWDO Operations', href: '/cswdo/households' },
    { title: 'Program Inclusions & Approvals', href: '/cswdo/programs' },
];

export default function ProgramAssignmentsIndex({
    assignments,
    programs,
    barangays,
    filters,
}: ProgramAssignmentsProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || 'all');
    const [selectedProgram, setSelectedProgram] = useState(filters.welfare_program_id || 'all');
    const [selectedBarangay, setSelectedBarangay] = useState(filters.barangay_id || 'all');

    const [updatingAssignment, setUpdatingAssignment] = useState<AssignmentItem | null>(null);

    const updateForm = useForm({
        status: 'Approved',
        approval_notes: '',
        grant_amount: 0,
    });

    const handleFilterChange = (overrides: Record<string, string>) => {
        const query: Record<string, string> = {
            search,
            status: selectedStatus === 'all' ? '' : selectedStatus,
            welfare_program_id: selectedProgram === 'all' ? '' : selectedProgram,
            barangay_id: selectedBarangay === 'all' ? '' : selectedBarangay,
            ...overrides,
        };
        Object.keys(query).forEach((k) => !query[k] && delete query[k]);
        router.get('/cswdo/programs', query, { preserveState: true, replace: true });
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        handleFilterChange({ search });
    };

    const openStatusModal = (a: AssignmentItem) => {
        setUpdatingAssignment(a);
        updateForm.setData({
            status: a.status,
            approval_notes: a.approval_notes || '',
            grant_amount: a.grant_amount,
        });
    };

    const handleStatusSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!updatingAssignment) return;

        updateForm.patch(`/cswdo/programs/${updatingAssignment.id}/status`, {
            onSuccess: () => {
                setUpdatingAssignment(null);
                updateForm.reset();
            },
        });
    };

    return (
        <>
            <Head title="Welfare Program Inclusions & Approvals - CSWDO Digos City" />

            <div className="flex flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Welfare Program Inclusions & Approvals</h1>
                    <p className="text-sm text-muted-foreground">
                        CSWDO Objective 2.4: Approve, assign, disburse, or update the inclusion of high-priority families into local government welfare programs.
                    </p>
                </div>

                {/* Filters */}
                <Card className="border-border/60">
                    <CardContent className="pt-6">
                        <form onSubmit={handleSearch} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div>
                                <Label htmlFor="as-search" className="text-xs">Search Reference / Name</Label>
                                <div className="relative mt-1">
                                    <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                                    <Input
                                        id="as-search"
                                        placeholder="Batch ref or family name..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="pl-9"
                                    />
                                </div>
                            </div>

                            <div>
                                <Label className="text-xs">Status</Label>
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
                                        <SelectItem value="Cancelled">Cancelled</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label className="text-xs">Program Category</Label>
                                <Select
                                    value={selectedProgram}
                                    onValueChange={(val) => {
                                        setSelectedProgram(val);
                                        handleFilterChange({ welfare_program_id: val === 'all' ? '' : val });
                                    }}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="All Programs" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Programs</SelectItem>
                                        {programs.map((p) => (
                                            <SelectItem key={p.id} value={String(p.id)}>
                                                {p.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label className="text-xs">Barangay Jurisdiction</Label>
                                <Select
                                    value={selectedBarangay}
                                    onValueChange={(val) => {
                                        setSelectedBarangay(val);
                                        handleFilterChange({ barangay_id: val === 'all' ? '' : val });
                                    }}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="All Barangays" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Barangays</SelectItem>
                                        {barangays.map((b) => (
                                            <SelectItem key={b.id} value={String(b.id)}>
                                                {b.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Table */}
                <Card className="border-border/60">
                    <CardHeader className="flex flex-row items-center justify-between pb-3">
                        <div>
                            <CardTitle className="text-base">Welfare Program Beneficiaries</CardTitle>
                            <CardDescription>
                                Showing {assignments.data.length} of {assignments.total} inclusion records
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
                                    <tr>
                                        <th className="px-6 py-3.5">Batch Ref & Date</th>
                                        <th className="px-6 py-3.5">Beneficiary & Barangay</th>
                                        <th className="px-6 py-3.5">Welfare Program</th>
                                        <th className="px-6 py-3.5">Grant Amount</th>
                                        <th className="px-6 py-3.5">Intervention Status</th>
                                        <th className="px-6 py-3.5">Approved By</th>
                                        <th className="px-6 py-3.5 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/60">
                                    {assignments.data.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} className="py-8 text-center text-muted-foreground">
                                                No program assignment records found.
                                            </td>
                                        </tr>
                                    ) : (
                                        assignments.data.map((a) => (
                                            <tr key={a.id} className="transition-colors hover:bg-muted/20">
                                                <td className="px-6 py-4">
                                                    <div className="font-mono font-semibold text-foreground text-xs">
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
                                                        Brgy. {a.household?.barangay?.name} &bull; {a.household?.household_code}
                                                    </div>
                                                    {a.member && (
                                                        <div className="text-xs text-cyan-700 dark:text-cyan-400 font-medium">
                                                            Recipient Member: {a.member.first_name} {a.member.last_name} ({a.member.age} yrs)
                                                        </div>
                                                    )}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="font-medium text-foreground">{a.program?.name}</div>
                                                    <div className="text-xs text-muted-foreground font-mono">{a.program?.code}</div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="font-bold text-foreground">
                                                        ₱{Number(a.grant_amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <StatusBadge status={a.status} />
                                                </td>

                                                <td className="px-6 py-4 text-xs text-muted-foreground">
                                                    {a.approvedByUser?.name || 'Assigned Staff'}
                                                </td>

                                                <td className="px-6 py-4 text-right">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => openStatusModal(a)}
                                                        className="border-border hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-950/20"
                                                    >
                                                        <Edit2 className="mr-1.5 size-3.5" /> Update Status
                                                    </Button>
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

            {/* Update Status Modal */}
            <Dialog open={!!updatingAssignment} onOpenChange={(o) => !o && setUpdatingAssignment(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Update Intervention Status</DialogTitle>
                        <DialogDescription>
                            Batch Reference: {updatingAssignment?.batch_reference} &bull; {updatingAssignment?.program?.name}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleStatusSubmit} className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="st-sel">New Status *</Label>
                            <Select
                                value={updateForm.data.status}
                                onValueChange={(val: any) => updateForm.setData('status', val)}
                            >
                                <SelectTrigger id="st-sel">
                                    <SelectValue placeholder="Select Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Pending Review">Pending Review</SelectItem>
                                    <SelectItem value="Approved">Approved (Ready for Processing)</SelectItem>
                                    <SelectItem value="Disbursed">Disbursed (Funds / Voucher Released)</SelectItem>
                                    <SelectItem value="Completed">Completed (Intervention Completed)</SelectItem>
                                    <SelectItem value="Cancelled">Cancelled</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="st-grant">Confirmed Grant Amount (₱)</Label>
                            <Input
                                id="st-grant"
                                type="number"
                                value={updateForm.data.grant_amount}
                                onChange={(e) => updateForm.setData('grant_amount', Number(e.target.value))}
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="st-notes">Status Progression Notes</Label>
                            <Textarea
                                id="st-notes"
                                rows={3}
                                value={updateForm.data.approval_notes}
                                onChange={(e) => updateForm.setData('approval_notes', e.target.value)}
                                placeholder="e.g. Voucher released to beneficiary; ALS learning center module scheduled..."
                            />
                        </div>

                        <DialogFooter className="pt-3">
                            <Button type="button" variant="outline" onClick={() => setUpdatingAssignment(null)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={updateForm.processing} className="bg-emerald-600 text-white hover:bg-emerald-700">
                                Save Status Update
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

function StatusBadge({ status }: { status: string }) {
    switch (status) {
        case 'Completed':
            return (
                <Badge className="bg-emerald-600 text-white font-semibold">
                    <CheckCircle2 className="mr-1 size-3" /> Completed
                </Badge>
            );
        case 'Disbursed':
            return (
                <Badge className="bg-teal-600 text-white font-semibold">
                    Disbursed
                </Badge>
            );
        case 'Approved':
            return (
                <Badge className="bg-blue-600 text-white font-semibold">
                    Approved
                </Badge>
            );
        case 'Cancelled':
            return <Badge variant="destructive">Cancelled</Badge>;
        default:
            return <Badge variant="secondary">Pending Review</Badge>;
    }
}

ProgramAssignmentsIndex.layout = { breadcrumbs };
