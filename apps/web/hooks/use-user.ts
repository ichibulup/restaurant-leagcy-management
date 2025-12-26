import { useMemo } from 'react';
import { useAuthContext } from '@/hooks/use-auth-context';
import { AuthProvider, User, UserActivityStatus, UserRole, UserStatus } from '@/constants/interfaces';

export function useUser() {
  const {
    session,
    user,
    profile,
    isLoading,
    isLoggedIn
  } = useAuthContext();

  const info: User | null = useMemo(() => {
    if (!user) return null;

    const meta = user.user_metadata || {};
    const appMeta = user.app_metadata || {};

    // Helper để xử lý Date an toàn
    const toDate = (val: any) => (val ? new Date(val) : null);

    return {
      id: meta.id,
      username: meta.username ?? null,
      email: user.email || '',
      emailNormalized: (user.email || meta.email || '').toLowerCase(),
      firstName: meta.first_name ?? null,
      lastName: meta.last_name ?? null,
      fullName: (meta.full_name ?? meta.name ?? '').trim() || null,
      phoneCode: meta.phone_code ?? null,
      phoneNumber: meta.phone_number ?? user.phone ?? null,
      avatarUrl: meta.avatar_url ?? meta.picture ?? null,

      emailVerifiedAt: toDate(user.email_confirmed_at || meta.email_verified_at),
      phoneVerifiedAt: toDate(user.phone_confirmed_at || meta.phone_verified_at),

      status: (meta.status as UserStatus) ?? 'active',
      role: ((meta.role ?? appMeta.role) as UserRole) ?? 'user',
      activityStatus: (meta.activity_status as UserActivityStatus) ?? 'offline',
      isOnline: !!meta.isOnline,
      lastActivityAt: toDate(meta.lastActivityAt),
      lastSeenAt: toDate(meta.lastSeenAt),

      dateOfBirth: toDate(meta.dateOfBirth),
      gender: meta.gender ?? null,

      loyaltyPoints: Number(meta.loyalty_points ?? 0),
      totalOrders: Number(meta.total_orders ?? 0),
      totalSpent: String(meta.total_spent ?? '0'),
      lastSignInAt: toDate(user.last_sign_in_at),

      supabaseUserId: user.id,
      providers: (appMeta.providers as AuthProvider[]) ?? [],
      lastProvider: (appMeta.provider as AuthProvider) ?? null,

      twoFactorEnabled: !!meta.twoFactorEnabled,
      totpEnabled: !!meta.totpEnabled,
      backupCodeEnabled: !!meta.backupCodeEnabled,
      banned: !!meta.banned,
      locked: !!meta.locked,
      lockoutExpiresInSeconds: meta.lockoutExpiresInSeconds ?? null,
      deleteSelfEnabled: !!meta.deleteSelfEnabled,
      createOrganizationEnabled: !!meta.createOrganizationEnabled,
      createOrganizationsLimit: meta.createOrganizationsLimit ?? null,
      legalAcceptedAt: toDate(meta.legalAcceptedAt),

      publicMetadata: meta.publicMetadata ?? {},
      privateMetadata: meta.privateMetadata ?? {},
      unsafeMetadata: meta.unsafeMetadata ?? {},
      emailAddresses: meta.emailAddresses ?? [],
      phoneNumbers: meta.phoneNumbers ?? [],
      web3Wallets: meta.web3Wallets ?? [],
      externalAccounts: meta.externalAccounts ?? [],
      enterpriseAccounts: meta.enterpriseAccounts ?? [],
      passkeys: [], // meta.passkeys ?? []

      hasImage: !!(meta.avatar_url || meta.picture),
      imageUrl: meta.avatar_url || meta.picture || null,
      passwordEnabled: true, // !!appMeta.passwordEnabled
      twoFactorSecret: meta.twoFactorSecret ?? null,
      backupCodes: [], // meta.backupCodes ?? []

      createdAt: new Date(user.created_at),
      updatedAt: new Date(user.updated_at || user.created_at),
    };
  }, [user]);

  return {
    user: info,
    // isAuthenticated: !!user,
    isLoggedIn,
    isLoading,
    // session: undefined,
    // profile: undefined,
    // isLoading: true,
    // isLoggedIn: false,
    session,
    raw: session,
  };
}
