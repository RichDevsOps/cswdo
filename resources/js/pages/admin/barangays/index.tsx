import { Head, router, useForm } from '@inertiajs/react';
import {
    Edit2,
    MapPin,
    Plus,
    Search,
    Trash2,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/confirm-dialog';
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
import type { BreadcrumbItem } from '@/types';

interface BarangayItem {
    id: number;
    name: string;
    code: string;
    district_zone: string;
    captain_name: string | null;
    contact_number: string | null;
    estimated_population: number;
    is_active: boolean;
    households_count: number;
    high_priority_count: number;
    moderate_priority_count: number;
    low_priority_count: number;
    users_count: number;
}

interface BarangaysPageProps {
    barangays: {
        data: BarangayItem[];
        current_page: number;
        last_page: number;
        total: number;
    };
    districts: string[];
    filters: {
        search?: string;
        district_zone?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Super Admin', href: '/admin/users' },
    { title: 'Barangay Master List', href: '/admin/barangays' },
];

export default function BarangaysIndex({ barangays, districts, filters }: BarangaysPageProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedDistrict, setSelectedDistrict] = useState(filters.district_zone || 'all');
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingBarangay, setEditingBarangay] = useState<BarangayItem | null>(null);
    const [deletingBarangay, setDeletingBarangay] = useState<BarangayItem | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const form = useForm({
        name: '',
        code: '',
        district_zone: '',
        captain_name: '',
        contact_number: '',
        estimated_population: 0,
        is_active: true,
    });

    const handleFilterChange = (overrides: Record<string, string>) => {
        const query: Record<string, string> = {
            search,
            district_zone: selectedDistrict === 'all' ? '' : selectedDistrict,
            ...overrides,
        };
        Object.keys(query).forEach((k) => !query[k] && delete query[k]);
        router.get('/admin/barangays', query, { preserveState: true, replace: true });
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        handleFilterChange({ search });
    };

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/admin/barangays', {
            onSuccess: () => {
                setIsCreateOpen(false);
                form.reset();
            },
        });
    };

    const openEdit = (b: BarangayItem) => {
        setEditingBarangay(b);
        form.setData({
            name: b.name,
            code: b.code,
            district_zone: b.district_zone,
            captain_name: b.captain_name || '',
            contact_number: b.contact_number || '',
            estimated_population: b.estimated_population,
            is_active: b.is_active,
        });
    };

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingBarangay) return;
        form.put(`/admin/barangays/${editingBarangay.id}`, {
            onSuccess: () => {
                setEditingBarangay(null);
                form.reset();
            },
        });
    };

    const handleDelete = (b: BarangayItem) => {
        setDeletingBarangay(b);
    };

    const confirmDelete = () => {
        if (!deletingBarangay) return;
        setIsDeleting(true);
        router.delete(`/admin/barangays/${deletingBarangay.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
                setDeletingBarangay(null);
            },
        });
    };

    return (
        <>
            <Head title="Barangay Master List - Digos City" />

            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Digos City Barangay Master List</h1>
                        <p className="text-sm text-muted-foreground">
                            Super Admin Objectives 1.2 & 1.3: Reference data, jurisdiction boundaries, and demographic parameters.
                        </p>
                    </div>

                    <Button onClick={() => setIsCreateOpen(true)} className="bg-emerald-600 text-white hover:bg-emerald-700">
                        <Plus className="mr-2 size-4" /> Add Barangay
                    </Button>
                </div>

                {/* Filters */}
                <Card className="border-border/60">
                    <CardContent className="pt-6">
                        <form onSubmit={handleSearch} className="grid gap-4 sm:grid-cols-3">
                            <div className="sm:col-span-2">
                                <Label htmlFor="search-b" className="text-xs">Search Barangay Name / Code / Captain</Label>
                                <div className="relative mt-1">
                                    <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                                    <Input
                                        id="search-b"
                                        placeholder="Search by name, code (e.g. BRGY-CGN), or captain..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="pl-9"
                                    />
                                </div>
                            </div>

                            <div>
                                <Label className="text-xs">District / Zone</Label>
                                <Select
                                    value={selectedDistrict}
                                    onValueChange={(val) => {
                                        setSelectedDistrict(val);
                                        handleFilterChange({ district_zone: val === 'all' ? '' : val });
                                    }}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="All Districts" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Districts</SelectItem>
                                        {districts.map((d) => (
                                            <SelectItem key={d} value={d}>
                                                {d}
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
                            <CardTitle className="text-base">{barangays.total} Digos City Barangays</CardTitle>
                            <CardDescription>
                                Consolidated master lists with active profiling counts
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
                                    <tr>
                                        <th className="px-6 py-3.5">Barangay & Code</th>
                                        <th className="px-6 py-3.5">District / Zone</th>
                                        <th className="px-6 py-3.5">Punong Barangay (Captain)</th>
                                        <th className="px-6 py-3.5">Est. Population</th>
                                        <th className="px-6 py-3.5">Profiled Households</th>
                                        <th className="px-6 py-3.5">Vulnerability Breakdown</th>
                                        <th className="px-6 py-3.5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/60">
                                    {barangays.data.map((b) => (
                                        <tr key={b.id} className="transition-colors hover:bg-muted/20">
                                            <td className="px-6 py-4">
                                                <div className="font-semibold text-foreground">{b.name}</div>
                                                <div className="text-xs font-mono text-muted-foreground">{b.code}</div>
                                            </td>

                                            <td className="px-6 py-4">
                                                <Badge variant="outline">{b.district_zone}</Badge>
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="font-medium text-foreground">{b.captain_name || '—'}</div>
                                                <div className="text-xs text-muted-foreground">{b.contact_number || 'No contact'}</div>
                                            </td>

                                            <td className="px-6 py-4">
                                                <span className="font-semibold">{b.estimated_population.toLocaleString()}</span>
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="font-bold text-foreground">
                                                    {b.households_count} <span className="text-xs font-normal text-muted-foreground">families</span>
                                                </div>
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-1.5 text-xs">
                                                    <span className="rounded bg-rose-500/10 px-1.5 py-0.5 font-bold text-rose-600 dark:text-rose-400">
                                                        {b.high_priority_count} High
                                                    </span>
                                                    <span className="rounded bg-amber-500/10 px-1.5 py-0.5 font-medium text-amber-600 dark:text-amber-400">
                                                        {b.moderate_priority_count} Mod
                                                    </span>
                                                    <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 font-medium text-emerald-600 dark:text-emerald-400">
                                                        {b.low_priority_count} Low
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => openEdit(b)}
                                                        className="size-8 p-0"
                                                    >
                                                        <Edit2 className="size-4" />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => handleDelete(b)}
                                                        className="size-8 p-0 text-rose-600 hover:text-rose-700"
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Create Modal */}
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Barangay to Master List</DialogTitle>
                        <DialogDescription>Register a new administrative barangay within Digos City.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="b-name">Barangay Name *</Label>
                                <Input
                                    id="b-name"
                                    required
                                    value={form.data.name}
                                    onChange={(e) => form.setData('name', e.target.value)}
                                    placeholder="e.g. San Jose"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="b-code">Barangay Code *</Label>
                                <Input
                                    id="b-code"
                                    required
                                    value={form.data.code}
                                    onChange={(e) => form.setData('code', e.target.value)}
                                    placeholder="e.g. BRGY-SJO"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="b-district">District / Zone *</Label>
                                <Input
                                    id="b-district"
                                    required
                                    value={form.data.district_zone}
                                    onChange={(e) => form.setData('district_zone', e.target.value)}
                                    placeholder="e.g. Urban North"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="b-pop">Estimated Population</Label>
                                <Input
                                    id="b-pop"
                                    type="number"
                                    value={form.data.estimated_population}
                                    onChange={(e) => form.setData('estimated_population', Number(e.target.value))}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="b-captain">Punong Barangay (Captain)</Label>
                                <Input
                                    id="b-captain"
                                    value={form.data.captain_name}
                                    onChange={(e) => form.setData('captain_name', e.target.value)}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="b-contact">Contact Number</Label>
                                <Input
                                    id="b-contact"
                                    value={form.data.contact_number}
                                    onChange={(e) => form.setData('contact_number', e.target.value)}
                                    placeholder="0917-000-0000"
                                />
                            </div>
                        </div>

                        <DialogFooter className="pt-4">
                            <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={form.processing} className="bg-emerald-600 text-white hover:bg-emerald-700">
                                Save Barangay
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Edit Modal */}
            <Dialog open={!!editingBarangay} onOpenChange={(o) => !o && setEditingBarangay(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Barangay: {editingBarangay?.name}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleUpdate} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="eb-name">Barangay Name *</Label>
                                <Input
                                    id="eb-name"
                                    required
                                    value={form.data.name}
                                    onChange={(e) => form.setData('name', e.target.value)}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="eb-code">Barangay Code *</Label>
                                <Input
                                    id="eb-code"
                                    required
                                    value={form.data.code}
                                    onChange={(e) => form.setData('code', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="eb-district">District / Zone *</Label>
                                <Input
                                    id="eb-district"
                                    required
                                    value={form.data.district_zone}
                                    onChange={(e) => form.setData('district_zone', e.target.value)}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="eb-pop">Estimated Population</Label>
                                <Input
                                    id="eb-pop"
                                    type="number"
                                    value={form.data.estimated_population}
                                    onChange={(e) => form.setData('estimated_population', Number(e.target.value))}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="eb-captain">Punong Barangay (Captain)</Label>
                                <Input
                                    id="eb-captain"
                                    value={form.data.captain_name}
                                    onChange={(e) => form.setData('captain_name', e.target.value)}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="eb-contact">Contact Number</Label>
                                <Input
                                    id="eb-contact"
                                    value={form.data.contact_number}
                                    onChange={(e) => form.setData('contact_number', e.target.value)}
                                />
                            </div>
                        </div>

                        <DialogFooter className="pt-4">
                            <Button type="button" variant="outline" onClick={() => setEditingBarangay(null)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={form.processing} className="bg-emerald-600 text-white hover:bg-emerald-700">
                                Save Changes
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={deletingBarangay !== null}
                onOpenChange={(open) => {
                    if (!open && !isDeleting) {
                        setDeletingBarangay(null);
                    }
                }}
                title="Remove barangay?"
                description={`Are you sure you want to remove "${deletingBarangay?.name ?? ''}" from the Digos City master list? This action cannot be undone.`}
                confirmLabel="Delete Barangay"
                processing={isDeleting}
                onConfirm={confirmDelete}
            />
        </>
    );
}

BarangaysIndex.layout = { breadcrumbs };
