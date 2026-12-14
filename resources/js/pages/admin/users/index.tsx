import { Head, router, useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    Edit2,
    KeyRound,
    Lock,
    MapPin,
    Plus,
    RotateCcw,
    Search,
    Shield,
    Trash2,
    UserCheck,
    UserX,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/confirm-dialog';
import UserController from '@/actions/App/Http/Controllers/Admin/UserController';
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

interface BarangayOption {
    id: number;
    name: string;
    code: string;
}

interface UserItem {
    id: number;
    name: string;
    email: string;
    role: string;
    barangay_id: number | null;
    position_title: string | null;
    phone_number: string | null;
    is_active: boolean;
    deleted_at?: string | null;
    created_at: string;
    barangay?: {
        id: number;
        name: string;
        code: string;
    } | null;
}

interface UsersPageProps {
    users: {
        data: UserItem[];
        current_page: number;
        last_page: number;
        total: number;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    barangays: BarangayOption[];
    filters: {
        search?: string;
        role?: string;
        barangay_id?: string;
        is_active?: string;
        include_deleted?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Super Admin', href: '/admin/users' },
    { title: 'User Accounts & Roles', href: '/admin/users' },
];

export default function UsersIndex({
    users,
    barangays,
    filters,
}: UsersPageProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedRole, setSelectedRole] = useState(filters.role || 'all');
    const [selectedBarangay, setSelectedBarangay] = useState(
        filters.barangay_id || 'all',
    );
    const [selectedStatus, setSelectedStatus] = useState(
        filters.is_active || 'all',
    );
    const [selectedDeleted, setSelectedDeleted] = useState(
        filters.include_deleted === '1' ? 'true' : 'false',
    );

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<UserItem | null>(null);
    const [pendingAction, setPendingAction] = useState<{
        type: 'delete' | 'toggle' | 'restore';
        user: UserItem;
    } | null>(null);
    const [isActionProcessing, setIsActionProcessing] = useState(false);

    // Create form
    const createForm = useForm({
        name: '',
        email: '',
        password: '',
        role: 'barangay_captain',
        barangay_id: '',
        position_title: '',
        phone_number: '',
        is_active: true,
    });

    // Edit form
    const editForm = useForm({
        name: '',
        email: '',
        password: '',
        role: 'barangay_staff',
        barangay_id: '',
        position_title: '',
        phone_number: '',
        is_active: true,
    });

    const handleFilterChange = (overrides: Record<string, string>) => {
        const query: Record<string, string> = {
            search,
            role: selectedRole === 'all' ? '' : selectedRole,
            barangay_id: selectedBarangay === 'all' ? '' : selectedBarangay,
            is_active: selectedStatus === 'all' ? '' : selectedStatus,
            include_deleted: selectedDeleted === 'true' ? '1' : '',
            ...overrides,
        };

        // Filter out empty params
        Object.keys(query).forEach((key) => {
            if (!query[key]) delete query[key];
        });

        router.get(UserController.index.url({ query }), {
            preserveState: true,
            replace: true,
        });
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleFilterChange({ search });
    };

    const handleCreateSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        createForm.post(UserController.store.url(), {
            onSuccess: () => {
                setIsCreateOpen(false);
                createForm.reset();
            },
        });
    };

    const openEditModal = (user: UserItem) => {
        setEditingUser(user);
        editForm.setData({
            name: user.name,
            email: user.email,
            password: '',
            role: user.role,
            barangay_id: user.barangay_id ? String(user.barangay_id) : '',
            position_title: user.position_title || '',
            phone_number: user.phone_number || '',
            is_active: user.is_active,
        });
    };

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingUser) return;

        editForm.put(UserController.update.url(editingUser.id), {
            onSuccess: () => {
                setEditingUser(null);
                editForm.reset();
            },
        });
    };

    const handleToggleStatus = (user: UserItem) => {
        setPendingAction({ type: 'toggle', user });
    };

    const handleDeleteUser = (user: UserItem) => {
        setPendingAction({ type: 'delete', user });
    };

    const handleRestoreUser = (user: UserItem) => {
        setPendingAction({ type: 'restore', user });
    };

    const confirmPendingAction = () => {
        if (!pendingAction) return;
        setIsActionProcessing(true);

        const options = {
            preserveScroll: true,
            onFinish: () => {
                setIsActionProcessing(false);
                setPendingAction(null);
            },
        };

        if (pendingAction.type === 'delete') {
            router.delete(UserController.destroy.url(pendingAction.user.id), options);
        } else if (pendingAction.type === 'toggle') {
            router.patch(UserController.toggleStatus.url(pendingAction.user.id), {}, options);
        } else {
            router.patch(UserController.restore.url(pendingAction.user.id), {}, options);
        }
    };

    return (
        <>
            <Head title="User Accounts & Role Permissions - Super Admin" />

            <div className="flex flex-col gap-6 p-6">
                {/* Header Section */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            User Management & Role Permissions
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Super Admin Objective 1.1: Create, Read, Update,
                            Delete accounts, role permissions, and activation
                            status.
                        </p>
                    </div>

                    <Button
                        onClick={() => setIsCreateOpen(true)}
                        className="bg-emerald-600 text-white hover:bg-emerald-700"
                    >
                        <Plus className="mr-2 size-4" /> Add User Account
                    </Button>
                </div>

                {/* Filters Card */}
                <Card className="border-border/60">
                    <CardContent className="pt-6">
                        <form
                            onSubmit={handleSearchSubmit}
                            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6"
                        >
                            {/* Search */}
                            <div className="lg:col-span-2">
                                <Label htmlFor="search" className="text-xs">
                                    Search Name / Email / Title
                                </Label>
                                <div className="relative mt-1">
                                    <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" />
                                    <Input
                                        id="search"
                                        placeholder="Type name, email, or position..."
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                        className="pl-9"
                                    />
                                </div>
                            </div>

                            {/* Role Filter */}
                            <div>
                                <Label className="text-xs">
                                    Role Permission
                                </Label>
                                <Select
                                    value={selectedRole}
                                    onValueChange={(val) => {
                                        setSelectedRole(val);
                                        handleFilterChange({
                                            role: val === 'all' ? '' : val,
                                        });
                                    }}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="All Roles" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All Roles
                                        </SelectItem>
                                        <SelectItem value="super_admin">
                                            Super Admin
                                        </SelectItem>
                                        <SelectItem value="welfare_officer">
                                            CSWDO Officer
                                        </SelectItem>
                                        <SelectItem value="barangay_captain">
                                            Brgy. Cap
                                        </SelectItem>
                                        <SelectItem value="youth">
                                            Youth
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Barangay Filter */}
                            <div>
                                <Label className="text-xs">
                                    Barangay Jurisdiction
                                </Label>
                                <Select
                                    value={selectedBarangay}
                                    onValueChange={(val) => {
                                        setSelectedBarangay(val);
                                        handleFilterChange({
                                            barangay_id:
                                                val === 'all' ? '' : val,
                                        });
                                    }}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="All Barangays" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All Barangays
                                        </SelectItem>
                                        {barangays.map((b) => (
                                            <SelectItem
                                                key={b.id}
                                                value={String(b.id)}
                                            >
                                                {b.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Status Filter */}
                            <div>
                                <Label className="text-xs">
                                    Account Status
                                </Label>
                                <Select
                                    value={selectedStatus}
                                    onValueChange={(val) => {
                                        setSelectedStatus(val);
                                        handleFilterChange({
                                            is_active: val === 'all' ? '' : val,
                                        });
                                    }}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="All Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All Status
                                        </SelectItem>
                                        <SelectItem value="true">
                                            Active Only
                                        </SelectItem>
                                        <SelectItem value="false">
                                            Deactivated Only
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label className="text-xs">
                                    Deleted Accounts
                                </Label>
                                <Select
                                    value={selectedDeleted}
                                    onValueChange={(val) => {
                                        setSelectedDeleted(val);
                                        handleFilterChange({
                                            include_deleted:
                                                val === 'true' ? '1' : '',
                                        });
                                    }}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="Active accounts" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="false">
                                            Active accounts
                                        </SelectItem>
                                        <SelectItem value="true">
                                            Include deleted
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Users Table */}
                <Card className="border-border/60">
                    <CardHeader className="flex flex-row items-center justify-between pb-3">
                        <div>
                            <CardTitle className="text-base">
                                Registered System Users
                            </CardTitle>
                            <CardDescription>
                                Showing {users.data.length} of {users.total}{' '}
                                accounts
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b bg-muted/40 text-xs font-semibold text-muted-foreground uppercase">
                                    <tr>
                                        <th className="px-6 py-3.5">
                                            User & Contact
                                        </th>
                                        <th className="px-6 py-3.5">
                                            Assigned Role
                                        </th>
                                        <th className="px-6 py-3.5">
                                            Barangay Jurisdiction
                                        </th>
                                        <th className="px-6 py-3.5">
                                            Activation Status
                                        </th>
                                        <th className="px-6 py-3.5 text-right">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/60">
                                    {users.data.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={5}
                                                className="py-8 text-center text-muted-foreground"
                                            >
                                                No users matching the selected
                                                filters.
                                            </td>
                                        </tr>
                                    ) : (
                                        users.data.map((u) => (
                                            <tr
                                                key={u.id}
                                                className="transition-colors hover:bg-muted/20"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="font-semibold text-foreground">
                                                        {u.name}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {u.email}
                                                    </div>
                                                    {u.position_title && (
                                                        <div className="text-xs text-neutral-500">
                                                            {u.position_title}
                                                        </div>
                                                    )}
                                                    {u.deleted_at && (
                                                        <Badge
                                                            variant="outline"
                                                            className="mt-1 text-rose-700 dark:text-rose-300"
                                                        >
                                                            Deleted
                                                        </Badge>
                                                    )}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <RoleBadge role={u.role} />
                                                </td>

                                                <td className="px-6 py-4">
                                                    {u.barangay ? (
                                                        <div className="flex items-center gap-1.5 text-sm">
                                                            <MapPin className="size-3.5 text-emerald-600" />
                                                            <span>
                                                                Brgy.{' '}
                                                                {
                                                                    u.barangay
                                                                        .name
                                                                }
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs text-muted-foreground italic">
                                                            City-wide (All 26
                                                            Barangays)
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="px-6 py-4">
                                                    {u.deleted_at ? (
                                                        <Badge variant="outline">
                                                            Unavailable
                                                        </Badge>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleToggleStatus(
                                                                    u,
                                                                )
                                                            }
                                                            className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-80"
                                                            title="Click to toggle activation status"
                                                        >
                                                            {u.is_active ? (
                                                                <Badge className="bg-emerald-600/15 text-emerald-700 hover:bg-emerald-600/20 dark:text-emerald-300">
                                                                    <UserCheck className="mr-1 size-3" />{' '}
                                                                    Active
                                                                </Badge>
                                                            ) : (
                                                                <Badge
                                                                    variant="destructive"
                                                                    className="bg-rose-500/15 text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
                                                                >
                                                                    <UserX className="mr-1 size-3" />{' '}
                                                                    Deactivated
                                                                </Badge>
                                                            )}
                                                        </button>
                                                    )}
                                                </td>

                                                <td className="px-6 py-4 text-right">
                                                    {u.deleted_at ? (
                                                        <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            onClick={() =>
                                                                handleRestoreUser(
                                                                    u,
                                                                )
                                                            }
                                                            className="size-8 p-0"
                                                            title="Restore Account"
                                                        >
                                                            <RotateCcw className="size-4" />
                                                        </Button>
                                                    ) : (
                                                        <div className="flex items-center justify-end gap-2">
                                                            <Button
                                                                size="sm"
                                                                variant="ghost"
                                                                onClick={() =>
                                                                    openEditModal(
                                                                        u,
                                                                    )
                                                                }
                                                                className="size-8 p-0"
                                                                title="Edit Account"
                                                            >
                                                                <Edit2 className="size-4" />
                                                            </Button>

                                                            <Button
                                                                size="sm"
                                                                variant="ghost"
                                                                onClick={() =>
                                                                    handleDeleteUser(
                                                                        u,
                                                                    )
                                                                }
                                                                className="size-8 p-0 text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/20"
                                                                title="Delete Account"
                                                            >
                                                                <Trash2 className="size-4" />
                                                            </Button>
                                                        </div>
                                                    )}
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

            {/* Create User Dialog */}
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogContent className="max-w-md sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Create User Account</DialogTitle>
                        <DialogDescription>
                            Assign a verified account with scoped role
                            permissions.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleCreateSubmit} className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="create-name">Full Name *</Label>
                            <Input
                                id="create-name"
                                required
                                value={createForm.data.name}
                                onChange={(e) =>
                                    createForm.setData('name', e.target.value)
                                }
                                placeholder="e.g. Maria Santos"
                            />
                            {createForm.errors.name && (
                                <p className="text-xs text-rose-500">
                                    {createForm.errors.name}
                                </p>
                            )}
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="create-email">
                                Email Address *
                            </Label>
                            <Input
                                id="create-email"
                                type="email"
                                required
                                value={createForm.data.email}
                                onChange={(e) =>
                                    createForm.setData('email', e.target.value)
                                }
                                placeholder="name@digos.gov.ph"
                            />
                            {createForm.errors.email && (
                                <p className="text-xs text-rose-500">
                                    {createForm.errors.email}
                                </p>
                            )}
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="create-password">
                                Initial Password *
                            </Label>
                            <Input
                                id="create-password"
                                type="password"
                                required
                                value={createForm.data.password}
                                onChange={(e) =>
                                    createForm.setData(
                                        'password',
                                        e.target.value,
                                    )
                                }
                                placeholder="At least 8 characters"
                            />
                            {createForm.errors.password && (
                                <p className="text-xs text-rose-500">
                                    {createForm.errors.password}
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="create-role">
                                    Role Permission *
                                </Label>
                                <Select
                                    value={createForm.data.role}
                                    onValueChange={(val) =>
                                        createForm.setData('role', val)
                                    }
                                >
                                    <SelectTrigger id="create-role">
                                        <SelectValue placeholder="Select Role" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="super_admin">
                                            Super Admin
                                        </SelectItem>
                                        <SelectItem value="welfare_officer">
                                            CSWDO Officer
                                        </SelectItem>
                                        <SelectItem value="barangay_captain">
                                            Brgy. Cap
                                        </SelectItem>
                                        <SelectItem value="youth">
                                            Youth
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="create-barangay">
                                    Barangay Jurisdiction{' '}
                                    {[
                                        'barangay_captain',
                                        'barangay_staff',
                                        'youth',
                                    ].includes(createForm.data.role) && '*'}
                                </Label>
                                <Select
                                    value={createForm.data.barangay_id}
                                    onValueChange={(val) =>
                                        createForm.setData('barangay_id', val)
                                    }
                                >
                                    <SelectTrigger id="create-barangay">
                                        <SelectValue placeholder="Select Barangay" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {barangays.map((b) => (
                                            <SelectItem
                                                key={b.id}
                                                value={String(b.id)}
                                            >
                                                {b.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {createForm.errors.barangay_id && (
                                    <p className="text-xs text-rose-500">
                                        {createForm.errors.barangay_id}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="create-title">
                                    Position / Designation
                                </Label>
                                <Input
                                    id="create-title"
                                    value={createForm.data.position_title}
                                    onChange={(e) =>
                                        createForm.setData(
                                            'position_title',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="e.g. Social Worker I"
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="create-phone">
                                    Phone Number
                                </Label>
                                <Input
                                    id="create-phone"
                                    value={createForm.data.phone_number}
                                    onChange={(e) =>
                                        createForm.setData(
                                            'phone_number',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="0917-000-0000"
                                />
                            </div>
                        </div>

                        <DialogFooter className="pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsCreateOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={createForm.processing}
                                className="bg-emerald-600 text-white hover:bg-emerald-700"
                            >
                                {createForm.processing
                                    ? 'Creating...'
                                    : 'Create Account'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Edit User Dialog */}
            <Dialog
                open={!!editingUser}
                onOpenChange={(open) => !open && setEditingUser(null)}
            >
                <DialogContent className="max-w-md sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Edit User Account</DialogTitle>
                        <DialogDescription>
                            Update role permissions, jurisdiction, or
                            credentials for {editingUser?.name}.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleEditSubmit} className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="edit-name">Full Name *</Label>
                            <Input
                                id="edit-name"
                                required
                                value={editForm.data.name}
                                onChange={(e) =>
                                    editForm.setData('name', e.target.value)
                                }
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="edit-email">Email Address *</Label>
                            <Input
                                id="edit-email"
                                type="email"
                                required
                                value={editForm.data.email}
                                onChange={(e) =>
                                    editForm.setData('email', e.target.value)
                                }
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="edit-password">
                                New Password (leave blank to keep current)
                            </Label>
                            <Input
                                id="edit-password"
                                type="password"
                                value={editForm.data.password}
                                onChange={(e) =>
                                    editForm.setData('password', e.target.value)
                                }
                                placeholder="Enter new password if changing"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="edit-role">
                                    Role Permission *
                                </Label>
                                <Select
                                    value={editForm.data.role}
                                    onValueChange={(val) =>
                                        editForm.setData('role', val)
                                    }
                                >
                                    <SelectTrigger id="edit-role">
                                        <SelectValue placeholder="Select Role" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="super_admin">
                                            Super Admin
                                        </SelectItem>
                                        <SelectItem value="welfare_officer">
                                            CSWDO Officer
                                        </SelectItem>
                                        <SelectItem value="barangay_captain">
                                            Brgy. Cap
                                        </SelectItem>
                                        <SelectItem value="youth">
                                            Youth
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="edit-barangay">
                                    Barangay Jurisdiction
                                </Label>
                                <Select
                                    value={editForm.data.barangay_id}
                                    onValueChange={(val) =>
                                        editForm.setData('barangay_id', val)
                                    }
                                >
                                    <SelectTrigger id="edit-barangay">
                                        <SelectValue placeholder="Select Barangay" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {barangays.map((b) => (
                                            <SelectItem
                                                key={b.id}
                                                value={String(b.id)}
                                            >
                                                {b.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="edit-title">
                                    Position / Designation
                                </Label>
                                <Input
                                    id="edit-title"
                                    value={editForm.data.position_title}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'position_title',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="edit-phone">Phone Number</Label>
                                <Input
                                    id="edit-phone"
                                    value={editForm.data.phone_number}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'phone_number',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                        </div>

                        <DialogFooter className="pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditingUser(null)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={editForm.processing}
                                className="bg-emerald-600 text-white hover:bg-emerald-700"
                            >
                                {editForm.processing
                                    ? 'Saving...'
                                    : 'Update Account'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={pendingAction !== null}
                onOpenChange={(open) => {
                    if (!open && !isActionProcessing) {
                        setPendingAction(null);
                    }
                }}
                title={
                    pendingAction?.type === 'delete'
                        ? 'Delete user account?'
                        : pendingAction?.type === 'restore'
                          ? 'Restore user account?'
                          : pendingAction?.user.is_active
                            ? 'Deactivate user account?'
                            : 'Activate user account?'
                }
                description={
                    pendingAction?.type === 'delete'
                        ? `Are you sure you want to move "${pendingAction.user.name}" to deleted accounts? You can restore this account later.`
                        : pendingAction?.type === 'restore'
                          ? `Are you sure you want to restore "${pendingAction.user.name}" so they can sign in again?`
                          : pendingAction?.user.is_active
                            ? `Are you sure you want to deactivate "${pendingAction.user.name}"? They will not be able to sign in while deactivated.`
                            : `Are you sure you want to activate "${pendingAction?.user.name ?? ''}" so they can access the system?`
                }
                confirmLabel={
                    pendingAction?.type === 'delete'
                        ? 'Delete Account'
                        : pendingAction?.type === 'restore'
                          ? 'Restore Account'
                          : pendingAction?.user.is_active
                            ? 'Deactivate'
                            : 'Activate'
                }
                variant={
                    pendingAction?.type === 'delete' ||
                    (pendingAction?.type === 'toggle' && pendingAction.user.is_active)
                        ? 'destructive'
                        : 'default'
                }
                processing={isActionProcessing}
                onConfirm={confirmPendingAction}
            />
        </>
    );
}

function RoleBadge({ role }: { role: string }) {
    switch (role) {
        case 'super_admin':
            return (
                <Badge className="border-purple-500/20 bg-purple-600/15 text-purple-700 dark:text-purple-300">
                    <Shield className="mr-1 size-3" /> Super Admin
                </Badge>
            );
        case 'cswdo_admin':
            return (
                <Badge className="border-blue-500/20 bg-blue-600/15 text-blue-700 dark:text-blue-300">
                    <Shield className="mr-1 size-3" /> CSWDO Admin
                </Badge>
            );
        case 'welfare_officer':
            return (
                <Badge className="border-cyan-500/20 bg-cyan-600/15 text-cyan-700 dark:text-cyan-300">
                    <Users className="mr-1 size-3" /> Welfare Officer
                </Badge>
            );
        case 'barangay_captain':
            return (
                <Badge className="border-emerald-500/20 bg-emerald-600/15 text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="mr-1 size-3" /> Barangay Captain
                </Badge>
            );
        case 'barangay_staff':
            return (
                <Badge className="border-neutral-500/20 bg-neutral-600/15 text-neutral-700 dark:text-neutral-300">
                    Barangay Staff
                </Badge>
            );
        default:
            return <Badge variant="outline">{role}</Badge>;
    }
}

UsersIndex.layout = { breadcrumbs };
