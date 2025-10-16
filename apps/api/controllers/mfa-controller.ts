import { Request, Response } from "express";
import { MfaService } from "@/services/mfa-service";

function handleError(res: Response, e: any) {
  const status = e?.status || 500;
  const payload: any = { ok: false, error: e?.message || "Internal Server Error" };
  if (e?.details) payload.details = e.details;
  return res.status(status).json(payload);
}

export const MfaController = {
  async enrollTotp(req: Request, res: Response) {
    try { const data = await MfaService.enrollTotp(req.body); return res.status(200).json({ ok: true, ...data }); }
    catch (e) { return handleError(res, e); }
  },
  async verifyTotpEnroll(req: Request, res: Response) {
    try { const data = await MfaService.verifyTotpEnroll(req.body); return res.status(200).json({ ok: true, ...data }); }
    catch (e) { return handleError(res, e); }
  },
  async challengeTotp(req: Request, res: Response) {
    try { const data = await MfaService.challengeTotp(req.body); return res.status(200).json({ ok: true, ...data }); }
    catch (e) { return handleError(res, e); }
  },
  async verifyTotpChallenge(req: Request, res: Response) {
    try { const data = await MfaService.verifyTotpChallenge(req.body); return res.status(200).json({ ok: true, ...data }); }
    catch (e) { return handleError(res, e); }
  },
  async listFactors(req: Request, res: Response) {
    try { const data = await MfaService.listFactors(req.body); return res.status(200).json({ ok: true, ...data }); }
    catch (e) { return handleError(res, e); }
  },
  async unenroll(req: Request, res: Response) {
    try { const data = await MfaService.unenroll(req.body); return res.status(200).json({ ok: true, ...data }); }
    catch (e) { return handleError(res, e); }
  },
};
