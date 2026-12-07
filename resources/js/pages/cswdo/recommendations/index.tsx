import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    Award,
    BookOpen,
    CheckCircle2,
    Eye,
    Filter,
    GraduationCap,
    HeartHandshake,
    MapPin,
    Plus,
    Search,
    Sparkles,
    User,
    Users,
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

interface MemberItem {
    id: number;
    household_id: number;
    first_name: string;
    middle_name: string | null;
    last_name: string;
    relationship_to_head: string;
    gender: string;
    birthdate: string;
    age: number;
    school_attendance: string;
    highest_educational_attainment: string;
    employment_status: string;
    is_pwd: boolean;
    is_youth: boolean;
    youth_bracket: string;
    als_recommended: boolean;
    tesda_recommended: boolean;
    household?: {
        id: number;
        household_code: string;
        head_first_name: string;
        head_last_name: string;
        purok_sitio: string;
        vulnerability_level: string;
        monthly_income: number;
        barangay?: { name: string; code: string };
    };
    program_assignments?: Array<{
        id: number;
        status: string;
        program?: { name: string };
    }>;
}

interface WelfareProgramOption {
    id: number;
    name: string;
    code: string;
    standard_grant_amount: number;
    category: string;
    target_age_group: string;
}

interface RecommendationsPageProps {
    activeTab: 'minors_15_17' | 'youth_18_30';
    minors: {
        data: MemberItem[];
        current_page: number;
        last_page: number;
        total: number;
    };
    youngAdults: {
        data: MemberItem[];
        current_page: number;
        last_page: number;
        total: number;
    };
    barangays: Array<{ id: number; name: string; code: string }>;
    welfarePrograms: WelfareProgramOption[];
    stats: {
        als_recommended_total: number;
        tesda_recommended_total: number;
        minors_total: number;
        young_adults_total: number;
    };
    filters: {
        tab?: string;
        barangay_id?: string;
        filter?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'CSWDO Operations', href: '/cswdo/households' },
    { title: 'Automated Youth Recommendations', href: '/cswdo/recommendations' },
];

export default function RecommendationsIndex({
    activeTab,
    minors,
    youngAdults,
    barangays,
    welfarePrograms,
    stats,
    filters,
}: RecommendationsPageProps) {
    const [currentTab, setCurrentTab] = useState<'minors_15_17' | 'youth_18_30'>(activeTab || 'minors_15_17');
    const [selectedBarangay, setSelectedBarangay] = useState(filters.barangay_id || 'all');
    const [recFilter, setRecFilter] = useState(filters.filter || 'all');

    const [enrollingMember, setEnrollingMember] = useState<MemberItem | null>(null);

    const assignForm = useForm({
        household_id: 0,
        household_member_id: 0,
        welfare_program_id: '',
        grant_amount: 0,
        approval_notes: '',
    });

    const handleTabSwitch = (tab: 'minors_15_17' | 'youth_18_30') => {
        setCurrentTab(tab);
        router.get('/cswdo/recommendations', {
            tab,
            barangay_id: selectedBarangay === 'all' ? '' : selectedBarangay,
            filter: recFilter === 'all' ? '' : recFilter,
        }, { preserveState: true, replace: true });
    };

    const handleFilterChange = (overrides: Record<string, string>) => {
        const query: Record<string, string> = {
            tab: currentTab,
            barangay_id: selectedBarangay === 'all' ? '' : selectedBarangay,
            filter: recFilter === 'all' ? '' : recFilter,
            ...overrides,
        };
        Object.keys(query).forEach((k) => !query[k] && delete query[k]);
        router.get('/cswdo/recommendations', query, { preserveState: true, replace: true });
    };

    const openEnrollModal = (member: MemberItem) => {
        setEnrollingMember(member);

        // Pre-select appropriate program based on age group & recommendation
        let defaultProgram: WelfareProgramOption | undefined;
        if (member.youth_bracket === 'minors_15_17') {
            defaultProgram = welfarePrograms.find((p) => p.code.includes('ALS') || p.category === 'educational_subsidy') || welfarePrograms[0];
        } else {
            defaultProgram = welfarePrograms.find((p) => p.code.includes('TSD') || p.category === 'skills_training') || welfarePrograms[0];
        }

        assignForm.setData({
            household_id: member.household_id,
            household_member_id: member.id,
            welfare_program_id: defaultProgram ? String(defaultProgram.id) : '',
            grant_amount: defaultProgram ? defaultProgram.standard_grant_amount : 0,
            approval_notes: member.als_recommended
                ? 'Automated endorsement: Out-of-school minor (15-17) recommended for ALS accreditation.'
                : member.tesda_recommended
                  ? 'Automated endorsement: Unemployed young adult (18-30) recommended for TESDA NC II certification.'
                  : 'Automated youth assistance endorsement.',
        });
    };

    const handleProgramSelect = (programId: string) => {
        assignForm.setData('welfare_program_id', programId);
        const prog = welfarePrograms.find((p) => String(p.id) === programId);
        if (prog) {
            assignForm.setData('grant_amount', prog.standard_grant_amount);
        }
    };

    const handleEnrollSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        assignForm.post('/cswdo/recommendations/assign', {
            onSuccess: () => {
                setEnrollingMember(null);
                assignForm.reset();
            },
        });
    };

    const activeList = currentTab === 'minors_15_17' ? minors : youngAdults;

    return (
        <>
            <Head title="Automated Program Recommendations - CSWDO Digos City" />

            <div className="flex flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Automated Youth Program Recommendations</h1>
                    <p className="text-sm text-muted-foreground">
                        CSWDO Objective 2.3: Age-differentiated welfare recommendations for minors (15 to 17: ALS & schooling subsidies) and young adults (18 to 30: TESDA skills training & livelihood grants).
                    </p>
                </div>

                {/* KPI Metrics */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card className="border-border/60 border-l-4 border-l-blue-600 bg-blue-50/20 dark:bg-blue-950/10">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-300">
                                ALS Recommended (Minors 15-17)
                            </CardTitle>
                            <GraduationCap className="size-4 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-extrabold text-blue-700 dark:text-blue-400">
                                {stats.als_recommended_total}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Out-of-school minors needing alternative basic education
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-border/60 border-l-4 border-l-cyan-600 bg-cyan-50/20 dark:bg-cyan-950/10">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-cyan-700 dark:text-cyan-300">
                                TESDA Recommended (Youth 18-30)
                            </CardTitle>
                            <Award className="size-4 text-cyan-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-extrabold text-cyan-700 dark:text-cyan-400">
                                {stats.tesda_recommended_total}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Young adults needing tech-voc NC II certified skills
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-border/60">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Total Minors (15-17)</CardTitle>
                            <Users className="size-4 text-neutral-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.minors_total}</div>
                            <p className="mt-1 text-xs text-muted-foreground">Profiled across Digos City</p>
                        </CardContent>
                    </Card>

                    <Card className="border-border/60">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Total Young Adults (18-30)</CardTitle>
                            <Users className="size-4 text-neutral-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.young_adults_total}</div>
                            <p className="mt-1 text-xs text-muted-foreground">Profiled across Digos City</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Age Group Tab Navigation */}
                <div className="flex border-b border-border/80">
                    <button
                        type="button"
                        onClick={() => handleTabSwitch('minors_15_17')}
                        className={`flex items-center gap-2 border-b-2 px-6 py-3 text-sm font-semibold transition-all ${
                            currentTab === 'minors_15_17'
                                ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                                : 'border-transparent text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        <GraduationCap className="size-4" />
                        Minors: Ages 15 to 17 (ALS & Educational Subsidies)
                        <Badge variant="secondary" className="ml-1 text-xs font-bold">
                            {minors.total}
                        </Badge>
                    </button>

                    <button
                        type="button"
                        onClick={() => handleTabSwitch('youth_18_30')}
                        className={`flex items-center gap-2 border-b-2 px-6 py-3 text-sm font-semibold transition-all ${
                            currentTab === 'youth_18_30'
                                ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                                : 'border-transparent text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        <Award className="size-4" />
                        Young Adults: Ages 18 to 30 (TESDA Skills & Livelihood Grants)
                        <Badge variant="secondary" className="ml-1 text-xs font-bold">
                            {youngAdults.total}
                        </Badge>
                    </button>
                </div>

                {/* Filters */}
                <Card className="border-border/60">
                    <CardContent className="pt-6">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <Label className="text-xs">Filter by Barangay Location</Label>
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
                                        <SelectItem value="all">All 26 Barangays</SelectItem>
                                        {barangays.map((b) => (
                                            <SelectItem key={b.id} value={String(b.id)}>
                                                {b.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label className="text-xs">Recommendation Filter</Label>
                                <Select
                                    value={recFilter}
                                    onValueChange={(val) => {
                                        setRecFilter(val);
                                        handleFilterChange({ filter: val === 'all' ? '' : val });
                                    }}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="All" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Profiled Youth</SelectItem>
                                        {currentTab === 'minors_15_17' ? (
                                            <SelectItem value="als">Only Out-of-School ALS Candidates</SelectItem>
                                        ) : (
                                            <SelectItem value="tesda">Only TESDA Skills Training Candidates</SelectItem>
                                        )}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Table of Youth Candidates */}
                <Card className="border-border/60">
                    <CardHeader className="flex flex-row items-center justify-between pb-3">
                        <div>
                            <CardTitle className="text-base">
                                {currentTab === 'minors_15_17'
                                    ? 'Minor Youth Candidates (Ages 15 to 17)'
                                    : 'Young Adult Candidates (Ages 18 to 30)'}
                            </CardTitle>
                            <CardDescription>
                                Showing {activeList.data.length} of {activeList.total} evaluated individuals
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
                                    <tr>
                                        <th className="px-6 py-3.5">Youth Full Name</th>
                                        <th className="px-6 py-3.5">Family & Barangay</th>
                                        <th className="px-6 py-3.5">Education / Attendance</th>
                                        <th className="px-6 py-3.5">Employment</th>
                                        <th className="px-6 py-3.5">Automated AI Recommendation</th>
                                        <th className="px-6 py-3.5">Current Program Status</th>
                                        <th className="px-6 py-3.5 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/60">
                                    {activeList.data.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} className="py-8 text-center text-muted-foreground">
                                                No candidates found matching the selected filter.
                                            </td>
                                        </tr>
                                    ) : (
                                        activeList.data.map((m) => (
                                            <tr key={m.id} className="transition-colors hover:bg-muted/20">
                                                <td className="px-6 py-4">
                                                    <div className="font-semibold text-foreground">
                                                        {m.first_name} {m.middle_name} {m.last_name}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {m.age} yrs old &bull; {m.gender}
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="font-medium text-foreground">
                                                        {m.household?.barangay?.name || 'Digos City'}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        Code: {m.household?.household_code}
                                                    </div>
                                                    <div className="text-xs font-semibold text-rose-600">
                                                        {m.household?.vulnerability_level}
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="space-y-1">
                                                        {m.school_attendance.toLowerCase().includes('attending') ? (
                                                            <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                                                                Attending School
                                                            </Badge>
                                                        ) : (
                                                            <Badge variant="destructive" className="bg-rose-500/15 text-rose-700 dark:text-rose-300">
                                                                Out of School
                                                            </Badge>
                                                        )}
                                                        <div className="text-xs text-muted-foreground">
                                                            {m.highest_educational_attainment}
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4 text-xs font-medium">
                                                    {m.employment_status}
                                                </td>

                                                <td className="px-6 py-4">
                                                    {m.als_recommended ? (
                                                        <div className="space-y-1">
                                                            <Badge className="bg-blue-600 text-white font-bold text-xs">
                                                                <GraduationCap className="mr-1 size-3" /> ALS Accreditation
                                                            </Badge>
                                                            <div className="text-[11px] text-muted-foreground">
                                                                Modular DepEd Equivalency
                                                            </div>
                                                        </div>
                                                    ) : m.tesda_recommended ? (
                                                        <div className="space-y-1">
                                                            <Badge className="bg-cyan-600 text-white font-bold text-xs">
                                                                <Award className="mr-1 size-3" /> TESDA NC II Skills
                                                            </Badge>
                                                            <div className="text-[11px] text-muted-foreground">
                                                                Tech-Voc Certification
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <Badge variant="outline" className="text-xs">
                                                            Educational Subsidy Candidate
                                                        </Badge>
                                                    )}
                                                </td>

                                                <td className="px-6 py-4">
                                                    {m.program_assignments && m.program_assignments.length > 0 ? (
                                                        <Badge className="bg-emerald-600 text-white font-medium">
                                                            <CheckCircle2 className="mr-1 size-3" /> Enrolled: {m.program_assignments[0]?.program?.name?.slice(0, 20)}...
                                                        </Badge>
                                                    ) : (
                                                        <span className="text-xs text-muted-foreground italic">
                                                            Pending CSWDO Action
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="px-6 py-4 text-right">
                                                    <Button
                                                        size="sm"
                                                        onClick={() => openEnrollModal(m)}
                                                        className="bg-emerald-600 text-white hover:bg-emerald-700 font-medium"
                                                    >
                                                        <HeartHandshake className="mr-1.5 size-3.5" /> Approve & Enroll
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

            {/* Quick Approve & Enroll Dialog */}
            <Dialog open={!!enrollingMember} onOpenChange={(o) => !o && setEnrollingMember(null)}>
                <DialogContent className="max-w-md sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Fast-Track Program Approval & Enrollment</DialogTitle>
                        <DialogDescription>
                            Approve recommendation for {enrollingMember?.first_name} {enrollingMember?.last_name} ({enrollingMember?.age} yrs old, Brgy. {enrollingMember?.household?.barangay?.name}).
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleEnrollSubmit} className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="rec-program">Select Welfare Program *</Label>
                            <Select
                                value={assignForm.data.welfare_program_id}
                                onValueChange={handleProgramSelect}
                            >
                                <SelectTrigger id="rec-program">
                                    <SelectValue placeholder="Choose Program" />
                                </SelectTrigger>
                                <SelectContent>
                                    {welfarePrograms.map((p) => (
                                        <SelectItem key={p.id} value={String(p.id)}>
                                            {p.name} ({p.code}) - ₱{p.standard_grant_amount.toLocaleString()}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="rec-amount">Standard Grant / Subsidy Amount (₱) *</Label>
                            <Input
                                id="rec-amount"
                                type="number"
                                required
                                value={assignForm.data.grant_amount}
                                onChange={(e) => assignForm.setData('grant_amount', Number(e.target.value))}
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="rec-notes">Approval Notes / Endorsement Justification</Label>
                            <Textarea
                                id="rec-notes"
                                rows={3}
                                value={assignForm.data.approval_notes}
                                onChange={(e) => assignForm.setData('approval_notes', e.target.value)}
                            />
                        </div>

                        <DialogFooter className="pt-3">
                            <Button type="button" variant="outline" onClick={() => setEnrollingMember(null)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={assignForm.processing} className="bg-emerald-600 text-white hover:bg-emerald-700">
                                Confirm Program Assignment
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

RecommendationsIndex.layout = { breadcrumbs };
