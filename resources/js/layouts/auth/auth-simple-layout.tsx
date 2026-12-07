import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import ThemeToggle from '@/components/theme-toggle';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="relative flex min-h-svh flex-col justify-between selection:bg-[#BC2122] selection:text-white bg-slate-950 transition-colors duration-500 overflow-x-hidden">
            {/* Landing Page Background: Digos City Hall with blur and dark fade */}
            <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden transition-all duration-700">
                <img
                    src="/images/landing-page.jpg?v=2"
                    alt="City Government of Digos Hall"
                    className="h-full w-full object-cover object-center scale-105 filter blur-[3px]"
                />
                {/* Dark fade gradient overlay matching the landing page */}
                <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/65 to-slate-950/85 transition-colors duration-500 dark:from-slate-950/90 dark:via-slate-950/85 dark:to-slate-950/98" />
                {/* Subtle CSWDO brand ambient color glows */}
                <div className="absolute -top-32 -left-32 size-[500px] rounded-full bg-[#294D9C]/20 blur-[130px]" />
                <div className="absolute top-1/2 -right-32 size-[500px] rounded-full bg-[#BC2122]/15 blur-[130px]" />
                <div className="absolute bottom-10 left-1/4 size-[400px] rounded-full bg-[#FFDB31]/15 blur-[120px]" />
            </div>

            {/* Top Navigation Bar: Back link + Theme Toggle */}
            <header className="relative z-20 border-b border-white/10 bg-slate-950/40 backdrop-blur-md transition-colors duration-300">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
                    <Link
                        href={home()}
                        className="group inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
                    >
                        <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
                        <span>Return to Portal</span>
                    </Link>

                    <div className="flex items-center gap-3">
                        <ThemeToggle />
                    </div>
                </div>
            </header>

            {/* Centered Login / Auth Card */}
            <main className="relative z-10 flex flex-1 items-center justify-center p-4 sm:p-6 md:p-10 my-auto">
                <div className="w-full max-w-md rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/95 dark:bg-slate-900/95 p-8 shadow-2xl backdrop-blur-xl transition-all duration-300">
                    <div className="flex flex-col gap-6">
                        {/* Header: Collaboration Logos & Titles */}
                        <div className="flex flex-col items-center gap-3 text-center">
                            <Link
                                href={home()}
                                className="group inline-flex items-center gap-2.5 rounded-2xl bg-white dark:bg-slate-800/90 px-3.5 py-2 shadow-sm ring-1 ring-slate-200 dark:ring-white/15 transition-transform hover:scale-105"
                            >
                                <img
                                    src="/images/digos-logo.png"
                                    alt="City Government of Digos Seal"
                                    className="size-10 object-contain drop-shadow-xs"
                                    title="City Government of Digos"
                                />
                                <span className="h-6 w-px bg-slate-200 dark:bg-slate-700" />
                                <img
                                    src="/images/cswdo-logo.png?v=3"
                                    alt="CSWDO Logo"
                                    className="size-10 object-contain drop-shadow-xs"
                                    title="City Social Welfare and Development Office"
                                />
                            </Link>

                            <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-300">
                                <span>CSWDO Digos City</span>
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#BC2122] text-white tracking-wide">
                                    CSWDO
                                </span>
                            </div>

                            <div className="space-y-1">
                                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                                    {title}
                                </h1>
                                {description && (
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        {description}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Page Content / Form */}
                        {children}
                    </div>
                </div>
            </main>

            {/* Bottom Footer */}
            <footer className="relative z-20 py-4 text-center text-xs text-slate-400 dark:text-slate-500">
                City Social Welfare &amp; Development Office &bull; City Government of Digos
            </footer>
        </div>
    );
}
