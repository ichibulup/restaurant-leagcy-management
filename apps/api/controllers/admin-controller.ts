import { Request, Response } from "express";
import { AdminService } from "@/services/admin-service";

function handleError(res: Response, e: any) {
  const status = e?.status || 500;
  const payload: any = { ok: false, error: e?.message || "Internal Server Error" };
  if (e?.details) payload.details = e.details;
  return res.status(status).json(payload);
}

export const AdminController = {
  async listUsers(req: Request, res: Response) {
    try { const data = await AdminService.listUsers(req.query); return res.status(200).json({ ok: true, ...data }); }
    catch (e) { return handleError(res, e); }
  },
  async getUser(req: Request, res: Response) {
    try { const data = await AdminService.getUser({ userId: req.params.userId }); return res.status(200).json({ ok: true, ...data }); }
    catch (e) { return handleError(res, e); }
  },
  async updateUser(req: Request, res: Response) {
    try { const data = await AdminService.updateUser({ userId: req.params.userId, ...req.body }); return res.status(200).json({ ok: true, ...data }); }
    catch (e) { return handleError(res, e); }
  },
  async deleteUser(req: Request, res: Response) {
    try { const data = await AdminService.deleteUser({ userId: req.params.userId }); return res.status(200).json({ ok: true, ...data }); }
    catch (e) { return handleError(res, e); }
  },
  async inviteUser(req: Request, res: Response) {
    try { const data = await AdminService.inviteUser(req.body); return res.status(200).json({ ok: true, ...data }); }
    catch (e) { return handleError(res, e); }
  },
  async generateLink(req: Request, res: Response) {
    try { const data = await AdminService.generateLink(req.body); return res.status(200).json({ ok: true, ...data }); }
    catch (e) { return handleError(res, e); }
  },
};
