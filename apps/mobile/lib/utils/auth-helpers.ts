import { User } from '@supabase/supabase-js';
import { UserRole } from '@/constants/interfaces';

/**
 * Get user role from Supabase user metadata
 * Priority: user_metadata.userRole > user_metadata.role > default 'customer'
 */
export function getUserRole(user: User | null): string {
  if (!user) return 'guest';
  // Read from user_metadata (synced from backend)
  const role = user.user_metadata?.userRole || user.user_metadata?.role || 'customer';
  // Removed log to reduce spam - only log on role changes if needed
  return role;
}

/**
 * Get default path based on user role
 */
export function getDefaultPathForRole(role: UserRole | undefined): string {
  const rolePathMap: Record<UserRole, string> = {
    master: '/(deliver)/delivery',
    admin: '/(main)/dashboard',
    manager: '/(main)/home',
    staff: '/(main)/home',
    customer: '/(main)/home',
    delivery: '/(deliver)/delivery',
    supplier: '/(deliver)/supplier',
    warehouse: '/(deliver)/warehouse',
  };
  const path = role ? rolePathMap[role] : '/(tabs)/guest';
  // Removed log to reduce spam
  return path;
}

/**
 * Check if user has permission to access a specific role-based section
 */
export function canAccessSection(userRole: string, section: string): boolean {
  const sectionRoleMap: Record<string, string[]> = {
    '(main)': ['master', 'admin', 'manager', 'staff', 'customer'],
    '(customer)': ['master', 'admin', 'customer'],
    '(deliver)': ['master', 'admin', 'delivery'],
    '(protected)': ['master', 'admin', 'manager', 'staff', 'delivery', 'customer'],
    '(settings)': ['master', 'admin', 'manager', 'staff', 'customer', 'delivery'],
  };

  const allowedRoles = sectionRoleMap[section];
  if (!allowedRoles) return true; // If section not defined, allow access

  return allowedRoles.includes(userRole);
}

/**
 * Get redirect path for unauthorized access
 */
export function getUnauthorizedRedirectPath(userRole: string): string {
  return getDefaultPathForRole(userRole);
}
