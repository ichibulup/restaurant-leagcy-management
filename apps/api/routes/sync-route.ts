import { Router } from "express";
import { withAuth } from "@/middlewares/auth-middleware";
import { UserRole, RestaurantStaffRole } from "@prisma/client";

const router = Router();

// bắt buộc đăng nhập
router.get("/me", withAuth(), (req, res) => {
  res.status(200).json({ ok: true, user: (req as any).dbUser });
});

// yêu cầu global role admin hoặc superAdmin
// router.get("/admin/users", withAuth({ role: [UserRole.admin, UserRole.superAdmin] }), ctrl.listUsers);

// yêu cầu role theo nhà hàng
// router.post(
//   "/restaurants/:restaurantId/menu",
//   withAuth({ restaurantRole: [RestaurantStaffRole.manager, RestaurantStaffRole.chef] }),
//   ctrl.createMenu
// );

export default router;
