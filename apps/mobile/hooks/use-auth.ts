import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import type { User } from '@supabase/supabase-js';
import {

} from '@/state/api';

import { createClient } from '@/lib/supabase/client';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  // const supabase = createClient();

  return {
    user,
    loading,

    // refetchUser: refetchMe,
  }
}
