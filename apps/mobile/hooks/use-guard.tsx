import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useAuthContext } from '@/hooks/use-auth-context';
import { useUser } from '@/hooks/use-user';
import {
  getUserRole,
  canAccessSection,
  getUnauthorizedRedirectPath,
} from '@/lib/utils/auth-helpers';

/**
 * Hook bảo vệ Route dựa trên Role
 * @param section Tên phân đoạn route cần bảo vệ (e.g., "(customer)", "(delivery)")
 */
export function useGuard(section: string) {
  const { isLoading } = useAuthContext();
  const { user } = useUser();
  const router = useRouter();

  useEffect(() => {
    // Nếu đang load hoặc chưa có user, không làm gì (để Root Layout xử lý login)
    if (isLoading || !user) return;

    const userRole = user.role;

    if (!canAccessSection(userRole, section)) {
      const redirectPath = getUnauthorizedRedirectPath(userRole);

      console.log(
        `[AuthGuard] Role ${userRole} không có quyền vào ${section}. Đang chuyển hướng đến ${redirectPath}`
      );

      // Sử dụng setTimeout để tránh xung đột render của Expo Router
      const timeout = setTimeout(() => {
        router.replace(redirectPath as any);
      }, 0);

      return () => clearTimeout(timeout);
    }
  }, [user, isLoading, section, router]);

  return { user, isLoading };
}
