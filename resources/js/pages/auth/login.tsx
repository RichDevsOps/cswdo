import { Form, Head, Link } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({ status, canResetPassword }: Props) {
    return (
        <>
            <Head title="Sign in" />

            {status && (
                <div className="mb-5 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-center text-sm font-medium text-[#173E78]">
                    {status}
                </div>
            )}

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-4"
            >
                {({ processing, errors }) => (
                    <div className="grid gap-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="email" className="sr-only">
                                Email
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                name="email"
                                required
                                autoFocus
                                tabIndex={1}
                                autoComplete="email"
                                placeholder="Email"
                                className="h-11 rounded-md border-slate-200 bg-white px-4 text-sm text-slate-900 shadow-none placeholder:text-slate-400 focus-visible:border-[#294D9C] focus-visible:ring-[#294D9C]/20"
                            />
                            <InputError message={errors.email} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="password" className="sr-only">
                                Password
                            </Label>
                            <PasswordInput
                                id="password"
                                name="password"
                                required
                                tabIndex={2}
                                autoComplete="current-password"
                                placeholder="Password"
                                className="h-11 rounded-md border-slate-200 bg-white px-4 text-sm text-slate-900 shadow-none placeholder:text-slate-400 focus-visible:border-[#294D9C] focus-visible:ring-[#294D9C]/20"
                            />
                            <InputError message={errors.password} />
                        </div>

                        <div className="flex items-center justify-between pt-0.5">
                            <div className="flex items-center space-x-2.5">
                                <Checkbox
                                    id="remember"
                                    name="remember"
                                    tabIndex={3}
                                    className="rounded-[4px] border-slate-300 shadow-none data-[state=checked]:border-[#294D9C] data-[state=checked]:bg-[#294D9C]"
                                />
                                <Label
                                    htmlFor="remember"
                                    className="cursor-pointer text-sm font-normal text-slate-600"
                                >
                                    Remember me
                                </Label>
                            </div>

                            {canResetPassword && (
                                <TextLink
                                    href={request()}
                                    className="text-sm font-normal text-slate-600 no-underline hover:text-slate-900 hover:underline"
                                    tabIndex={5}
                                >
                                    Forgot Password?
                                </TextLink>
                            )}
                        </div>

                        <div className="mt-2 grid grid-cols-2 gap-3">
                            <Button
                                type="submit"
                                className="h-11 w-full rounded-md bg-[#294D9C] text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1f3a78]"
                                tabIndex={4}
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing && <Spinner />}
                                Login
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                className="h-11 w-full rounded-md border-slate-200 bg-white text-sm font-medium text-slate-600 shadow-xs hover:border-blue-200 hover:bg-blue-50 hover:text-[#294D9C]"
                            >
                                <Link href={register()} tabIndex={5} viewTransition>
                                    Register
                                </Link>
                            </Button>
                        </div>
                    </div>
                )}
            </Form>
        </>
    );
}

Login.layout = {
    title: 'Sign In',
};
