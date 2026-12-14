import { Form, Head, usePage } from '@inertiajs/react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/delete-user';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { edit } from '@/routes/profile';
import type { Auth } from '@/types';

type BarangayOption = {
    id: number;
    name: string;
    code: string;
};

type PageProps = {
    auth: Auth;
    barangays?: BarangayOption[];
};

export default function Profile({ barangays = [] }: { barangays?: BarangayOption[] }) {
    const { auth } = usePage<PageProps>().props;
    const isYouth = auth.user.role === 'youth';
    const formattedBirthdate = auth.user.birthdate
        ? String(auth.user.birthdate).slice(0, 10)
        : '';

    return (
        <>
            <Head title="Profile settings" />

            <h1 className="sr-only">Profile settings</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="Profile"
                    description="Update your name, email address, position, and phone number"
                />

                <Form
                    {...ProfileController.update.form()}
                    options={{
                        preserveScroll: true,
                    }}
                    className="space-y-6"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="name">Name</Label>

                                <Input
                                    id="name"
                                    className="mt-1 block w-full"
                                    defaultValue={auth.user.name}
                                    name="name"
                                    required
                                    autoComplete="name"
                                    placeholder="Full name"
                                />

                                <InputError
                                    className="mt-2"
                                    message={errors.name}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">Email address</Label>

                                <Input
                                    id="email"
                                    type="email"
                                    className="mt-1 block w-full"
                                    defaultValue={auth.user.email}
                                    name="email"
                                    required
                                    autoComplete="username"
                                    placeholder="Email address"
                                />

                                <InputError
                                    className="mt-2"
                                    message={errors.email}
                                />
                            </div>

                            {!isYouth && (
                                <div className="grid gap-2">
                                    <Label htmlFor="position_title">
                                        Position / designation
                                    </Label>

                                    <Input
                                        id="position_title"
                                        className="mt-1 block w-full"
                                        defaultValue={
                                            auth.user.position_title ?? ''
                                        }
                                        name="position_title"
                                        autoComplete="organization-title"
                                        placeholder="Position or designation"
                                    />

                                    <InputError
                                        className="mt-2"
                                        message={errors.position_title}
                                    />
                                </div>
                            )}

                            {isYouth && (
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="grid gap-2">
                                        <Label htmlFor="birthdate">
                                            Birthdate
                                        </Label>
                                        <Input
                                            id="birthdate"
                                            type="date"
                                            name="birthdate"
                                            defaultValue={formattedBirthdate}
                                            className="mt-1 block w-full"
                                        />
                                        <InputError
                                            className="mt-2"
                                            message={errors.birthdate}
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="barangay_id">
                                            Barangay
                                        </Label>
                                        <select
                                            id="barangay_id"
                                            name="barangay_id"
                                            defaultValue={
                                                auth.user.barangay_id
                                                    ? String(auth.user.barangay_id)
                                                    : ''
                                            }
                                            className="mt-1 h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                                        >
                                            <option value="" disabled>
                                                Select barangay
                                            </option>
                                            {barangays.map((b) => (
                                                <option
                                                    key={b.id}
                                                    value={String(b.id)}
                                                >
                                                    {b.name}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError
                                            className="mt-2"
                                            message={errors.barangay_id}
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="grid gap-2">
                                <Label htmlFor="phone_number">
                                    Phone number
                                </Label>

                                <Input
                                    id="phone_number"
                                    type="tel"
                                    className="mt-1 block w-full"
                                    defaultValue={auth.user.phone_number ?? ''}
                                    name="phone_number"
                                    autoComplete="tel"
                                    placeholder="Phone number"
                                />

                                <InputError
                                    className="mt-2"
                                    message={errors.phone_number}
                                />
                            </div>

                            <div className="flex items-center gap-4">
                                <Button
                                    disabled={processing}
                                    data-test="update-profile-button"
                                >
                                    Save
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </div>

            <DeleteUser />
        </>
    );
}

Profile.layout = {
    breadcrumbs: [
        {
            title: 'Profile settings',
            href: edit(),
        },
    ],
};
