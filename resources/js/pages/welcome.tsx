import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    LogIn,
    MapPin,
} from 'lucide-react';
import { ArrowRight } from 'lucide-react';
import ThemeToggle from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import type { SharedData } from '@/types';

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;
    const user = auth?.user;

    return (
        <>
            <Head title="City Social Welfare and Development Office - Digos City" />

            <div className="relative min-h-screen text-slate-900 dark:text-slate-100 selection:bg-[#BC2122] selection:text-white bg-slate-950 transition-colors duration-500">
                {/* Landing Page Background: Clean Digos City Hall with Dark Fade */}
                <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden transition-all duration-700">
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
                    <header className="sticky top-0 z-50 border-b border-slate-200/80 dark:border-white/10 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md shadow-xs transition-colors duration-300">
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
                                    <div className="text-base font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                                        <span>CSWDO Digos City</span>
                                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#BC2122] text-white tracking-wide">
                                            CSWDO
                                        </span>
                                    </div>
                                    <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                                        City Social Welfare &amp; Development Office &bull; Digos City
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
                                        className="bg-[#294D9C] hover:bg-[#1E3875] text-white font-semibold text-sm shadow-sm transition"
                                    >
                                        <Link href="/dashboard">
                                            Dashboard <ArrowRight className="ml-1.5 size-4" />
                                        </Link>
                                    </Button>
                                ) : (
                                    <>
                                        <Button
                                            asChild
                                            variant="ghost"
                                            className="text-slate-700 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-200 dark:hover:text-white dark:hover:bg-white/10 font-semibold text-sm transition"
                                        >
                                            <Link href="/login">
                                                Sign In
                                            </Link>
                                        </Button>
                                        <Button
                                            asChild
                                            className="bg-[#294D9C] hover:bg-[#1E3875] text-white font-semibold text-sm shadow-sm transition"
                                        >
                                            <Link href="/register">
                                                Sign Up
                                            </Link>
                                        </Button>
                                    </>
                                )}
                            </div>
                        </div>
                    </header>

                    {/* Hero Section */}
                    <section className="relative overflow-hidden px-6 py-12 flex-1 flex flex-col justify-center">
                        <div className="relative mx-auto max-w-4xl text-center space-y-6">
                            {/* Hero Middle: Single CSWDO Logo */}
                            <div className="mx-auto flex justify-center">
                                <div className="flex size-28 sm:size-32 items-center justify-center rounded-3xl bg-white p-3.5 shadow-2xl ring-4 ring-[#FFDB31] shadow-black/30 transition-transform hover:scale-105">
                                    <img
                                        src="/images/cswdo-logo.png"
                                        src="/images/cswdo-logo.png?v=3"
                                        alt="Official CSWDO Digos City Logo"
                                        className="size-full object-contain"
                                    />
                                </div>
                            </div>

                            {/* Location Tag */}
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-slate-950/60 px-4 py-1.5 text-xs font-semibold text-[#FFDB31] shadow-md backdrop-blur-md">
                                <MapPin className="size-3.5 text-[#FFDB31]" /> City Government of Digos &bull; CSWDO Digos &bull; 26 Barangays
                            </div>

                            <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)]">
                                City Social Welfare &amp; Development Office System
                            </h1>

                            <p className="mx-auto max-w-2xl text-base text-slate-100 sm:text-lg font-normal leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]">
                                An automated socioeconomic profiling and decision-support platform powered by the{' '}
                                <span className="text-[#FFDB31] font-bold">XGBoost Tabular Classification Algorithm</span>{' '}
                                calibrated with official PSA and DSWD poverty thresholds.
                            </p>

                            <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
                                {user ? (
                                    <Button
                                        asChild
                                        size="lg"
                                        className="bg-[#294D9C] hover:bg-[#1E3875] text-white px-8 py-5 text-base font-semibold shadow-lg shadow-black/40 transition"
                                    >
                                        <Link href="/dashboard">
                                            Open Dashboard <ArrowRight className="ml-2 size-5" />
                                        </Link>
                                    </Button>
                                ) : (
                                    <>
                                        <Button
                                            asChild
                                            size="lg"
                                            className="bg-[#294D9C] hover:bg-[#1E3875] text-white px-8 py-5 text-base font-semibold shadow-lg shadow-black/40 transition"
                                        >
                                            <Link href="/login">
                                                Sign In <ArrowRight className="ml-2 size-5" />
                                            </Link>
                                        </Button>
                                        <Button
                                            asChild
                                            size="lg"
                                            variant="outline"
                                            className="border-white/30 bg-white/10 hover:bg-white/20 text-white px-8 py-5 text-base font-semibold shadow-md backdrop-blur-sm transition"
                                        >
                                            <Link href="/register">
                                                Sign Up
                                            </Link>
                                        </Button>
                                    </>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Footer with Collaborative Dual Logos */}
                    <footer className="border-t border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-slate-950/80 py-6 text-center text-xs text-slate-600 dark:text-slate-400 backdrop-blur-md flex flex-col items-center gap-2 mt-auto transition-colors duration-300">
                        <div className="flex items-center gap-2.5 bg-white/90 dark:bg-white/10 rounded-full px-3.5 py-1.5 ring-1 ring-slate-200 dark:ring-white/15 shadow-xs">
                            <img src="/images/digos-logo.png" alt="Digos Seal" className="size-5 object-contain" />
                            <span className="text-slate-400 font-bold">&times;</span>
                            <img src="/images/cswdo-logo.png?v=3" alt="CSWDO Logo" className="size-5 object-contain" />
                            <span className="font-semibold text-slate-800 dark:text-slate-200 ml-1">City Social Welfare &amp; Development Office &bull; Digos City</span>
                        </div>
                        <div>City Government of Digos &bull; Province of Davao del Sur</div>
                    </footer>
                </div>
            </div>
        </>
    );
}
