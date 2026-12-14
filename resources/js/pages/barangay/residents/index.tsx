import { Head, Link, router } from '@inertiajs/react';
import { Eye, Mail, MapPin, Phone, Search, UserCheck, Users } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { residents as residentsRoute } from '@/actions/App/Http/Controllers/Barangay/YouthMonitoringController';

type Resident = {
    id: number;
    name: string;
    email: string;
    phone_number: string | null;
    birthdate: string | null;
    age: number | null;
    age_bracket: string | null;
    is_active: boolean;
    email_verified: boolean;
    has_submitted: boolean;
    submissions_count: number;
    assistance_status: string | null;
    last_submitted_at: string | null;
    registered_at: string | null;
};

type Props = {
    residents: {
        data: Resident[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
        total: number;
    };
    barangay: { id: number; name: string; code: string };
    filters: {
        search: string;
        age_bracket: string;
        survey_status: string;
    };
};

export default function BarangayResidentsIndex({
    residents,
    barangay,
    filters,
}: Props) {
    const [search, setSearch] = useState(filters.search);
    const [ageBracket, setAgeBracket] = useState(filters.age_bracket);
    const [surveyStatus, setSurveyStatus] = useState(filters.survey_status);
    const [selectedResident, setSelectedResident] = useState<Resident | null>(
        null,
    );

    function applyFilters(event: React.FormEvent) {
        event.preventDefault();
        router.get(
            residentsRoute.url({
                query: {
                    search: search.trim() || undefined,
                    age_bracket: ageBracket || undefined,
                    survey_status: surveyStatus || undefined,
                },
            }),
            {},
            { preserveState: true, replace: true },
        );
    }

    function resetFilters() {
        setSearch('');
        setAgeBracket('');
        setSurveyStatus('');
        router.get(residentsRoute.url(), {}, { preserveState: true, replace: true });
    }

    return (
        <>
            <Head title={`Residents — ${barangay.name}`} />
            <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-6">
                <header className="dash-float-up flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <p className="inline-flex items-center gap-2 text-sm font-medium text-[#294D9C]">
                            <MapPin className="size-4" />
                            {barangay.name} · {barangay.code}
                        </p>
                        <h1 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
                            Barangay Youth Residents
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Registered youth resident accounts and personal
                            details in {barangay.name}.
                        </p>
                    </div>
                    <div className="flex items-center gap-2 rounded-lg border bg-card px-3.5 py-2 text-sm shadow-xs">
                        <Users className="size-4 text-[#294D9C]" />
                        <span className="font-semibold tabular-nums">
                            {residents.total}
                        </span>
                        <span className="text-muted-foreground">
                            total residents
                        </span>
                    </div>
                </header>

                <Card className="dash-float-up shadow-xs" style={{ animationDelay: '80ms' }}>
                    <CardContent className="pt-6">
                        <form
                            onSubmit={applyFilters}
                            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end"
                        >
                            <label className="grid gap-1 text-sm">
                                Search resident
                                <Input
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="Name, email, or phone"
                                    className="h-10"
                                />
                            </label>

                            <label className="grid gap-1 text-sm">
                                Age bracket
                                <select
                                    value={ageBracket}
                                    onChange={(event) =>
                                        setAgeBracket(event.target.value)
                                    }
                                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="">All youth (15–30)</option>
                                    <option value="15-17">15–17 (Minors)</option>
                                    <option value="18-30">18–30 (Young Adults)</option>
                                </select>
                            </label>

                            <label className="grid gap-1 text-sm">
                                Survey status
                                <select
                                    value={surveyStatus}
                                    onChange={(event) =>
                                        setSurveyStatus(event.target.value)
                                    }
                                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="">All statuses</option>
                                    <option value="surveyed">Surveyed</option>
                                    <option value="not_surveyed">
                                        Not yet surveyed
                                    </option>
                                </select>
                            </label>

                            <div className="flex gap-2">
                                <Button type="submit" className="flex-1">
                                    <Search className="size-4" />
                                    Filter
                                </Button>
                                {(filters.search ||
                                    filters.age_bracket ||
                                    filters.survey_status) && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={resetFilters}
                                    >
                                        Reset
                                    </Button>
                                )}
                            </div>
                        </form>
                    </CardContent>
                </Card>

                <Card className="dash-float-up shadow-xs" style={{ animationDelay: '160ms' }}>
                    <CardHeader>
                        <CardTitle>Resident Accounts &amp; Personal Info</CardTitle>
                        <CardDescription>
                            Read-only directory limited to {barangay.name} youth
                            accounts.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {residents.data.length === 0 ? (
                            <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                                No youth residents match the current filters in{' '}
                                {barangay.name}.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[680px] text-left text-sm">
                                    <thead className="border-b text-xs uppercase text-muted-foreground">
                                        <tr>
                                            <th className="px-3 py-2.5">Resident</th>
                                            <th className="px-3 py-2.5">Contact Info</th>
                                            <th className="px-3 py-2.5">Age &amp; Birthdate</th>
                                            <th className="px-3 py-2.5">Account</th>
                                            <th className="px-3 py-2.5">Survey</th>
                                            <th className="px-3 py-2.5 text-right">Details</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {residents.data.map((resident) => (
                                            <tr
                                                key={resident.id}
                                                className="border-b last:border-0 hover:bg-muted/30"
                                            >
                                                <td className="px-3 py-3">
                                                    <div className="font-medium text-foreground">
                                                        {resident.name}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        Joined{' '}
                                                        {resident.registered_at ??
                                                            '—'}
                                                    </div>
                                                </td>
                                                <td className="px-3 py-3 text-xs text-muted-foreground">
                                                    <div className="flex items-center gap-1.5">
                                                        <Mail className="size-3.5 shrink-0" />
                                                        <span>{resident.email}</span>
                                                    </div>
                                                    {resident.phone_number && (
                                                        <div className="mt-1 flex items-center gap-1.5">
                                                            <Phone className="size-3.5 shrink-0" />
                                                            <span>
                                                                {resident.phone_number}
                                                            </span>
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-3 py-3 text-xs">
                                                    <div className="font-medium text-foreground">
                                                        {resident.age !== null
                                                            ? `${resident.age} yrs (${resident.age_bracket ?? '—'})`
                                                            : '—'}
                                                    </div>
                                                    <div className="text-muted-foreground">
                                                        DOB:{' '}
                                                        {resident.birthdate ??
                                                            '—'}
                                                    </div>
                                                </td>
                                                <td className="px-3 py-3">
                                                    <Badge
                                                        variant={
                                                            resident.is_active
                                                                ? 'secondary'
                                                                : 'outline'
                                                        }
                                                    >
                                                        {resident.is_active
                                                            ? 'Active'
                                                            : 'Inactive'}
                                                    </Badge>
                                                </td>
                                                <td className="px-3 py-3">
                                                    <div className="flex flex-col items-start gap-1">
                                                        <Badge
                                                            variant={
                                                                resident.has_submitted
                                                                    ? 'default'
                                                                    : 'outline'
                                                            }
                                                        >
                                                            {resident.has_submitted
                                                                ? 'Surveyed'
                                                                : 'Not yet surveyed'}
                                                        </Badge>
                                                        {resident.assistance_status && (
                                                            <span className="text-[11px] text-muted-foreground">
                                                                {
                                                                    resident.assistance_status
                                                                }
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-3 py-3 text-right">
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() =>
                                                            setSelectedResident(
                                                                resident,
                                                            )
                                                        }
                                                    >
                                                        <Eye className="size-3.5" />
                                                        View info
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {residents.links.length > 3 && (
                            <nav
                                className="mt-4 flex flex-wrap items-center justify-end gap-1.5"
                                aria-label="Residents pagination"
                            >
                                {residents.links.map((link, index) => (
                                    <Button
                                        key={`${link.label}-${index}`}
                                        asChild={link.url !== null}
                                        variant={
                                            link.active ? 'default' : 'outline'
                                        }
                                        size="sm"
                                        disabled={link.url === null}
                                    >
                                        {link.url ? (
                                            <Link href={link.url}>
                                                <span
                                                    dangerouslySetInnerHTML={{
                                                        __html: link.label,
                                                    }}
                                                />
                                            </Link>
                                        ) : (
                                            <span
                                                dangerouslySetInnerHTML={{
                                                    __html: link.label,
                                                }}
                                            />
                                        )}
                                    </Button>
                                ))}
                            </nav>
                        )}
                    </CardContent>
                </Card>
            </main>

            <Dialog
                open={selectedResident !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setSelectedResident(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <UserCheck className="size-5 text-[#294D9C]" />
                            {selectedResident?.name}
                        </DialogTitle>
                        <DialogDescription>
                            Registered youth resident profile in {barangay.name}
                        </DialogDescription>
                    </DialogHeader>
                    {selectedResident && (
                        <dl className="grid grid-cols-2 gap-3 rounded-lg border bg-muted/20 p-4 text-sm">
                            <div className="col-span-2">
                                <dt className="text-xs text-muted-foreground">
                                    Email address
                                </dt>
                                <dd className="font-medium">
                                    {selectedResident.email}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-muted-foreground">
                                    Phone number
                                </dt>
                                <dd className="font-medium">
                                    {selectedResident.phone_number ?? '—'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-muted-foreground">
                                    Birthdate
                                </dt>
                                <dd className="font-medium">
                                    {selectedResident.birthdate ?? '—'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-muted-foreground">
                                    Age &amp; Bracket
                                </dt>
                                <dd className="font-medium">
                                    {selectedResident.age !== null
                                        ? `${selectedResident.age} yrs (${selectedResident.age_bracket ?? '—'})`
                                        : '—'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-muted-foreground">
                                    Account Status
                                </dt>
                                <dd className="font-medium">
                                    {selectedResident.is_active
                                        ? 'Active'
                                        : 'Inactive'}
                                    {selectedResident.email_verified
                                        ? ' · Verified'
                                        : ' · Unverified'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-muted-foreground">
                                    Survey Submissions
                                </dt>
                                <dd className="font-medium">
                                    {selectedResident.submissions_count}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-muted-foreground">
                                    CSWDO Referral Status
                                </dt>
                                <dd className="font-medium">
                                    {selectedResident.assistance_status ??
                                        'Not yet surveyed'}
                                </dd>
                            </div>
                            <div className="col-span-2">
                                <dt className="text-xs text-muted-foreground">
                                    Registered Date
                                </dt>
                                <dd className="font-medium">
                                    {selectedResident.registered_at ?? '—'}
                                </dd>
                            </div>
                        </dl>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}

