import { Moon, Sun } from 'lucide-react';
import type { ButtonHTMLAttributes } from 'react';
import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';

export default function ThemeToggle({
    className = '',
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';

    const toggleTheme = () => {
        updateAppearance(isDark ? 'light' : 'dark');
    };

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            className={cn(
                'relative inline-flex h-8 w-15 items-center rounded-full p-1 transition-all duration-300 ease-in-out',
                'border border-slate-300/80 dark:border-white/20',
                'bg-slate-200/90 dark:bg-slate-800/90 hover:opacity-95 active:scale-95 shadow-inner cursor-pointer select-none',
                className,
            )}
            {...props}
        >
            {/* Ambient track icons */}
            <Sun className="size-3 text-amber-500/70 ml-1 shrink-0 transition-opacity duration-300" />
            <Moon className="size-3 text-blue-400/70 ml-auto mr-1 shrink-0 transition-opacity duration-300" />

            {/* Sliding Thumb with Smooth Motion */}
            <span
                className={cn(
                    'absolute left-1 flex size-6 items-center justify-center rounded-full bg-white dark:bg-slate-950 shadow-md ring-1 ring-black/5 dark:ring-white/10 transition-transform duration-300 ease-out',
                    isDark ? 'translate-x-7' : 'translate-x-0',
                )}
            >
                {isDark ? (
                    <Moon className="size-3.5 text-blue-400 transition-all duration-300 rotate-0 scale-100" />
                ) : (
                    <Sun className="size-3.5 text-amber-500 transition-all duration-300 rotate-0 scale-100" />
                )}
            </span>
        </button>
    );
}

