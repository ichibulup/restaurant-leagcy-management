import axios from 'axios';
import { Logging } from '@/lib/logging';
import { Session } from '@supabase/supabase-js';

export async function callback(session: Session) {
  // const apiUrl = process.env.EXPO_PUBLIC_API_SELF_URL;
  const apiUrl = process.env.EXPO_PUBLIC_API_CALLBACK_URL;

  try {
    await axios.post(
      `${apiUrl}/api/auth/callback`,
      {},
      {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
        withCredentials: true,
      }
    );
    console.log(Logging('User synced to backend', 'success', 'green'));
  } catch (error) {
    console.error(Logging(`Failed to sync user: ${error}`, 'error', 'red'));
  }
}
