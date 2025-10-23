import { Request, Response } from "express";
import { Mfa } from "@/services/mfa";

function handleError(res: Response, e: any) {
  const status = e?.status || 500;
  const payload: any = { ok: false, error: e?.message || "Internal Server Error" };
  if (e?.details) payload.details = e.details;
  return res.status(status).json(payload);
}

export const Mfa = {
  async enrollTotp(req: Request, res: Response) {
    try { const data = await Mfa.enrollTotp(req.body); return res.status(200).json({ ok: true, ...data }); }
    catch (e) { return handleError(res, e); }
  },
  async verifyTotpEnroll(req: Request, res: Response) {
    try { const data = await Mfa.verifyTotpEnroll(req.body); return res.status(200).json({ ok: true, ...data }); }
    catch (e) { return handleError(res, e); }
  },
  async challengeTotp(req: Request, res: Response) {
    try { const data = await Mfa.challengeTotp(req.body); return res.status(200).json({ ok: true, ...data }); }
    catch (e) { return handleError(res, e); }
  },
  async verifyTotpChallenge(req: Request, res: Response) {
    try { const data = await Mfa.verifyTotpChallenge(req.body); return res.status(200).json({ ok: true, ...data }); }
    catch (e) { return handleError(res, e); }
  },
  async listFactors(req: Request, res: Response) {
    try { const data = await Mfa.listFactors(req.body); return res.status(200).json({ ok: true, ...data }); }
    catch (e) { return handleError(res, e); }
  },
  async unenroll(req: Request, res: Response) {
    try { const data = await Mfa.unenroll(req.body); return res.status(200).json({ ok: true, ...data }); }
    catch (e) { return handleError(res, e); }
  },
};
