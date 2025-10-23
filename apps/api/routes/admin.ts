import { Router } from "express";
import { Admin } from "@/controllers/admin";
import { requireAuth } from "@/middlewares/auth";

const router = Router();

// TÙY Ý: thêm middleware RBAC kiểm tra role admin
router.get("/users", requireAuth, Admin.listUsers);
router.get("/users/:userId", requireAuth, Admin.getUser);
router.patch("/users/:userId", requireAuth, Admin.updateUser);
router.delete("/users/:userId", requireAuth, Admin.deleteUser);
router.post("/invite", requireAuth, Admin.inviteUser);
router.post("/generate-link", requireAuth, Admin.generateLink);

export default router;
