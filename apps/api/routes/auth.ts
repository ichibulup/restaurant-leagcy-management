import { Router } from "express";
import { Auth } from "@/controllers/auth";
import { requireAuth } from "@/middlewares/auth";

const router = Router();

router.post("/register", Auth.register);
router.post("/login", Auth.login);
router.post("/logout", Auth.logout);

router.post("/forgot-password", Auth.forgotPassword);
router.post("/reset-password", Auth.resetPassword);
router.post("/verify-email", Auth.verifyEmail);

// OAuth
router.all("/oauth/:provider/start", Auth.startOAuth);
router.get("/oauth/callback", Auth.oauthCallback);

// Clerk-like
router.get("/session", Auth.session);
router.get("/me", requireAuth, Auth.me);

export default router;
