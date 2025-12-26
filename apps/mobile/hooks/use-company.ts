import { useMemo } from 'react';
import { useAuthContext } from '@/hooks/use-auth-context';
import {
  normalizeOrganizationShortly,
  normalizeRestaurantShortly,
} from '@/lib/utils/formatters';

export function useCompany() {
  const { user } = useAuthContext();

  const result = useMemo(() => {
    if (!user) {
      return { organization: null, restaurant: null };
    }

    const appMeta = (user.app_metadata ?? {}) as Record<string, any>;

    return {
      organization: normalizeOrganizationShortly(appMeta.organization),
      restaurant: normalizeRestaurantShortly(appMeta.restaurant),
    };
  }, [user]);

  return result;
}
