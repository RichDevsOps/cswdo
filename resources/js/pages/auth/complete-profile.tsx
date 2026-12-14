import { Form, Head } from '@inertiajs/react';
import ProfileCompletionController from '@/actions/App/Http/Controllers/Auth/ProfileCompletionController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

type Props = {
    profile: {
        name: string;
        email: string;
        phone_number: string | null;
        birthdate: string | null;
        barangay_id: number | null;
    };
    needsYouthDetails: boolean;
    needsBarangay: boolean;
    barangays: Array<{ id: number; name: string }>;
};

export default function CompleteProfile({
    profile,
    needsYouthDetails,
    needsBarangay,
    barangays,
}: Props) {
    const activeBarangayId = barangays.some(
        (barangay) => barangay.id === profile.barangay_id,
    )
        ? String(profile.barangay_id)
        : '';

    return (
        <>
            <Head title="Complete your profile" />
            <div className="mb-5 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm leading-6 text-[#173E78]">
                Please complete the required personal information before
                continuing to the system.
            </div>

            <Form
                {...ProfileCompletionController.update.form()}
                className="grid gap-5"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-2">
                            <Label htmlFor="name">Full name</Label>
                            <Input
                                id="name"
                                name="name"
                                required
                                autoComplete="name"
                                defaultValue={profile.name}
                                className="h-11 rounded-lg border-slate-200 focus-visible:border-[#294D9C] focus-visible:ring-[#294D9C]/20"
                            />
                            <InputError message={errors.name} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="email">Email address</Label>
                            <Input
                                id="email"
                                type="email"
                                name="email"
                                required
                                autoComplete="email"
                                defaultValue={profile.email}
                                className="h-11 rounded-lg border-slate-200 focus-visible:border-[#294D9C] focus-visible:ring-[#294D9C]/20"
                            />
                            <InputError message={errors.email} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="phone_number">Contact number</Label>
                            <Input
                                id="phone_number"
                                type="tel"
                                name="phone_number"
                                required
                                autoComplete="tel"
                                defaultValue={profile.phone_number ?? ''}
                                placeholder="09xx xxx xxxx"
                                className="h-11 rounded-lg border-slate-200 focus-visible:border-[#294D9C] focus-visible:ring-[#294D9C]/20"
                            />
                            <InputError message={errors.phone_number} />
                        </div>

                        {needsYouthDetails && (
                            <div className="grid gap-2">
                                <Label htmlFor="birthdate">Date of birth</Label>
                                <Input
                                    id="birthdate"
                                    type="date"
                                    name="birthdate"
                                    required
                                    autoComplete="bday"
                                    defaultValue={
                                        profile.birthdate?.slice(0, 10) ?? ''
                                    }
                                    className="h-11 rounded-lg border-slate-200 focus-visible:border-[#294D9C] focus-visible:ring-[#294D9C]/20"
                                />
                                <InputError message={errors.birthdate} />
                            </div>
                        )}

                        {needsBarangay && (
                            <div className="grid gap-2">
                                <Label htmlFor="barangay_id">Barangay</Label>
                                <select
                                    id="barangay_id"
                                    name="barangay_id"
                                    required
                                    defaultValue={activeBarangayId}
                                    className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus-visible:border-[#294D9C] focus-visible:ring-2 focus-visible:ring-[#294D9C]/20"
                                >
                                    <option value="" disabled>
                                        Select your barangay
                                    </option>
                                    {barangays.map((barangay) => (
                                        <option
                                            key={barangay.id}
                                            value={barangay.id}
                                        >
                                            {barangay.name}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.barangay_id} />
                            </div>
                        )}

                        <Button
                            type="submit"
                            disabled={processing}
                            className="mt-1 h-12 w-full rounded-lg bg-[#294D9C] font-semibold text-white shadow-md shadow-blue-900/10 transition-colors hover:bg-[#1f3a78]"
                        >
                            {processing && <Spinner />}
                            Save information and continue
                        </Button>
                    </>
                )}
            </Form>
        </>
    );
}

CompleteProfile.layout = {
    title: 'Complete your personal information',
    description:
        'These details help keep your account accurate and connect your profile to the right local services.',
};
