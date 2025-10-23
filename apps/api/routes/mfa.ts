import { Router } from "express";
import { Mfa } from "@/controllers/mfa";
import { requireAuth } from "@/middlewares/auth";

const router = Router();
// yêu cầu đăng nhập để bật/verify MFA
router.post("/totp/enroll", requireAuth, Mfa.enrollTotp);
router.post("/totp/verify-enroll", requireAuth, Mfa.verifyTotpEnroll);
router.post("/totp/challenge", requireAuth, Mfa.challengeTotp);
router.post("/totp/verify", requireAuth, Mfa.verifyTotpChallenge);
router.get("/factors", requireAuth, Mfa.listFactors);
router.post("/unenroll", requireAuth, Mfa.unenroll);

export default router;
