import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    Activity,
    AlertTriangle,
    ArrowLeft,
    Award,
    BadgeCheck,
    CheckCircle2,
    Cpu,
    Droplets,
    FileSpreadsheet,
    Flame,
    GraduationCap,
    HeartHandshake,
    Home,
    MapPin,
    Plus,
    RefreshCw,
    Shield,
    Sparkles,
    UserCheck,
    Users,
    Zap,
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
    youth_bracket: string | null;
    als_recommended: boolean;
    tesda_recommended: boolean;
}

interface AssignmentItem {
    id: number;
    batch_reference: string;
    status: string;
    grant_amount: number;
    approval_notes: string | null;
    assigned_at: string;
    completed_at: string | null;
    program?: { name: string; category: string; code: string };
    member?: { first_name: string; last_name: string };
    approvedByUser?: { name: string };
}

interface WelfareProgramOption {
    id: number;
    name: string;
    code: string;
    standard_grant_amount: number;
    category: string;
    target_age_group: string;
}

interface HouseholdShowProps {
    household: {
        id: number;
        household_code: string;
        barangay_id: number;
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
        per_capita_income: number;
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
        total_members: number;
        dependents_count: number;
        minors_15_17_count: number;
        young_adults_18_30_count: number;
        out_of_school_youth_count: number;
        vulnerability_score: number;
        vulnerability_level: string;
        ml_confidence: number;
        ml_indicators_breakdown: any;
        assistance_status: string;
        created_at: string;
        barangay?: { name: string; code: string; district_zone: string };
        members: MemberItem[];
        program_assignments: AssignmentItem[];
    };
    availablePrograms: WelfareProgramOption[];
}

export default function HouseholdShow({ household, availablePrograms }: HouseholdShowProps) {
    const [isAssignOpen, setIsAssignOpen] = useState(false);
    const [selectedMemberId, setSelectedMemberId] = useState<string>('household_head');

    const assignForm = useForm({
        household_id: household.id,
        household_member_id: '',
        welfare_program_id: availablePrograms[0]?.id ? String(availablePrograms[0].id) : '',
        grant_amount: availablePrograms[0]?.standard_grant_amount || 0,
        approval_notes: '',
    });

    const handleProgramSelect = (programId: string) => {
        assignForm.setData('welfare_program_id', programId);
        const prog = availablePrograms.find((p) => String(p.id) === programId);
        if (prog) {
            assignForm.setData('grant_amount', prog.standard_grant_amount);
        }
    };

    const handleAssignSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload: Record<string, any> = {
            household_id: household.id,
            welfare_program_id: assignForm.data.welfare_program_id,
            grant_amount: assignForm.data.grant_amount,
            approval_notes: assignForm.data.approval_notes,
        };

        if (selectedMemberId !== 'household_head') {
            payload.household_member_id = selectedMemberId;
        }

        router.post('/cswdo/recommendations/assign', payload, {
            onSuccess: () => {
                setIsAssignOpen(false);
                assignForm.reset();
            },
        });
    };

    const handleReclassify = () => {
        router.post(`/cswdo/households/${household.id}/reclassify`, {}, { preserveScroll: true });
    };

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Consolidated Profiles', href: '/cswdo/households' },
        { title: household.household_code, href: `/cswdo/households/${household.id}` },
    ];

    const breakdown = household.ml_indicators_breakdown || {};
    const features = breakdown.features || {};
    const featureImportance = breakdown.feature_importance || {};

    return (
        <>
            <Head title={`Household Dossier: ${household.household_code}`} />

            <div className="flex flex-col gap-6 p-6">
                {/* Back and Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                        <Button asChild variant="outline" size="sm" className="size-9 p-0">
                            <Link href="/cswdo/households">
                                <ArrowLeft className="size-4" />
                            </Link>
                        </Button>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-2xl font-bold tracking-tight">
                                    {household.head_first_name} {household.head_last_name}
                                </h1>
                                <span className="font-mono text-sm text-muted-foreground bg-muted px-2 py-0.5 rounded">
                                    {household.household_code}
                                </span>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Brgy. {household.barangay?.name} &bull; {household.purok_sitio}
                                {household.street_address && ` &bull; ${household.street_address}`}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            variant="outline"
                            onClick={handleReclassify}
                            className="border-emerald-600/30 text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950/20"
                        >
                            <RefreshCw className="mr-1.5 size-3.5" /> Re-Evaluate with XGBoost
                        </Button>

                        <Button onClick={() => setIsAssignOpen(true)} className="bg-emerald-600 text-white hover:bg-emerald-700">
                            <HeartHandshake className="mr-2 size-4" /> Enroll in Welfare Program
                        </Button>
                    </div>
                </div>

                {/* Priority & XGBoost Banner */}
                <div
                    className={`rounded-2xl p-6 border shadow-sm ${
                        household.vulnerability_level === 'High Priority'
                            ? 'bg-rose-500/10 border-rose-500/30 text-rose-950 dark:text-rose-100'
                            : household.vulnerability_level === 'Moderate Priority'
                              ? 'bg-amber-500/10 border-amber-500/30 text-amber-950 dark:text-amber-100'
                              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-100'
                    }`}
                >
                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2">
                                <Badge className="text-sm font-bold px-3 py-1 bg-current text-background">
                                    {household.vulnerability_level}
                                </Badge>
                                <span className="text-xs font-mono font-medium">
                                    Score: {(household.vulnerability_score * 100).toFixed(1)}% &bull; Confidence: {(household.ml_confidence * 100).toFixed(0)}%
                                </span>
                            </div>
                            <p className="text-xs max-w-2xl opacity-90">
                                Sequential gradient-boosted decision trees classified this household based on per capita income vs. PSA Digos City poverty threshold (₱2,969.00), living fragility, and youth out-of-school risk.
                            </p>
                        </div>

                        <div className="flex items-center gap-4 text-xs font-medium">
                            <div className="rounded-lg bg-background/60 p-3 backdrop-blur-sm border">
                                <div className="text-muted-foreground">Assistance Status</div>
                                <div className="font-bold text-sm text-foreground">{household.assistance_status}</div>
                            </div>
                            <div className="rounded-lg bg-background/60 p-3 backdrop-blur-sm border">
                                <div className="text-muted-foreground">Total Dependents</div>
                                <div className="font-bold text-sm text-foreground">{household.dependents_count} of {household.total_members} members</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Socioeconomic Details & Indicators */}
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Income & Demographics */}
                    <Card className="border-border/60">
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <Users className="size-4 text-emerald-600" />
                                Household Head & Income
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-muted-foreground">Occupation:</span>
                                <span className="font-semibold">{household.head_occupation || 'None / Casual'}</span>
                            </div>
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-muted-foreground">Employment Status:</span>
                                <span className="font-semibold">{household.head_employment_status}</span>
                            </div>
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-muted-foreground">Monthly Family Income:</span>
                                <span className="font-bold text-emerald-700 dark:text-emerald-400">
                                    ₱{Number(household.monthly_income).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                </span>
                            </div>
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-muted-foreground">Per Capita Income:</span>
                                <span className="font-bold">
                                    ₱{Number(household.per_capita_income).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                </span>
                            </div>
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-muted-foreground">PSA Poverty Threshold:</span>
                                <span className="font-mono text-xs">₱2,969.00 / person / mo</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Civil Status & Gender:</span>
                                <span>{household.head_civil_status} &bull; {household.head_gender}</span>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Living Conditions & Sanitation */}
                    <Card className="border-border/60">
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <Home className="size-4 text-teal-600" />
                                Dwelling & Sanitation
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-muted-foreground">Housing Materials:</span>
                                <span className="font-medium text-right">{household.housing_material}</span>
                            </div>
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-muted-foreground">Water Source:</span>
                                <span className="font-medium text-right">{household.water_source}</span>
                            </div>
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-muted-foreground">Sanitation Facility:</span>
                                <span className="font-medium text-right">{household.sanitation_facility}</span>
                            </div>
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-muted-foreground">Electricity Source:</span>
                                <span className="font-medium text-right">{household.electricity_source}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Contact Number:</span>
                                <span className="font-medium">{household.head_contact_number || 'None'}</span>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Special Vulnerability Markers */}
                    <Card className="border-border/60">
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <Shield className="size-4 text-purple-600" />
                                Special Protection Markers
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                            <div className="flex items-center justify-between py-1.5 border-b">
                                <span>4Ps Beneficiary</span>
                                <Badge variant={household.is_4ps_beneficiary ? 'default' : 'outline'}>
                                    {household.is_4ps_beneficiary ? 'Enrolled' : 'No'}
                                </Badge>
                            </div>
                            <div className="flex items-center justify-between py-1.5 border-b">
                                <span>Indigenous People (IP)</span>
                                <Badge variant={household.is_indigenous_people ? 'default' : 'outline'}>
                                    {household.is_indigenous_people ? (household.ip_tribe_name || 'Yes') : 'No'}
                                </Badge>
                            </div>
                            <div className="flex items-center justify-between py-1.5 border-b">
                                <span>PWD Member in Household</span>
                                <Badge variant={household.has_pwd_member ? 'destructive' : 'outline'}>
                                    {household.has_pwd_member ? 'Yes' : 'No'}
                                </Badge>
                            </div>
                            <div className="flex items-center justify-between py-1.5 border-b">
                                <span>Senior Citizen Member</span>
                                <Badge variant={household.has_senior_member ? 'secondary' : 'outline'}>
                                    {household.has_senior_member ? 'Yes' : 'No'}
                                </Badge>
                            </div>
                            <div className="flex items-center justify-between py-1.5">
                                <span>Solo Parent Head</span>
                                <Badge variant={household.is_solo_parent ? 'secondary' : 'outline'}>
                                    {household.is_solo_parent ? 'Yes' : 'No'}
                                </Badge>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Profiled Family Members & Youth Automated Recommendations */}
                <Card className="border-border/60">
                    <CardHeader className="flex flex-row items-center justify-between pb-3">
                        <div>
                            <CardTitle className="text-base flex items-center gap-2">
                                <GraduationCap className="size-4 text-emerald-600" />
                                Profiled Family & Youth Members ({household.members.length})
                            </CardTitle>
                            <CardDescription>
                                Automated program recommendations for minors (15-17) and young adults (18-30)
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
                                    <tr>
                                        <th className="px-6 py-3.5">Full Name</th>
                                        <th className="px-6 py-3.5">Relationship & Age</th>
                                        <th className="px-6 py-3.5">School Attendance</th>
                                        <th className="px-6 py-3.5">Educational Attainment</th>
                                        <th className="px-6 py-3.5">Employment</th>
                                        <th className="px-6 py-3.5">AI Program Recommendations</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/60">
                                    {household.members.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="py-6 text-center text-muted-foreground">
                                                No individual members profiled for this household yet.
                                            </td>
                                        </tr>
                                    ) : (
                                        household.members.map((m) => (
                                            <tr key={m.id} className="transition-colors hover:bg-muted/20">
                                                <td className="px-6 py-4 font-semibold text-foreground">
                                                    {m.first_name} {m.middle_name} {m.last_name}
                                                    {m.is_pwd && (
                                                        <Badge variant="outline" className="ml-2 text-[10px] border-purple-500/30 text-purple-600">
                                                            PWD
                                                        </Badge>
                                                    )}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div>{m.relationship_to_head}</div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {m.age} yrs old ({m.gender})
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    {m.school_attendance.toLowerCase().includes('attending') || m.school_attendance.toLowerCase().includes('enrolled') ? (
                                                        <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                                                            Attending School
                                                        </Badge>
                                                    ) : (
                                                        <Badge variant="destructive" className="bg-rose-500/15 text-rose-700 dark:text-rose-300">
                                                            Out of School
                                                        </Badge>
                                                    )}
                                                </td>

                                                <td className="px-6 py-4 text-xs">
                                                    {m.highest_educational_attainment}
                                                </td>

                                                <td className="px-6 py-4 text-xs">
                                                    {m.employment_status}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {m.als_recommended && (
                                                            <Badge className="bg-blue-600 text-white font-semibold text-xs">
                                                                <GraduationCap className="mr-1 size-3" /> ALS (Minor 15-17)
                                                            </Badge>
                                                        )}

                                                        {m.tesda_recommended && (
                                                            <Badge className="bg-cyan-600 text-white font-semibold text-xs">
                                                                <Award className="mr-1 size-3" /> TESDA NC II (18-30)
                                                            </Badge>
                                                        )}

                                                        {!m.als_recommended && !m.tesda_recommended && (
                                                            <span className="text-xs text-muted-foreground italic">
                                                                Standard Support
                                                            </span>
                                                        )}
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

                {/* Welfare Program Assignments History */}
                <Card className="border-border/60">
                    <CardHeader className="flex flex-row items-center justify-between pb-3">
                        <div>
                            <CardTitle className="text-base flex items-center gap-2">
                                <HeartHandshake className="size-4 text-blue-600" />
                                Welfare Program Enrollments & Assistance History
                            </CardTitle>
                            <CardDescription>
                                Track grants, ALS accreditations, and livelihood disbursements
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
                                    <tr>
                                        <th className="px-6 py-3.5">Batch Reference</th>
                                        <th className="px-6 py-3.5">Welfare Program</th>
                                        <th className="px-6 py-3.5">Beneficiary Member</th>
                                        <th className="px-6 py-3.5">Grant Amount</th>
                                        <th className="px-6 py-3.5">Current Status</th>
                                        <th className="px-6 py-3.5">Approved By</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/60">
                                    {household.program_assignments.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="py-6 text-center text-muted-foreground">
                                                No welfare program enrollments on record yet. Click "Enroll in Welfare Program" above.
                                            </td>
                                        </tr>
                                    ) : (
                                        household.program_assignments.map((a) => (
                                            <tr key={a.id} className="transition-colors hover:bg-muted/20">
                                                <td className="px-6 py-4 font-mono text-xs font-semibold">
                                                    {a.batch_reference}
                                                </td>
                                                <td className="px-6 py-4 font-medium">
                                                    {a.program?.name || 'Local Program'}
                                                </td>
                                                <td className="px-6 py-4 text-xs">
                                                    {a.member ? `${a.member.first_name} ${a.member.last_name}` : 'Entire Household'}
                                                </td>
                                                <td className="px-6 py-4 font-bold">
                                                    ₱{Number(a.grant_amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <Badge
                                                        className={
                                                            a.status === 'Completed'
                                                                ? 'bg-emerald-600 text-white'
                                                                : a.status === 'Disbursed'
                                                                  ? 'bg-teal-600 text-white'
                                                                  : a.status === 'Approved'
                                                                    ? 'bg-blue-600 text-white'
                                                                    : 'bg-neutral-600 text-white'
                                                        }
                                                    >
                                                        {a.status}
                                                    </Badge>
                                                </td>
                                                <td className="px-6 py-4 text-xs text-muted-foreground">
                                                    {a.approvedByUser?.name || 'Authorized Officer'}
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

            {/* Enroll / Assign Program Dialog */}
            <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
                <DialogContent className="max-w-md sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Enroll in Local Welfare Program</DialogTitle>
                        <DialogDescription>
                            Assign this household or specific youth member into a Digos City welfare intervention.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleAssignSubmit} className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="prog-id">Welfare Program *</Label>
                            <Select
                                value={assignForm.data.welfare_program_id}
                                onValueChange={handleProgramSelect}
                            >
                                <SelectTrigger id="prog-id">
                                    <SelectValue placeholder="Select Program" />
                                </SelectTrigger>
                                <SelectContent>
                                    {availablePrograms.map((p) => (
                                        <SelectItem key={p.id} value={String(p.id)}>
                                            {p.name} ({p.code})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="target-mem">Beneficiary Recipient</Label>
                            <Select
                                value={selectedMemberId}
                                onValueChange={setSelectedMemberId}
                            >
                                <SelectTrigger id="target-mem">
                                    <SelectValue placeholder="Recipient" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="household_head">
                                        Entire Household / Head ({household.head_first_name} {household.head_last_name})
                                    </SelectItem>
                                    {household.members.map((m) => (
                                        <SelectItem key={m.id} value={String(m.id)}>
                                            Member: {m.first_name} {m.last_name} ({m.age} yrs, {m.relationship_to_head})
                                            {m.als_recommended ? ' - ALS Recommended' : ''}
                                            {m.tesda_recommended ? ' - TESDA Recommended' : ''}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="grant-amt">Grant / Voucher Amount (₱) *</Label>
                            <Input
                                id="grant-amt"
                                type="number"
                                required
                                value={assignForm.data.grant_amount}
                                onChange={(e) => assignForm.setData('grant_amount', Number(e.target.value))}
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="notes">Approval Notes / Triage Justification</Label>
                            <Textarea
                                id="notes"
                                rows={2}
                                value={assignForm.data.approval_notes}
                                onChange={(e) => assignForm.setData('approval_notes', e.target.value)}
                                placeholder="e.g. Endorsed based on XGBoost High Priority score and out-of-school minor status..."
                            />
                        </div>

                        <DialogFooter className="pt-4">
                            <Button type="button" variant="outline" onClick={() => setIsAssignOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={assignForm.processing} className="bg-emerald-600 text-white hover:bg-emerald-700">
                                Confirm & Approve Enrollment
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
