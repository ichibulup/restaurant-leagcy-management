import { createClient } from "@/lib/supabase/client";
import { createSession, createToken } from "@/lib/supabase/server";
import { createAdministrator } from "@/lib/supabase/admin";
import jwt from "jsonwebtoken";
import {
  // Prisma, PrismaClient,
  AuthProvider
} from "@/prisma/generated/client";
import { httpError } from "@/middlewares/error";
import { prisma } from "@/lib/prisma";

// const prisma = new PrismaClient();
// const supabase = createClient()

function normalizeEmail(email: string): string {
  return email.toLowerCase().trim();
}
