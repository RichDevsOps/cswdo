import { Head, Link, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { login } from '@/routes';
import { store } from '@/routes/register';

type Props = {
    passwordRules: string;
    barangays: Array<{ id: number; name: string }>;
};

type RegistrationData = {
    name: string;
    email: string;
    birthdate: string;
    barangay_id: string;
    phone_number: string;
    password: string;
    password_confirmation: string;
};

export default function Register({ passwordRules, barangays }: Props) {
    const [step, setStep] = useState<1 | 2>(1);
    const { data, setData, post, processing, errors } =
        useForm<RegistrationData>({
            name: '',
            email: '',
            birthdate: '',
            barangay_id: '',
            phone_number: '',
            password: '',
            password_confirmation: '',
        });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (step === 1) {
            setStep(2);
            return;
        }

        post(store.url(), {
            onError: (validationErrors) => {
                if (
                    validationErrors.email ||
                    validationErrors.password ||
                    validationErrors.password_confirmation
                ) {
                    setStep(1);
                }
            },
        });
    }

    return (
        <>
            <Head title="Sign up" />

            <div className="mb-3 flex items-center gap-3" aria-label="Sign-up progress">
                {[1, 2].map((stepNumber) => (
                    <div
                        key={stepNumber}
                        className="flex flex-1 items-center gap-2"
                        aria-current={step === stepNumber ? 'step' : undefined}
                    >
                        <span
                            className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                step >= stepNumber
                                    ? 'bg-[#294D9C] text-white'
                                    : 'bg-slate-100 text-slate-500'
                            }`}
                        >
                            {stepNumber}
                        </span>
                        <span
                            className={`truncate text-xs font-semibold ${
                                step === stepNumber
                                    ? 'text-[#294D9C]'
                                    : 'text-slate-500'
                            }`}
                        >
                            {stepNumber === 1 ? 'Credentials' : 'Personal information'}
                        </span>
                        {stepNumber === 1 && (
                            <span className="h-px flex-1 bg-slate-200" />
                        )}
                    </div>
                ))}
            </div>

            <form onSubmit={submit} className="grid gap-3">
                {step === 1 ? (
                    <section
                        aria-labelledby="credentials-heading"
                        className="grid gap-3"
                    >
                        <div>
                            <h2
                                id="credentials-heading"
                                className="text-sm font-bold text-slate-800"
                            >
                                Account credentials
                            </h2>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="email">Email address</Label>
                            <Input
                                id="email"
                                type="email"
                                required
                                autoFocus
                                autoComplete="email"
                                value={data.email}
                                onChange={(event) =>
                                    setData('email', event.target.value)
                                }
                                placeholder="you@example.com"
                                className="h-11 rounded-md border-slate-200 bg-white px-3 shadow-xs focus-visible:border-[#294D9C] focus-visible:ring-[#294D9C]/20"
                            />
                            <InputError message={errors.email} />
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="password">Password</Label>
                                <PasswordInput
                                    id="password"
                                    required
                                    autoComplete="new-password"
                                    value={data.password}
                                    onChange={(event) =>
                                        setData('password', event.target.value)
                                    }
                                    placeholder="Create a password"
                                    passwordrules={passwordRules}
                                    className="h-11 rounded-md border-slate-200 bg-white px-3 shadow-xs focus-visible:border-[#294D9C] focus-visible:ring-[#294D9C]/20"
                                />
                                <InputError message={errors.password} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="password_confirmation">
                                    Confirm password
                                </Label>
                                <PasswordInput
                                    id="password_confirmation"
                                    required
                                    autoComplete="new-password"
                                    value={data.password_confirmation}
                                    onChange={(event) =>
                                        setData(
                                            'password_confirmation',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Repeat password"
                                    passwordrules={passwordRules}
                                    className="h-11 rounded-md border-slate-200 bg-white px-3 shadow-xs focus-visible:border-[#294D9C] focus-visible:ring-[#294D9C]/20"
                                />
                                <InputError
                                    message={errors.password_confirmation}
                                />
                            </div>
                        </div>
                    </section>
                ) : (
                    <section
                        aria-labelledby="personal-information-heading"
                        className="grid gap-3"
                    >
                        <div>
                            <h2
                                id="personal-information-heading"
                                className="text-sm font-bold text-slate-800"
                            >
                                Personal information
                            </h2>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="grid gap-2 sm:col-span-2">
                                <Label htmlFor="name">Full name</Label>
                                <Input
                                    id="name"
                                    type="text"
                                    required
                                    autoFocus
                                    autoComplete="name"
                                    value={data.name}
                                    onChange={(event) =>
                                        setData('name', event.target.value)
                                    }
                                    placeholder="Enter your full name"
                                    className="h-11 rounded-md border-slate-200 bg-white px-3 shadow-xs focus-visible:border-[#294D9C] focus-visible:ring-[#294D9C]/20"
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="birthdate">Date of birth</Label>
                                <Input
                                    id="birthdate"
                                    type="date"
                                    required
                                    autoComplete="bday"
                                    value={data.birthdate}
                                    onChange={(event) =>
                                        setData('birthdate', event.target.value)
                                    }
                                    className="h-11 rounded-md border-slate-200 bg-white px-3 shadow-xs focus-visible:border-[#294D9C] focus-visible:ring-[#294D9C]/20"
                                />
                                <InputError message={errors.birthdate} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="barangay_id">Barangay</Label>
                                <select
                                    id="barangay_id"
                                    required
                                    autoComplete="address-level3"
                                    value={data.barangay_id}
                                    onChange={(event) =>
                                        setData('barangay_id', event.target.value)
                                    }
                                    className="h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-xs outline-none transition focus-visible:border-[#294D9C] focus-visible:ring-2 focus-visible:ring-[#294D9C]/20"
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

                            <div className="grid gap-2 sm:col-span-2">
                                <Label htmlFor="phone_number">
                                    Contact number
                                </Label>
                                <Input
                                    id="phone_number"
                                    type="tel"
                                    required
                                    autoComplete="tel"
                                    value={data.phone_number}
                                    onChange={(event) =>
                                        setData(
                                            'phone_number',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="09xx xxx xxxx"
                                    className="h-11 rounded-md border-slate-200 bg-white px-3 shadow-xs focus-visible:border-[#294D9C] focus-visible:ring-[#294D9C]/20"
                                />
                                <InputError message={errors.phone_number} />
                            </div>
                        </div>
                    </section>
                )}

                <div className="flex items-center justify-between gap-3 pt-1">
                    {step === 2 ? (
                        <Button
                            type="button"
                            variant="outline"
                            disabled={processing}
                            onClick={() => setStep(1)}
                            className="h-10 rounded-lg border-slate-200 bg-white px-5 font-semibold text-slate-700 shadow-none hover:bg-blue-50 hover:text-[#294D9C]"
                        >
                            Back
                        </Button>
                    ) : (
                        <span />
                    )}
                    <Button
                        type="submit"
                        disabled={processing}
                        className="h-10 min-w-36 rounded-lg bg-[#294D9C] px-5 font-semibold text-white shadow-md shadow-blue-900/10 transition-colors hover:bg-[#1f3a78]"
                        data-test="register-user-button"
                    >
                        {processing && <Spinner />}
                        {step === 1 ? 'Next' : 'Create account'}
                    </Button>
                </div>
            </form>

            <div className="mt-3 border-t border-slate-100 pt-3 text-center text-sm text-slate-600">
                Already have an account?{' '}
                <Link
                    href={login()}
                    className="font-semibold text-[#294D9C] hover:underline"
                    viewTransition
                >
                    Login
                </Link>
            </div>
        </>
    );
}

Register.layout = {
    title: 'Sign Up',
};
