import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import type { User } from '@/types';

export function UserInfo({
    user,
    showEmail = false,
}: {
    user: User;
    showEmail?: boolean;
}) {
    const getInitials = useInitials();

    const roleLabel = matchRole(user?.role);
    const subLabel = user?.barangay ? `Brgy. ${user.barangay.name}` : roleLabel;

    return (
        <>
            <Avatar className="h-8 w-8 overflow-hidden rounded-full ring-1 ring-border">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="rounded-lg bg-[#294D9C] font-semibold text-white dark:bg-[#1E3875]">
                    {getInitials(user.name)}
                </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-medium">{user.name}</span>
                <span className="truncate text-xs font-normal text-muted-foreground">
                    {showEmail ? user.email : subLabel}
                </span>
            </div>
        </>
    );
}

function matchRole(role?: string): string {
    switch (role) {
        case 'super_admin':
            return 'Super Administrator';
        case 'cswdo_admin':
            return 'CSWDO Administrator';
        case 'welfare_officer':
            return 'Welfare Officer';
        case 'barangay_captain':
            return 'Barangay Captain';
        case 'barangay_staff':
            return 'Barangay Staff';
        default:
            return 'Staff';
    }
}
