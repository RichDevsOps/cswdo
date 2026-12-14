export type User = {
    id: number;
    name: string;
    email: string;
    role?: 'super_admin' | 'cswdo_admin' | 'welfare_officer' | 'barangay_captain' | 'barangay_staff' | 'youth' | string;
    barangay_id?: number | null;
    birthdate?: string | null;
    barangay?: {
        id: number;
        name: string;
        code: string;
        district_zone?: string;
    } | null;
    position_title?: string | null;
    phone_number?: string | null;
    is_active?: boolean;
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
};

export type Passkey = {
    id: number;
    name: string;
    authenticator: string | null;
    created_at_diff: string;
    last_used_at_diff: string | null;
};

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};
