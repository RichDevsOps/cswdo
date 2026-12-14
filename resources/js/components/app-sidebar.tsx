import { Link, usePage } from '@inertiajs/react';
import {
    BarChart3,
    CheckCircle2,
    ChevronDown,
    ClipboardList,
    Layers,
    LayoutGrid,
    MapPin,
    Sliders,
    UserCog,
    UserPlus,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import AppLogo from '@/components/app-logo';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import type { SharedData } from '@/types';

export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;
    const { isCurrentUrl } = useCurrentUrl();
    const user = auth?.user;
    const role = user?.role || 'barangay_staff';

    const isSuperAdmin = role === 'super_admin';
    const isCswdo = role === 'cswdo_admin' || role === 'welfare_officer';
    const isBarangay = role === 'barangay_captain' || role === 'barangay_staff';
    const isYouth = role === 'youth';

    const isUsersSection = isCurrentUrl('/admin/users');
    const [userMenuOpen, setUserMenuOpen] = useState(isUsersSection);

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader className="gap-1 px-5 pb-2 pt-4 group-data-[collapsible=icon]:px-2">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="h-12 rounded-xl border border-white/70 bg-white/65 px-3 shadow-xs hover:bg-white"
                        >
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="gap-1">
                <SidebarGroup className="px-5 py-2 group-data-[collapsible=icon]:px-2">
                    <SidebarMenu className="gap-2">
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild isActive={isCurrentUrl('/dashboard')} tooltip={{ children: 'Dashboard' }}>
                                <Link href="/dashboard" prefetch>
                                    <LayoutGrid />
                                    <span>Dashboard</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>

                        {isYouth && (
                            <>
                                <SidebarMenuItem>
                                    <SidebarMenuButton
                                        asChild
                                        isActive={isCurrentUrl('/youth/survey')}
                                        tooltip={{ children: 'Poverty profile survey' }}
                                    >
                                        <Link href="/youth/survey" prefetch>
                                            <ClipboardList />
                                            <span>Complete my profile</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                                <SidebarMenuItem>
                                    <SidebarMenuButton
                                        asChild
                                        isActive={isCurrentUrl('/settings/profile')}
                                        tooltip={{ children: 'Edit my profile info' }}
                                    >
                                        <Link href="/settings/profile" prefetch>
                                            <UserCog />
                                            <span>My Profile</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            </>
                        )}

                        {isBarangay && (
                            <>
                                <SidebarMenuItem>
                                    <SidebarMenuButton asChild isActive={isCurrentUrl('/barangay/residents')} tooltip={{ children: 'Residents' }}>
                                        <Link href="/barangay/residents" prefetch>
                                            <Users />
                                            <span>Residents</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                                <SidebarMenuItem>
                                    <SidebarMenuButton asChild isActive={isCurrentUrl('/barangay/youth')} tooltip={{ children: 'Youth submissions' }}>
                                        <Link href="/barangay/youth" prefetch>
                                            <CheckCircle2 />
                                            <span>Youth submissions</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            </>
                        )}

                        {isCswdo && (
                            <>
                                <SidebarMenuItem>
                                    <SidebarMenuButton asChild isActive={isCurrentUrl('/cswdo/youth')} tooltip={{ children: 'Youth profiles' }}>
                                        <Link href="/cswdo/youth" prefetch>
                                            <ClipboardList />
                                            <span>Youth profile review</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                                <SidebarMenuItem>
                                    <SidebarMenuButton asChild isActive={isCurrentUrl('/cswdo/reports')} tooltip={{ children: 'Reports & Analytics' }}>
                                        <Link href="/cswdo/reports" prefetch>
                                            <BarChart3 />
                                            <span>Analytics & Reports</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            </>
                        )}

                        {isSuperAdmin && (
                            <>
                                <SidebarMenuItem>
                                    <SidebarMenuButton
                                        type="button"
                                        isActive={isUsersSection}
                                        tooltip={{ children: 'User Management' }}
                                        aria-expanded={userMenuOpen}
                                        onClick={() =>
                                            setUserMenuOpen((prev) => !prev)
                                        }
                                    >
                                        <Users />
                                        <span>User Management</span>
                                        <ChevronDown
                                            className={`ml-auto size-4 transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                                userMenuOpen
                                                    ? 'rotate-180'
                                                    : 'rotate-0'
                                            }`}
                                        />
                                    </SidebarMenuButton>
                                    <div
                                        className={`grid transition-[grid-template-rows,opacity] duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[collapsible=icon]:hidden ${
                                            userMenuOpen
                                                ? 'mt-1.5 grid-rows-[1fr] opacity-100'
                                                : 'pointer-events-none mt-0 grid-rows-[0fr] opacity-0'
                                        }`}
                                    >
                                        <div className="overflow-hidden">
                                            <SidebarMenuSub className="mx-0 w-full translate-x-0 gap-1 rounded-xl border-0 bg-white/75 p-1.5 shadow-xs dark:bg-slate-900/60">
                                                <SidebarMenuSubItem>
                                                    <SidebarMenuSubButton
                                                        asChild
                                                        className="h-9 rounded-lg px-2.5"
                                                        isActive={
                                                            isCurrentUrl('/admin/users') &&
                                                            !isCurrentUrl('/admin/users/create')
                                                        }
                                                    >
                                                        <Link href="/admin/users" prefetch>
                                                            <Users />
                                                            <span>All Users</span>
                                                        </Link>
                                                    </SidebarMenuSubButton>
                                                </SidebarMenuSubItem>
                                                <SidebarMenuSubItem>
                                                    <SidebarMenuSubButton
                                                        asChild
                                                        className="h-9 rounded-lg px-2.5"
                                                        isActive={isCurrentUrl('/admin/users/create')}
                                                    >
                                                        <Link href="/admin/users/create" prefetch>
                                                            <UserPlus />
                                                            <span>Add User</span>
                                                        </Link>
                                                    </SidebarMenuSubButton>
                                                </SidebarMenuSubItem>
                                            </SidebarMenuSub>
                                        </div>
                                    </div>
                                </SidebarMenuItem>
                                <SidebarMenuItem>
                                    <SidebarMenuButton asChild isActive={isCurrentUrl('/admin/barangays')} tooltip={{ children: 'Barangay Master List' }}>
                                        <Link href="/admin/barangays" prefetch>
                                            <MapPin />
                                            <span>Barangay Master List</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                                <SidebarMenuItem>
                                    <SidebarMenuButton asChild isActive={isCurrentUrl('/admin/thresholds')} tooltip={{ children: 'Poverty Thresholds' }}>
                                        <Link href="/admin/thresholds" prefetch>
                                            <Sliders />
                                            <span>Decision Parameters</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                                <SidebarMenuItem>
                                    <SidebarMenuButton asChild isActive={isCurrentUrl('/admin/programs')} tooltip={{ children: 'Welfare Categories' }}>
                                        <Link href="/admin/programs" prefetch>
                                            <Layers />
                                            <span>Program Categories</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            </>
                        )}
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t border-sidebar-border/70 p-2">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
