import { supabaseAdmin } from "@/utils/supabase/admin";
import {
  listUsersSchema, userIdSchema, updateUserSchema,
  inviteUserSchema, generateLinkSchema
} from "@/schemas/admin-schema";

function httpError(status: number, message: string, details?: unknown) {
  const e = new Error(message) as any;
  e.status = status;
  if (details) e.details = details;
  return e;
}

export const AdminService = {
  async listUsers(input: unknown) {
    try {
      if (!supabaseAdmin) throw httpError(500, "Admin client not configured");
      const { page, perPage, query } = listUsersSchema.parse(input);
      const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage });
      if (error) throw httpError(400, error.message);
      let users = data.users;
      if (query) {
        const q = query.toLowerCase();
        users = users.filter((u: any) => (u.email ?? u.user_metadata?.email ?? "").toLowerCase().includes(q));
      }
      return { users, total: users.length };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },

  async getUser(input: unknown) {
    try {
      if (!supabaseAdmin) throw httpError(500, "Admin client not configured");
      const { userId } = userIdSchema.parse(input);
      const { data, error } = await supabaseAdmin.auth.admin.getUserById(userId);
      if (error) throw httpError(404, error.message);
      return { user: data.user };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },

  async updateUser(input: unknown) {
    try {
      if (!supabaseAdmin) throw httpError(500, "Admin client not configured");
      const { userId, metadata, email, phone } = updateUserSchema.parse(input);
      const { data, error } = await supabaseAdmin.auth.admin.updateUserById(userId, {
        user_metadata: metadata, email, phone,
      });
      if (error) throw httpError(400, error.message);
      return { user: data.user };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },

  async deleteUser(input: unknown) {
    try {
      if (!supabaseAdmin) throw httpError(500, "Admin client not configured");
      const { userId } = userIdSchema.parse(input);
      const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
      if (error) throw httpError(400, error.message);
      return { success: true };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },

  async inviteUser(input: unknown) {
    try {
      if (!supabaseAdmin) throw httpError(500, "Admin client not configured");
      const { email, redirectTo } = inviteUserSchema.parse(input);
      const { data, error } = await supabaseAdmin.auth.admin.inviteUserByEmail(email, { redirectTo });
      if (error) throw httpError(400, error.message);
      return { user: data.user };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },

  async generateLink(input: unknown) {
    try {
      if (!supabaseAdmin) throw httpError(500, "Admin client not configured");
      const { type, email, redirectTo } = generateLinkSchema.parse(input);
      const { data, error } = await supabaseAdmin.auth.admin.generateLink({ type, email, options: { redirectTo } });
      if (error) throw httpError(400, error.message);
      return { properties: data };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },
};
