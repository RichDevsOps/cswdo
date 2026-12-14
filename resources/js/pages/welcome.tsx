import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, MapPin } from 'lucide-react';
import ThemeToggle from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import type { SharedData } from '@/types';

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;
    const user = auth?.user;

    return (
        <>
            <Head title="City Social Welfare and Development Office - Digos City" />

            <div className="relative min-h-screen bg-slate-950 text-slate-900 transition-colors duration-500 selection:bg-[#BC2122] selection:text-white dark:text-slate-100">
                {/* Landing Page Background: Clean Digos City Hall with Dark Fade */}
                <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-all duration-700">
                    <img
                        src="/images/landing-page.jpg?v=2"
                        alt="City Government of Digos Hall"
                        className="h-full w-full object-cover object-center"
                    />
                    {/* Dark fade gradient overlay: gives depth, rich contrast, and grounds the City Hall photo */}
                    <div className="absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-950/50 to-slate-950/85 transition-colors duration-500 dark:from-slate-950/90 dark:via-slate-950/80 dark:to-slate-950/98" />
                    {/* Subtle CSWDO brand ambient color glows */}
                    <div className="absolute -top-32 -left-32 size-[500px] rounded-full bg-[#294D9C]/20 blur-[130px]" />
                    <div className="absolute top-1/2 -right-32 size-[500px] rounded-full bg-[#BC2122]/15 blur-[130px]" />
                    <div className="absolute bottom-10 left-1/4 size-[400px] rounded-full bg-[#FFDB31]/15 blur-[120px]" />
                </div>

                {/* Main Foreground Container */}
                <div className="relative z-10 flex min-h-screen flex-col justify-between">
                    {/* Top Nav: Collaborative Logos + Smooth Motion Dark Mode Toggle + Sign In / Sign Up */}
                    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/85 shadow-xs backdrop-blur-md transition-colors duration-300 dark:border-white/10 dark:bg-slate-950/85">
                        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
                            <div className="flex items-center gap-3.5">
                                {/* Joint Collaboration Badge: Digos Seal & CSWDO Logo */}
                                <div className="flex items-center gap-2.5 rounded-xl bg-white px-3 py-1.5 shadow-sm ring-1 ring-slate-200 dark:ring-white/20">
                                    <img
                                        src="/images/digos-logo.png"
                                        alt="City Government of Digos Seal"
                                        className="size-9 object-contain"
                                        title="City Government of Digos"
                                    />
                                    <span className="h-6 w-px bg-slate-200 dark:bg-slate-300" />
                                    <img
                                        src="/images/cswdo-logo.png?v=3"
                                        alt="CSWDO Logo"
                                        className="size-9 object-contain"
                                        title="City Social Welfare and Development Office"
                                    />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 text-base font-bold tracking-tight text-slate-900 dark:text-white">
                                        <span>CSWDO Digos City</span>
                                        <span className="inline-flex items-center rounded bg-[#BC2122] px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white">
                                            CSWDO
                                        </span>
                                    </div>
                                    <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                                        City Social Welfare &amp; Development
                                        Office &bull; Digos City
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                {/* Smooth Motion Dark Mode / Light Mode Toggle */}
                                <ThemeToggle />

                                <span className="h-5 w-px bg-slate-300 dark:bg-white/20" />

                                {user ? (
                                    <Button
                                        asChild
                                        className="bg-[#294D9C] text-sm font-semibold text-white shadow-sm transition hover:bg-[#1E3875]"
                                    >
                                        <Link href="/dashboard">
                                            Dashboard{' '}
                                            <ArrowRight className="ml-1.5 size-4" />
                                        </Link>
                                    </Button>
                                ) : (
                                    <>
                                        <Button
                                            asChild
                                            variant="ghost"
                                            className="text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
                                        >
                                            <Link href="/login" viewTransition>
                                                Login
                                            </Link>
                                        </Button>
                                        <Button
                                            asChild
                                            className="bg-[#294D9C] text-sm font-semibold text-white shadow-sm transition hover:bg-[#1E3875]"
                                        >
                                            <Link href="/register" viewTransition>
                                                Register
                                            </Link>
                                        </Button>
                                    </>
                                )}
                            </div>
                        </div>
                    </header>

                    {/* Hero Section */}
                    <section className="relative flex flex-1 flex-col justify-center overflow-hidden px-6 py-12">
                        <div className="relative mx-auto max-w-4xl space-y-6 text-center">
                            {/* Hero Middle: Single CSWDO Logo */}
                            <div className="mx-auto flex justify-center">
                                <div className="flex size-28 items-center justify-center rounded-3xl bg-white p-3.5 shadow-2xl ring-4 shadow-black/30 ring-[#FFDB31] transition-transform hover:scale-105 sm:size-32">
                                    <img
                                        src="/images/cswdo-logo.png?v=3"
                                        alt="Official CSWDO Digos City Logo"
                                        className="size-full object-contain"
                                    />
                                </div>
                            </div>

                            {/* Location Tag */}
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-slate-950/60 px-4 py-1.5 text-xs font-semibold text-[#FFDB31] shadow-md backdrop-blur-md">
                                <MapPin className="size-3.5 text-[#FFDB31]" />{' '}
                                City Government of Digos &bull; CSWDO Digos
                                &bull; 26 Barangays
                            </div>

                            <h1 className="text-4xl font-extrabold tracking-tight text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)] sm:text-6xl">
                                City Social Welfare &amp; Development Office
                                System
                            </h1>

                            <p className="mx-auto max-w-2xl text-base leading-relaxed font-normal text-slate-100 drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)] sm:text-lg">
                                A youth-led socioeconomic profiling and
                                decision-support platform using deterministic{' '}
                                <span className="font-bold text-[#FFDB31]">
                                    Alkire–Foster scoring and rules
                                </span>{' '}
                                and CSWDO-reviewed intervention referrals.
                            </p>

                            <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
                                {user ? (
                                    <Button
                                        asChild
                                        size="lg"
                                        className="bg-[#294D9C] px-8 py-5 text-base font-semibold text-white shadow-lg shadow-black/40 transition hover:bg-[#1E3875]"
                                    >
                                        <Link href="/dashboard">
                                            Open Dashboard{' '}
                                            <ArrowRight className="ml-2 size-5" />
                                        </Link>
                                    </Button>
                                ) : (
                                    <>
                                        <Button
                                            asChild
                                            size="lg"
                                            className="bg-[#294D9C] px-8 py-5 text-base font-semibold text-white shadow-lg shadow-black/40 transition hover:bg-[#1E3875]"
                                        >
                                            <Link href="/login" viewTransition>
                                                Login{' '}
                                                <ArrowRight className="ml-2 size-5" />
                                            </Link>
                                        </Button>
                                        <Button
                                            asChild
                                            size="lg"
                                            variant="outline"
                                            className="border-white/30 bg-white/10 px-8 py-5 text-base font-semibold text-white shadow-md backdrop-blur-sm transition hover:bg-white/20"
                                        >
                                            <Link href="/register" viewTransition>
                                                Register
                                            </Link>
                                        </Button>
                                    </>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Footer with Collaborative Dual Logos */}
                    <footer className="mt-auto flex flex-col items-center gap-2 border-t border-slate-200/80 bg-white/80 py-6 text-center text-xs text-slate-600 backdrop-blur-md transition-colors duration-300 dark:border-white/10 dark:bg-slate-950/80 dark:text-slate-400">
                        <div className="flex items-center gap-2.5 rounded-full bg-white/90 px-3.5 py-1.5 shadow-xs ring-1 ring-slate-200 dark:bg-white/10 dark:ring-white/15">
                            <img
                                src="/images/digos-logo.png"
                                alt="Digos Seal"
                                className="size-5 object-contain"
                            />
                            <span className="font-bold text-slate-400">
                                &times;
                            </span>
                            <img
                                src="/images/cswdo-logo.png?v=3"
                                alt="CSWDO Logo"
                                className="size-5 object-contain"
                            />
                            <span className="ml-1 font-semibold text-slate-800 dark:text-slate-200">
                                City Social Welfare &amp; Development Office
                                &bull; Digos City
                            </span>
                        </div>
                        <div>
                            City Government of Digos &bull; Province of Davao
                            del Sur
                        </div>
                    </footer>
                </div>
            </div>
        </>
    );
}
