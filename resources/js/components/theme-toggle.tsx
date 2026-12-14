import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';

export default function ThemeToggle({ className }: { className?: string }) {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';

    return (
        <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => updateAppearance(isDark ? 'light' : 'dark')}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className={cn(
                'size-9 rounded-lg border-border/80 bg-card/90 text-foreground shadow-xs transition-colors hover:bg-accent',
                className,
            )}
        >
            {isDark ? (
                <Sun className="size-4 text-amber-400" />
            ) : (
                <Moon className="size-4 text-[#294D9C]" />
            )}
        </Button>
    );
}

export { ThemeToggle };
