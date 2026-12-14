import { Head, router, useForm } from '@inertiajs/react';
import {
    Edit2,
    HeartHandshake,
    Layers,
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
import { Textarea } from '@/components/ui/textarea';
import type { BreadcrumbItem } from '@/types';

interface ProgramItem {
    id: number;
    name: string;
    code: string;
    category: string;
    target_age_group: string;
    description: string | null;
    funding_source: string | null;
    standard_grant_amount: number;
    slots_available: number;
    slots_enrolled: number;
    is_active: boolean;
    assignments_count: number;
}

interface ProgramsPageProps {
    programs: {
        data: ProgramItem[];
        current_page: number;
        last_page: number;
        total: number;
    };
    filters: {
        search?: string;
        category?: string;
        target_age_group?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Super Admin', href: '/admin/users' },
    { title: 'Welfare & Livelihood Programs', href: '/admin/programs' },
];

export default function ProgramsIndex({ programs, filters }: ProgramsPageProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedCategory, setSelectedCategory] = useState(filters.category || 'all');
    const [selectedAgeGroup, setSelectedAgeGroup] = useState(filters.target_age_group || 'all');

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingProgram, setEditingProgram] = useState<ProgramItem | null>(null);
    const [deletingProgram, setDeletingProgram] = useState<ProgramItem | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const form = useForm({
        name: '',
        code: '',
        category: 'livelihood',
        target_age_group: 'youth_18_30',
        description: '',
        funding_source: '',
        standard_grant_amount: 10000,
        slots_available: 100,
        is_active: true,
    });

    const handleFilterChange = (overrides: Record<string, string>) => {
        const query: Record<string, string> = {
            search,
            category: selectedCategory === 'all' ? '' : selectedCategory,
            target_age_group: selectedAgeGroup === 'all' ? '' : selectedAgeGroup,
            ...overrides,
        };
        Object.keys(query).forEach((k) => !query[k] && delete query[k]);
        router.get('/admin/programs', query, { preserveState: true, replace: true });
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        handleFilterChange({ search });
    };

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/admin/programs', {
            onSuccess: () => {
                setIsCreateOpen(false);
                form.reset();
            },
        });
    };

    const openEdit = (p: ProgramItem) => {
        setEditingProgram(p);
        form.setData({
            name: p.name,
            code: p.code,
            category: p.category,
            target_age_group: p.target_age_group,
            description: p.description || '',
            funding_source: p.funding_source || '',
            standard_grant_amount: p.standard_grant_amount,
            slots_available: p.slots_available,
            is_active: p.is_active,
        });
    };

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingProgram) return;

        form.put(`/admin/programs/${editingProgram.id}`, {
            onSuccess: () => {
                setEditingProgram(null);
                form.reset();
            },
        });
    };

    const handleDelete = (p: ProgramItem) => {
        setDeletingProgram(p);
    };

    const confirmDelete = () => {
        if (!deletingProgram) return;
        setIsDeleting(true);
        router.delete(`/admin/programs/${deletingProgram.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
                setDeletingProgram(null);
            },
        });
    };

    return (
        <>
            <Head title="Welfare & Livelihood Program Categories - Super Admin" />

            <div className="flex flex-col gap-6 p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Welfare & Livelihood Program Categories</h1>
                        <p className="text-sm text-muted-foreground">
                            Super Admin Objectives 1.2 & 1.3: Manage local government welfare categories, livelihood grants, and target age brackets.
                        </p>
                    </div>

                    <Button onClick={() => setIsCreateOpen(true)} className="bg-emerald-600 text-white hover:bg-emerald-700">
                        <Plus className="mr-2 size-4" /> Add Program Category
                    </Button>
                </div>

                {/* Filters */}
                <Card className="border-border/60">
                    <CardContent className="pt-6">
                        <form onSubmit={handleSearch} className="grid gap-4 sm:grid-cols-3">
                            <div>
                                <Label htmlFor="search-p" className="text-xs">Search Program Name / Code</Label>
                                <div className="relative mt-1">
                                    <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                                    <Input
                                        id="search-p"
                                        placeholder="Search by name or code..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="pl-9"
                                    />
                                </div>
                            </div>

                            <div>
                                <Label className="text-xs">Category</Label>
                                <Select
                                    value={selectedCategory}
                                    onValueChange={(val) => {
                                        setSelectedCategory(val);
                                        handleFilterChange({ category: val === 'all' ? '' : val });
                                    }}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="All Categories" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Categories</SelectItem>
                                        <SelectItem value="educational_subsidy">Educational Subsidy (ALS / Balik-Aral)</SelectItem>
                                        <SelectItem value="skills_training">Skills Training (TESDA NC II)</SelectItem>
                                        <SelectItem value="livelihood">Sustainable Livelihood (SLP)</SelectItem>
                                        <SelectItem value="welfare_relief">Welfare & Medical Relief (AICS)</SelectItem>
                                        <SelectItem value="shelter_assistance">Shelter Assistance</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label className="text-xs">Target Age Group</Label>
                                <Select
                                    value={selectedAgeGroup}
                                    onValueChange={(val) => {
                                        setSelectedAgeGroup(val);
                                        handleFilterChange({ target_age_group: val === 'all' ? '' : val });
                                    }}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="All Age Brackets" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Age Brackets</SelectItem>
                                        <SelectItem value="minors_15_17">Minors (Ages 15-17)</SelectItem>
                                        <SelectItem value="youth_18_30">Young Adults (Ages 18-30)</SelectItem>
                                        <SelectItem value="families">Vulnerable Families</SelectItem>
                                        <SelectItem value="all_ages">All Ages (Crisis Situations)</SelectItem>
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
                            <CardTitle className="text-base">Registered Welfare & Livelihood Programs</CardTitle>
                            <CardDescription>
                                Active program slots and funding sources for Digos City CSWDO
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
                                    <tr>
                                        <th className="px-6 py-3.5">Program Name & Code</th>
                                        <th className="px-6 py-3.5">Category</th>
                                        <th className="px-6 py-3.5">Target Age Group</th>
                                        <th className="px-6 py-3.5">Standard Grant</th>
                                        <th className="px-6 py-3.5">Capacity & Enrolled</th>
                                        <th className="px-6 py-3.5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/60">
                                    {programs.data.map((p) => (
                                        <tr key={p.id} className="transition-colors hover:bg-muted/20">
                                            <td className="px-6 py-4">
                                                <div className="font-semibold text-foreground">{p.name}</div>
                                                <div className="text-xs font-mono text-muted-foreground">{p.code}</div>
                                                {p.funding_source && (
                                                    <div className="text-xs text-neutral-500 mt-0.5">
                                                        Fund: {p.funding_source}
                                                    </div>
                                                )}
                                            </td>

                                            <td className="px-6 py-4">
                                                <CategoryBadge category={p.category} />
                                            </td>

                                            <td className="px-6 py-4">
                                                <AgeGroupBadge ageGroup={p.target_age_group} />
                                            </td>

                                            <td className="px-6 py-4">
                                                <span className="font-bold text-foreground">
                                                    ₱{Number(p.standard_grant_amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="space-y-1">
                                                    <div className="flex justify-between text-xs">
                                                        <span>{p.slots_enrolled} enrolled</span>
                                                        <span className="text-muted-foreground">/ {p.slots_available} slots</span>
                                                    </div>
                                                    <div className="h-1.5 w-28 overflow-hidden rounded-full bg-muted">
                                                        <div
                                                            className="h-full bg-emerald-500"
                                                            style={{
                                                                width: `${Math.min(100, (p.slots_enrolled / Math.max(1, p.slots_available)) * 100)}%`,
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => openEdit(p)}
                                                        className="size-8 p-0"
                                                    >
                                                        <Edit2 className="size-4" />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => handleDelete(p)}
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
                <DialogContent className="max-w-md sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Add Welfare/Livelihood Program</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="p-name">Program Name *</Label>
                            <Input
                                id="p-name"
                                required
                                value={form.data.name}
                                onChange={(e) => form.setData('name', e.target.value)}
                                placeholder="e.g. Sustainable Livelihood Seed Capital"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="p-code">Program Code *</Label>
                                <Input
                                    id="p-code"
                                    required
                                    value={form.data.code}
                                    onChange={(e) => form.setData('code', e.target.value)}
                                    placeholder="e.g. CSWDO-SLP-07"
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="p-cat">Program Category *</Label>
                                <Select
                                    value={form.data.category}
                                    onValueChange={(val) => form.setData('category', val)}
                                >
                                    <SelectTrigger id="p-cat">
                                        <SelectValue placeholder="Category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="educational_subsidy">Educational Subsidy</SelectItem>
                                        <SelectItem value="skills_training">Skills Training (TESDA)</SelectItem>
                                        <SelectItem value="livelihood">Livelihood Grant</SelectItem>
                                        <SelectItem value="welfare_relief">Welfare Relief (AICS)</SelectItem>
                                        <SelectItem value="shelter_assistance">Shelter Assistance</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="p-age">Target Age Group *</Label>
                                <Select
                                    value={form.data.target_age_group}
                                    onValueChange={(val) => form.setData('target_age_group', val)}
                                >
                                    <SelectTrigger id="p-age">
                                        <SelectValue placeholder="Age Group" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="minors_15_17">Minors (Ages 15-17)</SelectItem>
                                        <SelectItem value="youth_18_30">Young Adults (Ages 18-30)</SelectItem>
                                        <SelectItem value="families">Vulnerable Families</SelectItem>
                                        <SelectItem value="all_ages">All Ages (Crisis)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="p-grant">Standard Grant (₱) *</Label>
                                <Input
                                    id="p-grant"
                                    type="number"
                                    required
                                    value={form.data.standard_grant_amount}
                                    onChange={(e) => form.setData('standard_grant_amount', Number(e.target.value))}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="p-slots">Available Slots *</Label>
                                <Input
                                    id="p-slots"
                                    type="number"
                                    required
                                    value={form.data.slots_available}
                                    onChange={(e) => form.setData('slots_available', Number(e.target.value))}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="p-fund">Funding Source</Label>
                                <Input
                                    id="p-fund"
                                    value={form.data.funding_source}
                                    onChange={(e) => form.setData('funding_source', e.target.value)}
                                    placeholder="e.g. CSWDO Trust Fund / DSWD"
                                />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="p-desc">Program Description</Label>
                            <Textarea
                                id="p-desc"
                                rows={2}
                                value={form.data.description}
                                onChange={(e) => form.setData('description', e.target.value)}
                            />
                        </div>

                        <DialogFooter className="pt-4">
                            <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={form.processing} className="bg-emerald-600 text-white hover:bg-emerald-700">
                                Save Program
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Edit Modal */}
            <Dialog open={!!editingProgram} onOpenChange={(o) => !o && setEditingProgram(null)}>
                <DialogContent className="max-w-md sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Edit Program: {editingProgram?.name}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleUpdate} className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="ep-name">Program Name *</Label>
                            <Input
                                id="ep-name"
                                required
                                value={form.data.name}
                                onChange={(e) => form.setData('name', e.target.value)}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="ep-code">Program Code *</Label>
                                <Input
                                    id="ep-code"
                                    required
                                    value={form.data.code}
                                    onChange={(e) => form.setData('code', e.target.value)}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="ep-cat">Category *</Label>
                                <Select
                                    value={form.data.category}
                                    onValueChange={(val) => form.setData('category', val)}
                                >
                                    <SelectTrigger id="ep-cat">
                                        <SelectValue placeholder="Category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="educational_subsidy">Educational Subsidy</SelectItem>
                                        <SelectItem value="skills_training">Skills Training (TESDA)</SelectItem>
                                        <SelectItem value="livelihood">Livelihood Grant</SelectItem>
                                        <SelectItem value="welfare_relief">Welfare Relief (AICS)</SelectItem>
                                        <SelectItem value="shelter_assistance">Shelter Assistance</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="ep-age">Target Age Group *</Label>
                                <Select
                                    value={form.data.target_age_group}
                                    onValueChange={(val) => form.setData('target_age_group', val)}
                                >
                                    <SelectTrigger id="ep-age">
                                        <SelectValue placeholder="Age Group" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="minors_15_17">Minors (Ages 15-17)</SelectItem>
                                        <SelectItem value="youth_18_30">Young Adults (Ages 18-30)</SelectItem>
                                        <SelectItem value="families">Vulnerable Families</SelectItem>
                                        <SelectItem value="all_ages">All Ages (Crisis)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="ep-grant">Standard Grant (₱) *</Label>
                                <Input
                                    id="ep-grant"
                                    type="number"
                                    required
                                    value={form.data.standard_grant_amount}
                                    onChange={(e) => form.setData('standard_grant_amount', Number(e.target.value))}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="ep-slots">Available Slots *</Label>
                                <Input
                                    id="ep-slots"
                                    type="number"
                                    required
                                    value={form.data.slots_available}
                                    onChange={(e) => form.setData('slots_available', Number(e.target.value))}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="ep-fund">Funding Source</Label>
                                <Input
                                    id="ep-fund"
                                    value={form.data.funding_source}
                                    onChange={(e) => form.setData('funding_source', e.target.value)}
                                />
                            </div>
                        </div>

                        <DialogFooter className="pt-4">
                            <Button type="button" variant="outline" onClick={() => setEditingProgram(null)}>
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
                open={deletingProgram !== null}
                onOpenChange={(open) => {
                    if (!open && !isDeleting) {
                        setDeletingProgram(null);
                    }
                }}
                title="Delete program category?"
                description={`Are you sure you want to delete "${deletingProgram?.name ?? ''}"? Existing survey references will remain, but it will no longer be available for new assignments.`}
                confirmLabel="Delete Program"
                processing={isDeleting}
                onConfirm={confirmDelete}
            />
        </>
    );
}

function CategoryBadge({ category }: { category: string }) {
    switch (category) {
        case 'educational_subsidy':
            return <Badge className="bg-blue-500/15 text-blue-700 dark:text-blue-300">Educational Subsidy (ALS)</Badge>;
        case 'skills_training':
            return <Badge className="bg-cyan-500/15 text-cyan-700 dark:text-cyan-300">Skills Training (TESDA)</Badge>;
        case 'livelihood':
            return <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">Livelihood (SLP)</Badge>;
        case 'welfare_relief':
            return <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300">Welfare Relief (AICS)</Badge>;
        case 'shelter_assistance':
            return <Badge className="bg-purple-500/15 text-purple-700 dark:text-purple-300">Shelter Assistance</Badge>;
        default:
            return <Badge variant="outline">{category}</Badge>;
    }
}

function AgeGroupBadge({ ageGroup }: { ageGroup: string }) {
    switch (ageGroup) {
        case 'minors_15_17':
            return <Badge variant="outline" className="border-cyan-500/40 text-cyan-700 dark:text-cyan-300">Minors (15-17)</Badge>;
        case 'youth_18_30':
            return <Badge variant="outline" className="border-teal-500/40 text-teal-700 dark:text-teal-300">Youth (18-30)</Badge>;
        case 'families':
            return <Badge variant="outline">Families</Badge>;
        default:
            return <Badge variant="outline">{ageGroup}</Badge>;
    }
}

ProgramsIndex.layout = { breadcrumbs };
