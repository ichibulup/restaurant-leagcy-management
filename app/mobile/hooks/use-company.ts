import { useMemo } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useUser } from '@/hooks/use-user';
import {
  normalizeOrganizationShortly,
  normalizeRestaurantShortly,
} from '@/lib/utils/formatters';

export function useCompany() {
  const { raw: user } = useUser();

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
