import { Link, usePage } from '@inertiajs/react';
import {
    Activity,
    BarChart3,
    CheckCircle2,
    Cpu,
    FileSpreadsheet,
    FileText,
    FolderHeart,
    GraduationCap,
    HeartHandshake,
    Home,
    Layers,
    LayoutGrid,
    MapPin,
    Shield,
    Sliders,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import type { SharedData } from '@/types';

export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;
    const { isCurrentUrl } = useCurrentUrl();
    const user = auth?.user;
    const role = user?.role || 'barangay_staff';

    const isSuperAdmin = role === 'super_admin';
    const isCswdo = role === 'cswdo_admin' || role === 'welfare_officer' || isSuperAdmin;
    const isBarangay = role === 'barangay_captain' || role === 'barangay_staff' || isSuperAdmin;

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                {/* Main Dashboard */}
                <SidebarGroup className="px-2 py-0">
                    <SidebarGroupLabel>Overview</SidebarGroupLabel>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild isActive={isCurrentUrl('/dashboard')} tooltip={{ children: 'Dashboard' }}>
                                <Link href="/dashboard" prefetch>
                                    <LayoutGrid />
                                    <span>Dashboard</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroup>

                {/* Level 3: Barangay Captain / Staff Level */}
                {isBarangay && (
                    <SidebarGroup className="px-2 py-0">
                        <SidebarGroupLabel>
                            {user?.barangay ? `Brgy. ${user.barangay.name}` : 'Barangay Profiling'}
                        </SidebarGroupLabel>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={isCurrentUrl('/barangay/profiling')} tooltip={{ children: 'Household Profiling' }}>
                                    <Link href="/barangay/profiling" prefetch>
                                        <Home />
                                        <span>Household Profiling</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={isCurrentUrl('/barangay/tracking')} tooltip={{ children: 'Assistance Tracking' }}>
                                    <Link href="/barangay/tracking" prefetch>
                                        <CheckCircle2 />
                                        <span>Assistance Tracking</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroup>
                )}

                {/* Level 2: CSWDO Admin / Welfare Officer Level */}
                {isCswdo && (
                    <SidebarGroup className="px-2 py-0">
                        <SidebarGroupLabel>CSWDO Operations</SidebarGroupLabel>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={isCurrentUrl('/cswdo/households')} tooltip={{ children: 'Consolidated Profiles' }}>
                                    <Link href="/cswdo/households" prefetch>
                                        <FileSpreadsheet />
                                        <span>Consolidated Profiles</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={isCurrentUrl('/cswdo/recommendations')} tooltip={{ children: 'Youth Recommendations' }}>
                                    <Link href="/cswdo/recommendations" prefetch>
                                        <GraduationCap />
                                        <span>Youth Interventions</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={isCurrentUrl('/cswdo/programs')} tooltip={{ children: 'Welfare Programs' }}>
                                    <Link href="/cswdo/programs" prefetch>
                                        <HeartHandshake />
                                        <span>Program Enrollments</span>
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
                        </SidebarMenu>
                    </SidebarGroup>
                )}

                {/* Level 1: Super Admin Level */}
                {isSuperAdmin && (
                    <SidebarGroup className="px-2 py-0">
                        <SidebarGroupLabel>Super Admin & ML</SidebarGroupLabel>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={isCurrentUrl('/admin/users')} tooltip={{ children: 'User Accounts' }}>
                                    <Link href="/admin/users" prefetch>
                                        <Users />
                                        <span>User Management</span>
                                    </Link>
                                </SidebarMenuButton>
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
                                        <span>PSA Poverty Thresholds</span>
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
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={isCurrentUrl('/admin/ml')} tooltip={{ children: 'XGBoost ML Engine' }}>
                                    <Link href="/admin/ml" prefetch>
                                        <Cpu />
                                        <span>XGBoost ML Model</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroup>
                )}
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
