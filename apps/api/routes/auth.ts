import { Router } from "express";
import {
  register,
  login,
  Auth
} from "@/controllers/auth";
import { requireAuth } from "@/middlewares/auth";

const router = Router();

// Basic Authentication
router.post("/register", register);
router.post("/login", login);
router.post("/logout", Auth.logout);

// Password Management
router.post("/forgot-password", Auth.forgotPassword);
router.post("/reset-password", Auth.resetPassword);
router.post("/change-password", requireAuth, Auth.changePassword);

// Email Verification
router.post("/verify-email", Auth.verifyEmail);
router.post("/resend-verification", requireAuth, Auth.resendVerificationEmail);

// OAuth
router.all("/oauth/:provider/start", Auth.startOAuth);
router.get("/oauth/callback", Auth.oauthCallback);
router.post("/oauth", Auth.oauthLogin);
router.post("/sync-user", Auth.syncUser);

// Profile Management
router.get("/me", requireAuth, Auth.me);
router.put("/profile", requireAuth, Auth.updateProfile);

// Session Management
router.get("/session", Auth.session);
router.get("/sessions", requireAuth, Auth.getUserSessions);
router.post("/sessions/revoke", requireAuth, Auth.revokeSession);
router.post("/sessions/revoke-all", requireAuth, Auth.revokeAllSessions);

export default router;
