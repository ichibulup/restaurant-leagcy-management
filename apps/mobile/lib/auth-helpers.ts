import { User } from '@supabase/supabase-js';

/**
 * Get user role from Supabase user metadata
 * Priority: app_metadata.userRole > user_metadata.role > default 'customer'
 */
export function getUserRole(user: User | null): string {
  if (!user) return 'guest';
  return user.app_metadata?.userRole || user.user_metadata?.role || 'customer';
}

/**
 * Get default path based on user role
 */
export function getDefaultPathForRole(role: string): string {
  const rolePathMap: Record<string, string> = {
    master: '/(main)',
    admin: '/(main)',
    manager: '/(main)',
    staff: '/(main)',
    customer: '/(main)',
    deliver: '/(deliver)/delivery',
  };
  return rolePathMap[role] || '/(main)';
}

/**
 * Check if user has permission to access a specific role-based section
 */
export function canAccessSection(userRole: string, section: string): boolean {
  const sectionRoleMap: Record<string, string[]> = {
    '(main)': ['master', 'admin', 'manager', 'staff', 'customer'],
    '(customer)': ['master', 'admin', 'customer'],
    '(deliver)': ['master', 'admin', 'deliver'],
    '(protected)': ['master', 'admin', 'manager', 'staff', 'customer'],
    '(settings)': ['master', 'admin', 'manager', 'staff', 'customer', 'deliver'],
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
