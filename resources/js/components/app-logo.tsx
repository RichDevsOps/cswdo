import { usePage } from '@inertiajs/react';

export default function AppLogo() {
    const { name } = usePage().props;

    return (
        <div className="flex items-center gap-2.5 group-data-[collapsible=icon]:justify-center">
            {/* Collaborative Logos: Digos City Seal + CSWDO Logo */}
            <div className="flex items-center gap-1.5 rounded-lg bg-white/95 px-1.5 py-1 shadow-sm ring-1 ring-border/50 group-data-[collapsible=icon]:rounded-full group-data-[collapsible=icon]:p-0.5">
                <img
                    src="/images/digos-logo.png"
                    alt="Digos City Seal"
                    className="size-7 object-contain drop-shadow-sm group-data-[collapsible=icon]:hidden"
                    title="City Government of Digos"
                />
                <span className="h-4 w-px bg-slate-300 group-data-[collapsible=icon]:hidden" />
                <img
                    src="/images/cswdo-logo.png"
                    alt="CSWDO Logo"
                    className="size-7 object-contain drop-shadow-sm group-data-[collapsible=icon]:size-5"
                    title="City Social Welfare and Development Office"
                />
            </div>
            <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-bold tracking-tight text-foreground">
                    {name || 'CSWDO Digos City'}
                </span>
                <span className="truncate text-[10px] text-muted-foreground font-medium flex items-center gap-1">
                    <span className="text-[#BC2122] font-semibold">CSWDO</span> &bull; City of Digos
                </span>
            </div>
        </div>
    );
}
