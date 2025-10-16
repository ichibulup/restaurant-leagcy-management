import { Router } from "express";
import { AdminController } from "@/controllers/admin-controller";
import { requireAuth } from "@/middlewares/auth-middleware";

const router = Router();

// TÙY Ý: thêm middleware RBAC kiểm tra role admin
router.get("/users", requireAuth, AdminController.listUsers);
router.get("/users/:userId", requireAuth, AdminController.getUser);
router.patch("/users/:userId", requireAuth, AdminController.updateUser);
router.delete("/users/:userId", requireAuth, AdminController.deleteUser);
router.post("/invite", requireAuth, AdminController.inviteUser);
router.post("/generate-link", requireAuth, AdminController.generateLink);

export default router;
