import { Router } from "express";
import { AuthController } from "@/controllers/auth-controller";
import { requireAuth } from "@/middlewares/auth-middleware";

const router = Router();

router.post("/register", AuthController.register);
router.post("/login", AuthController.login);
router.post("/logout", AuthController.logout);

router.post("/forgot-password", AuthController.forgotPassword);
router.post("/reset-password", AuthController.resetPassword);
router.post("/verify-email", AuthController.verifyEmail);

router.all("/oauth/:provider/start", AuthController.startOAuth);
router.get("/oauth/callback", AuthController.oauthCallback);

// Clerk-like endpoints
router.get("/session", AuthController.session);   // reads cookies, may rotate
router.get("/me", requireAuth, (req, res) => res.json({ ok: true, user: (req as any).auth.user }));

// router.post("/register", AuthController.register);
// router.post("/login", AuthController.login);
// router.post("/logout", AuthController.logout);
//
// router.post("/forgot-password", AuthController.forgotPassword);
// router.post("/reset-password", AuthController.resetPassword);
// router.post("/verify-email", AuthController.verifyEmail);
//
// router.all("/oauth/:provider/start", AuthController.startOAuth);
// router.get("/oauth/callback", AuthController.oauthCallback);
//
export default router;
