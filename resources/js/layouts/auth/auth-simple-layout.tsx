import { Link } from '@inertiajs/react';
import { ThemeToggle } from '@/components/theme-toggle';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="min-h-svh bg-white text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
            <div className="grid min-h-svh items-start md:items-stretch md:grid-cols-[40%_60%]">
                <aside className="relative isolate flex min-h-72 flex-col overflow-hidden bg-white px-6 pt-5 pb-10 text-white sm:px-10 md:min-h-svh md:overflow-visible md:bg-transparent md:px-8 md:py-8 xl:px-12 dark:bg-slate-950">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-0 bg-[#E5ECF7] [clip-path:ellipse(135%_100%_at_50%_0%)] md:inset-y-0 md:left-0 md:w-[calc(100%+3.5rem)] md:[clip-path:ellipse(100%_120%_at_0%_50%)] dark:bg-slate-800"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 bottom-2.5 z-0 overflow-hidden [clip-path:ellipse(135%_98%_at_50%_0%)] md:inset-y-0 md:left-0 md:bottom-0 md:w-[calc(100%+2.5rem)] md:[clip-path:ellipse(100%_120%_at_0%_50%)]"
                    >
                        <img
                            src="/images/landing-page.jpg?v=2"
                            alt=""
                            className="h-full w-full object-cover object-center"
                        />
                        <div className="absolute inset-0 bg-[#173E78]/60" />
                    </div>

                    <Link
                        href={home()}
                        aria-label="Return to Digos City CSWDO home"
                        className="relative z-10 inline-flex w-fit items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                    >
                        <span className="flex items-center gap-1.5 rounded-lg bg-white px-2 py-1.5 shadow-lg">
                            <img
                                src="/images/digos-logo.png"
                                alt=""
                                className="size-8 object-contain"
                            />
                            <img
                                src="/images/cswdo-logo.png?v=3"
                                alt=""
                                className="size-8 object-contain"
                            />
                        </span>
                    </Link>
                    <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-6 text-center">
                        <span className="mb-3 h-1 w-12 rounded-full bg-[#FFDB31] shadow-sm" />
                        <h2 className="max-w-xs text-2xl font-extrabold tracking-tight text-white drop-shadow-[0_4px_16px_rgba(11,25,44,0.5)] sm:text-3xl md:text-4xl">
                            CSWDO Youth Intervention
                        </h2>
                        <p className="mt-2.5 max-w-64 text-xs font-medium tracking-wide text-blue-100/95 uppercase drop-shadow-sm">
                            Digos City · Youth Profiling &amp; Support
                        </p>
                    </div>
                </aside>

                <main className="relative flex flex-col px-5 py-6 sm:px-10 md:min-h-svh md:px-8 md:py-6 xl:px-14">
                    <div className="flex justify-end">
                        <ThemeToggle />
                    </div>
                    <section className="auth-content mx-auto flex w-full max-w-sm flex-1 flex-col justify-center">
                        <div className="mb-6 space-y-1.5">
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                {title}
                            </h1>
                            {description && (
                                <p className="text-sm leading-5 text-slate-500 dark:text-slate-400">
                                    {description}
                                </p>
                            )}
                        </div>
                        {children}
                    </section>
                </main>
            </div>
        </div>
    );
}
