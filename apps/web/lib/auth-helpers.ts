import { User } from '@supabase/supabase-js';

/**
 * Get user role from Supabase user metadata
 * Priority: user_metadata.userRole > user_metadata.role > default 'customer'
 */
export function getUserRole(user: User | null): string {
  if (!user) return 'guest';
  return user.user_metadata?.userRole || user.user_metadata?.role || 'customer';
}

/**
 * Get user database metadata from user_metadata
 */
export function getUserDbMetadata(user: User | null): {
  id?: string;
  loyaltyPoints?: number;
  totalOrders?: number;
  totalSpent?: string;
  status?: string;
  activityStatus?: string;
  isOnline?: boolean;
} {
  if (!user) return {};
  return user.user_metadata?.dbMetadata || {};
}

/**
 * Check if user has specific role
 */
export function hasRole(user: User | null, role: string | string[]): boolean {
  const userRole = getUserRole(user);
  if (Array.isArray(role)) {
    return role.includes(userRole);
  }
  return userRole === role;
}

/**
 * Check if user is admin or master
 */
export function isAdmin(user: User | null): boolean {
  return hasRole(user, ['admin', 'master']);
}

/**
 * Check if user is staff or higher
 */
export function isStaff(user: User | null): boolean {
  return hasRole(user, ['staff', 'manager', 'admin', 'master']);
}
