import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, UserPlus } from 'lucide-react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import UserController from '@/actions/App/Http/Controllers/Admin/UserController';

type BarangayOption = {
    id: number;
    name: string;
    code: string;
};

export default function CreateUser({
    barangays,
}: {
    barangays: BarangayOption[];
}) {
    const form = useForm({
        name: '',
        email: '',
        password: '',
        role: 'barangay_captain',
        barangay_id: '',
        position_title: '',
        phone_number: '',
        is_active: true,
    });

    const requiresBarangay = [
        'barangay_captain',
        'barangay_staff',
        'youth',
    ].includes(form.data.role);

    function submit(event: React.FormEvent) {
        event.preventDefault();
        form.post(UserController.store.url());
    }

    return (
        <>
            <Head title="Add User Account - Super Admin" />
            <main className="flex w-full max-w-5xl flex-col gap-4 p-4 sm:p-6">
                <div>
                    <Link
                        href={UserController.index.url()}
                        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" />
                        Back to User Management
                    </Link>
                    <h1 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
                        Add User Account
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Create a verified account and assign its role permission
                        and Digos City barangay jurisdiction.
                    </p>
                </div>

                <Card className="dash-float-up shadow-xs">
                    <CardHeader className="pb-4">
                        <CardTitle className="flex items-center gap-2 text-base">
                            <UserPlus className="size-4 text-[#294D9C]" />
                            Account Information
                        </CardTitle>
                        <CardDescription>
                            All fields marked with * are required.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="grid gap-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="name">Full Name *</Label>
                                    <Input
                                        id="name"
                                        value={form.data.name}
                                        onChange={(e) =>
                                            form.setData('name', e.target.value)
                                        }
                                        placeholder="e.g. Maria Santos"
                                        required
                                    />
                                    <InputError message={form.errors.name} />
                                </div>

                                <div className="grid gap-1.5">
                                    <Label htmlFor="email">
                                        Email Address *
                                    </Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={form.data.email}
                                        onChange={(e) =>
                                            form.setData(
                                                'email',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="name@digos.gov.ph"
                                        required
                                    />
                                    <InputError message={form.errors.email} />
                                </div>
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="password">
                                    Initial Password *
                                </Label>
                                <PasswordInput
                                    id="password"
                                    value={form.data.password}
                                    onChange={(e) =>
                                        form.setData('password', e.target.value)
                                    }
                                    placeholder="At least 8 characters"
                                    required
                                />
                                <InputError message={form.errors.password} />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="role">
                                        Role Permission *
                                    </Label>
                                    <Select
                                        value={form.data.role}
                                        onValueChange={(val) =>
                                            form.setData('role', val)
                                        }
                                    >
                                        <SelectTrigger id="role" className="w-full">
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
                                    <InputError message={form.errors.role} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="barangay">
                                        Barangay Jurisdiction{' '}
                                        {requiresBarangay && '*'}
                                    </Label>
                                    <Select
                                        value={form.data.barangay_id}
                                        onValueChange={(val) =>
                                            form.setData('barangay_id', val)
                                        }
                                    >
                                        <SelectTrigger id="barangay" className="w-full">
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
                                    <InputError
                                        message={form.errors.barangay_id}
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="position_title">
                                        Position Title
                                    </Label>
                                    <Input
                                        id="position_title"
                                        value={form.data.position_title}
                                        onChange={(e) =>
                                            form.setData(
                                                'position_title',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="e.g. Punong Barangay"
                                    />
                                    <InputError
                                        message={form.errors.position_title}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="phone_number">
                                        Phone Number
                                    </Label>
                                    <Input
                                        id="phone_number"
                                        value={form.data.phone_number}
                                        onChange={(e) =>
                                            form.setData(
                                                'phone_number',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="0917-000-0000"
                                    />
                                    <InputError
                                        message={form.errors.phone_number}
                                    />
                                </div>
                            </div>

                            <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                                <Button asChild variant="outline">
                                    <Link href={UserController.index.url()}>
                                        Cancel
                                    </Link>
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={form.processing}
                                    className="bg-[#294D9C] text-white hover:bg-[#1f3a78]"
                                >
                                    {form.processing && <Spinner />}
                                    Create Account
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </main>
        </>
    );
}

