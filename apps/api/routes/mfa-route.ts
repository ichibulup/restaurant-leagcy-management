import { Router } from "express";
import { MfaController } from "@/controllers/mfa-controller";
import { requireAuth } from "@/middlewares/auth-middleware";

const router = Router();
// yêu cầu đăng nhập để bật/verify MFA
router.post("/totp/enroll", requireAuth, MfaController.enrollTotp);
router.post("/totp/verify-enroll", requireAuth, MfaController.verifyTotpEnroll);
router.post("/totp/challenge", requireAuth, MfaController.challengeTotp);
router.post("/totp/verify", requireAuth, MfaController.verifyTotpChallenge);
router.get("/factors", requireAuth, MfaController.listFactors);
router.post("/unenroll", requireAuth, MfaController.unenroll);

export default router;
