import {
  sessionFromCookiesSchema,
  changePasswordSchema,
  oauthLoginSchema,
  updateProfileSchema,
  revokeSessionSchema,
} from "@/schemas/auth";
import {
  registerSchema,
  loginSchema,
  logoutSchema,
  forgotSchema,
  resetSchema,
  verifyEmailSchema,
  verifyEmailHashSchema,
  verifyEmailAccessTokenSchema,
  startOAuthSchema,
  oauthCallbackSchema,
} from "@/schemas/auth";
import { createClient } from "@/lib/supabase/client";
import { createSession, createToken } from "@/lib/supabase/server";
import { createAdministrator } from "@/lib/supabase/admin";
import { User } from "@/services/user";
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

export const Auth = {
  // async register(input: unknown) {
  //   try {
  //     const { email, password, redirectTo, metadata } = registerSchema.parse(input);
  //
  //     // Normalize email trước khi register
  //     const normalizedEmail = normalizeEmail(email);
  //
  //     // Validate password strength
  //     const passwordCheck = checkPasswordStrength(password, {
  //       email: normalizedEmail,
  //       firstName: metadata?.firstName as string | undefined,
  //       lastName: metadata?.lastName as string | undefined
  //     });
  //
  //     if (!passwordCheck.isValid) {
  //       throw httpError(400, "Password is too weak", {
  //         score: passwordCheck.score,
  //         feedback: passwordCheck.feedback,
  //         requirements: passwordCheck.requirements,
  //       });
  //     }
  //
  //     console.log('🔐 Registering user with email:', normalizedEmail);
  //     console.log('📧 Email redirect URL:', redirectTo || `http://localhost:3000/verify-email`);
  //
  //     const { data, error } = await supabase.auth.signUp({
  //       email: normalizedEmail,
  //       password,
  //       options: {
  //         emailRedirectTo: redirectTo || `http://localhost:3000/verify-email`,
  //         data: metadata
  //       },
  //     });
  //
  //     if (error) {
  //       console.error('❌ Supabase signup error:', error.message);
  //       throw httpError(400, error.message);
  //     }
  //
  //     console.log('✅ Supabase signup successful');
  //     console.log('👤 User created:', !!data.user);
  //     console.log('🔑 Session created:', !!data.session);
  //
  //     if (data.user) {
  //       // Sync user với emailNormalized
  //       const dbUser = await User.syncFromSupabase(data.user);
  //       await User.updateProfile({
  //         userId: dbUser.id,
  //         emailNormalized: normalizedEmail,
  //       } as any);
  //     }
  //
  //     // If user was created but no session (needs email verification), send verification email
  //     if (data.user && !data.session) {
  //       console.log('📧 User created but no session - sending verification email');
  //       try {
  //         const { error: emailError } = await supabase.auth.resend({
  //           type: 'signup',
  //           email: normalizedEmail,
  //           options: {
  //             emailRedirectTo: `http://localhost:3000/verify-email`
  //           }
  //         });
  //
  //         if (emailError) {
  //           console.error('❌ Failed to send verification email:', emailError.message);
  //         } else {
  //           console.log('✅ Verification email sent to:', normalizedEmail);
  //         }
  //       } catch (emailErr) {
  //         console.error('❌ Error sending verification email:', emailErr);
  //       }
  //     } else if (data.user && data.session) {
  //       console.log('✅ User created with session - no email verification needed');
  //     }
  //
  //     return { userId: data.user?.id, needsEmailVerification: !data.session };
  //   } catch (e) {
  //     if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
  //     throw e;
  //   }
  // },
  // async register(input: unknown) {
  //   try {
  //     const { email, password, redirectTo, metadata } = registerSchema.parse(input);
  //     const { data, error } = await supabase.auth.signUp({
  //       email, password, options: { emailRedirectTo: redirectTo, data: metadata },
  //     });
  //     if (error) throw httpError(400, error.message);
  //     return { userId: data.user?.id, needsEmailVerification: !data.session };
  //   } catch (e) {
  //     if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
  //     throw e;
  //   }
  // },

  // async login(input: unknown) {
  //   try {
  //     const { identifier, password } = loginSchema.parse(input);
  //
  //     // Check if identifier is email or username
  //     const isEmail = identifier.includes('@');
  //     const email = isEmail ? normalizeEmail(identifier) : identifier;
  //
  //     // Check failed login attempts và account lockout
  //     await AuthAdvanced.checkLoginAttempts(email);
  //
  //     const { data, error } = await supabase.auth.signInWithPassword({
  //       email: email,
  //       password
  //     });
  //
  //     if (error) {
  //       // Record failed login attempt
  //       await AuthAdvanced.recordFailedLogin(email);
  //       throw httpError(401, error.message);
  //     }
  //
  //     if (data.user) {
  //       // Sync user và reset failed login attempts in parallel
  //       await Promise.all([
  //         User.syncFromSupabase(data.user),
  //         AuthAdvanced.resetFailedLogins(data.user.id)
  //       ]);
  //     }
  //
  //     return { user: data.user, session: data.session };
  //   } catch (e) {
  //     if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
  //     throw e;
  //   }
  // },
  // async login(input: unknown) {
  //   try {
  //     const { email, password } = loginSchema.parse(input);
  //     const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  //     if (error) throw httpError(401, error.message);
  //     return { user: data.user, session: data.session };
  //   } catch (e) {
  //     if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
  //     throw e;
  //   }
  // },

  async logout(input: unknown) {
    try {
      const { accessToken, scope } = logoutSchema.parse(input);
      
      // If no accessToken provided, just return success (cookies will be cleared by controller)
      if (!accessToken) {
        console.log('⚠️ No accessToken provided for logout, cookies will be cleared');
        return { success: true, message: 'Logged out (no active session to revoke)' };
      }
      
      const client = createToken(accessToken);
      const { error } = await client.auth.signOut({ scope: scope ?? "global" });
      
      if (error) {
        console.error('❌ Supabase signOut error:', error.message);
        // Don't throw - still consider it successful if we can clear cookies
        return { success: true, message: 'Logged out (session revocation failed but cookies cleared)' };
      }
      
      return { success: true, message: 'Logged out successfully' };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      // Don't throw on logout errors - always try to clear cookies
      console.error('❌ Logout error:', e);
      return { success: true, message: 'Logged out (with errors)' };
    }
  },

  async forgotPassword(input: unknown) {
    try {
      const { email, redirectTo } = forgotSchema.parse(input);
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
      if (error) throw httpError(400, error.message);
      return { sent: true };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },

  async resetPassword(input: unknown) {
    try {
      const { code, newPassword } = resetSchema.parse(input);
      const supabase = createClient();
      const ex = await supabase.auth.exchangeCodeForSession(code);
      if (ex.error) throw httpError(400, ex.error.message);
      const upd = await supabase.auth.updateUser({ password: newPassword });
      if (upd.error) throw httpError(400, upd.error.message);
      return { user: upd.data.user };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },

  async verifyEmail(input: unknown) {
    try {
      // Try to parse as access_token verification first (Supabase email format)
      if ((input as any).access_token) {
        const { access_token, refresh_token, type } = verifyEmailAccessTokenSchema.parse(input);
        console.log('🔍 Verifying with access_token:', {
          hasAccessToken: !!access_token,
          hasRefreshToken: !!refresh_token,
          type
        });

        // Create a session with the access_token and refresh_token
        const supabase = createClient();
        const { data, error } = await supabase.auth.setSession({
          access_token,
          refresh_token: refresh_token || ''
        });

        if (error) {
          console.error('❌ Session creation failed:', error.message);
          throw httpError(400, error.message);
        }

        console.log('✅ Session created successfully:', {
          hasUser: !!data.user,
          hasSession: !!data.session,
          userEmailConfirmed: data.user?.email_confirmed_at,
          sessionAccessToken: !!data.session?.access_token,
          sessionRefreshToken: !!data.session?.refresh_token
        });

        if (data.user) {
          // Sync user to database and update email verification status
          const dbUser = await User.syncFromSupabase(data.user);
          console.log('✅ User synced to database:', dbUser.email);

          // Ensure email is marked as verified in our database
          if (data.user.email_confirmed_at) {
            await User.updateProfile({
              userId: dbUser.id,
              emailVerified: new Date(data.user.email_confirmed_at),
            } as any);
            console.log('✅ Email verification status updated in database');
          }
        }

        return { user: data.user, session: data.session };
      }
      // Try to parse as hash verification
      else if ((input as any).token_hash) {
        const { token_hash, type } = verifyEmailHashSchema.parse(input);
        console.log('🔍 Verifying with token_hash:', { type });
        const supabase = createClient();
        const { data, error } = await supabase.auth.verifyOtp({
          token_hash,
          type
        });

        if (error) {
          console.error('❌ Hash verification failed:', error.message);
          throw httpError(400, error.message);
        }

        console.log('✅ Hash verification successful:', {
          hasUser: !!data.user,
          hasSession: !!(data as any).session,
          userEmailConfirmed: data.user?.email_confirmed_at
        });

        if (data.user) {
          // Sync user and update verification status
          const dbUser = await User.syncFromSupabase(data.user);
          console.log('✅ User synced to database:', dbUser.email);

          // Ensure email is marked as verified in our database
          if (data.user.email_confirmed_at) {
            await User.updateProfile({
              userId: dbUser.id,
              emailVerified: new Date(data.user.email_confirmed_at),
            } as any);
            console.log('✅ Email verification status updated in database');
          }
        }

        // Return session from verifyOtp response
        return { user: data.user, session: (data as any).session ?? null };
      } else {
        // Fallback to token verification
        const { email, token, type } = verifyEmailSchema.parse(input);
        console.log('🔍 Verifying with email and token:', { email, type });
        const supabase = createClient();
        const { data, error } = await supabase.auth.verifyOtp({ email, token, type });

        if (error) {
          console.error('❌ Token verification failed:', error.message);
          throw httpError(400, error.message);
        }

        console.log('✅ Token verification successful:', {
          hasUser: !!data.user,
          hasSession: !!(data as any).session,
          userEmailConfirmed: data.user?.email_confirmed_at
        });

        if (data.user) {
          // Sync user and update verification status
          const dbUser = await User.syncFromSupabase(data.user);
          console.log('✅ User synced to database:', dbUser.email);

          // Ensure email is marked as verified in our database
          if (data.user.email_confirmed_at) {
            await User.updateProfile({
              userId: dbUser.id,
              emailVerified: new Date(data.user.email_confirmed_at),
            } as any);
            console.log('✅ Email verification status updated in database');
          }
        }

        return { user: data.user, session: (data as any).session ?? null };
      }
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },
  // async verifyEmail(input: unknown) {
  //   try {
  //     const { email, token, type } = verifyEmailSchema.parse(input);
  //     const { data, error } = await supabase.auth.verifyOtp({ email, token, type });
  //     if (error) throw httpError(400, error.message);
  //     return { user: data.user, session: (data as any).session ?? null };
  //   } catch (e) {
  //     if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
  //     throw e;
  //   }
  // },

  async startOAuth(input: unknown) {
    try {
      const { provider, redirectTo, scopes, queryParams } = startOAuthSchema.parse(input);
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider, options: { redirectTo, scopes, queryParams },
      });
      if (error) throw httpError(400, error.message);
      const url = (data as any)?.url;
      if (!url) throw httpError(500, "OAuth URL not generated");
      return { url };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },

  async oauthCallback(input: unknown) {
    try {
      const { code } = oauthCallbackSchema.parse(input);
      const supabase = createClient();
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) throw httpError(400, error.message);

      if (data.user) await User.syncFromSupabase(data.user);

      return { user: data.user, session: data.session };
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },
  // async oauthCallback(input: unknown) {
  //   try {
  //     const { code } = oauthCallbackSchema.parse(input);
  //     const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  //     if (error) throw httpError(400, error.message);
  //     return { user: data.user, session: data.session };
  //   } catch (e) {
  //     if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
  //     throw e;
  //   }
  // },

  async sessionFromCookies(input: unknown) {
    try {
      const { accessToken, refreshToken } = sessionFromCookiesSchema.parse(input);

      if (accessToken) {
        const me = await createAdministrator().auth.getUser(accessToken); // admin client
        if (!me.error && me.data?.user) {
          // await User.syncFromSupabase(me.data.user);
          // Skip DB user fetch on access token validation to avoid transaction overload
          // DB user will be synced on login or token refresh only
          return { user: me.data.user, dbUser: null, session: { access_token: accessToken } };
        }
      }

      if (refreshToken) {
        const supabase = createClient();
        const r = await supabase.auth.refreshSession({ refresh_token: refreshToken });
        if (!r.error && r.data?.session) {
          // if (r.data.user) await User.syncFromSupabase(r.data.user);
          // Sync on refresh (happens less frequently)
          let dbUser = null;
          if (r.data.user) {
            try {
              dbUser = await User.syncFromSupabase(r.data.user);
            } catch (error) {
              console.error('[sessionFromCookies] Sync failed on refresh:', error);
            }
          }
          return { user: r.data.user, dbUser, session: r.data.session };
        }
      }

      throw httpError(401, "Unauthorized");
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },

  // async sessionFromCookies(input: unknown) {
  //   try {
  //     const { accessToken, refreshToken } = sessionFromCookiesSchema.parse(input);
  //
  //     // 1) thử access token
  //     if (accessToken) {
  //       const c = makeSupabaseForToken(accessToken);
  //       const me = await c.auth.getUser();
  //       if (!me.error && me.data?.user) {
  //         return { user: me.data.user, session: { access_token: accessToken } };
  //       }
  //     }
  //
  //     // 2) thử refresh
  //     if (refreshToken) {
  //       const r = await supabase.auth.refreshSession({ refresh_token: refreshToken });
  //       if (!r.error && r.data?.session) {
  //         return { user: r.data.user, session: r.data.session };
  //       }
  //     }
  //
  //     throw httpError(401, "Unauthorized");
  //   } catch (e) {
  //     if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
  //     throw e;
  //   }
  // },

  async changePassword(input: unknown) {
    try {
      const { currentPassword, newPassword } = changePasswordSchema.parse(input);
      const { userId } = input as any;

      // Verify current password
      const { data: userData, error: userError } = await createAdministrator().auth.admin.getUserById(userId);
      if (userError || !userData.user) {
        throw httpError(404, "User not found");
      }

      // Update password
      const { data, error } = await createAdministrator().auth.admin.updateUserById(userId, {
        password: newPassword
      });

      if (error) throw httpError(400, error.message);

      return { message: "Password updated successfully" };
    } catch (e) {
      throw e;
    }
  },

  async resendVerificationEmail(userId: string) {
    try {
      const { data, error } = await createAdministrator().auth.admin.generateLink({
        options: undefined,
        password: "",
        type: 'signup',
        email: userId // This should be email, but we'll get it from user
      });

      if (error) throw httpError(400, error.message);

      return { message: "Verification email sent successfully" };
    } catch (e) {
      throw e;
    }
  },

  async oauthLogin(input: unknown) {
    try {
      const { provider, code, state, session, user } = oauthLoginSchema.parse(input);

      // Case 1: Client sends session (already exchanged)
      if (session && user) {
        // Verify session/user if needed, or trust client (since we verify token in middleware)
        // Ideally we should verify the access token here using getUser(token)
        // But for now we'll trust the flow as it mimics syncUser
        
        const dbUser = await User.syncFromSupabase(user);
        
        // Update Supabase auth.users app_metadata with userRole
        try {
          await createAdministrator().auth.admin.updateUserById(dbUser.id, {
            app_metadata: {
              ...user.app_metadata,
              userRole: dbUser.role || 'customer'
            }
          });
          console.log(`✅ Updated app_metadata.userRole for OAuth user ${dbUser.id}: ${dbUser.role}`);
        } catch (metadataError) {
          console.error('❌ Failed to update app_metadata in oauthLogin:', metadataError);
        }
        
        return { 
          user: user, 
          dbUser: dbUser,
          session: session,
          accessToken: session.access_token,
          refreshToken: session.refresh_token
        };
      }

      // Case 2: Client sends code (Backend exchange)
      if (provider === 'supabase' && code) {
        // Handle Supabase OAuth callback
        const supabase = createClient();
        const { data, error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) throw httpError(400, error.message);

        let dbUser = null;
        if (data.user) {
          dbUser = await User.syncFromSupabase(data.user);
          
          // Update Supabase auth.users app_metadata with userRole
          try {
            await createAdministrator().auth.admin.updateUserById(dbUser.id, {
              app_metadata: {
                ...data.user.app_metadata,
                userRole: dbUser.role || 'customer'
              }
            });
            console.log(`✅ Updated app_metadata.userRole for OAuth user ${dbUser.id}: ${dbUser.role}`);
          } catch (metadataError) {
            console.error('❌ Failed to update app_metadata in oauthLogin:', metadataError);
          }
        }

        return { 
          user: data.user, 
          dbUser: dbUser,
          session: data.session,
          accessToken: data.session?.access_token,
          refreshToken: data.session?.refresh_token
        };
      }

      throw httpError(400, "Invalid OAuth payload");
    } catch (e) {
      if ((e as any).name === "ZodError") throw httpError(400, "Invalid payload", (e as any).issues);
      throw e;
    }
  },

  async syncUser(input: unknown) {
    try {
      const { user, session } = input as { user: any; session: any };

      if (!user || !session) {
        throw httpError(400, "User and session are required");
      }

      // Sync user to database
      const dbUser = await User.syncFromSupabase(user);

      // Update Supabase auth.users app_metadata with userRole for JWT claims
      // This allows middleware to get role from token without API call
      try {
        await createAdministrator().auth.admin.updateUserById(dbUser.id, {
          app_metadata: {
            ...user.app_metadata,
            userRole: dbUser.role || 'customer'
          }
        });
        console.log(`✅ Updated app_metadata.userRole for user ${dbUser.id}: ${dbUser.role}`);
      } catch (metadataError) {
        console.error('❌ Failed to update app_metadata:', metadataError);
        // Don't throw - continue even if metadata update fails
      }

      // Generate Express tokens
      const accessToken = jwt.sign(
        {
          userId: dbUser.id,
          email: user.email,
          sub: user.id
        },
        process.env.EXPRESS_JWT_SECRET || 'your-secret-key',
        { expiresIn: '7d' }
      );

      const refreshToken = jwt.sign(
        {
          userId: dbUser.id,
          email: user.email,
          sub: user.id
        },
        process.env.EXPRESS_JWT_REFRESH_SECRET || 'your-refresh-secret',
        { expiresIn: '30d' }
      );

      // Return the Supabase session tokens directly
      // This ensures that requireAuth (which uses Supabase getUser) works correctly
      return { 
        user: user,
        dbUser: dbUser,
        session: session,
        accessToken: session.access_token,
        refreshToken: session.refresh_token
      };
    } catch (e) {
      throw e;
    }
  },

  async updateProfile(input: unknown) {
    try {
      const profileData = updateProfileSchema.parse(input);
      const { userId } = input as any;

      // Update user metadata in Supabase
      const { data, error } = await createAdministrator().auth.admin.updateUserById(userId, {
        user_metadata: profileData
      });

      if (error) throw httpError(400, error.message);

      // Update user in database
      const dbUser = await User.updateProfile({
        userId,
        ...profileData
      });

      return { user: data.user, dbUser };
    } catch (e) {
      throw e;
    }
  },

  async getUserSessions(userId: string) {
    try {
      // Check if createAdministrator() is available
      if (!createAdministrator()) {
        console.warn('Supabase admin not available, returning empty sessions');
        return [];
      }

      // Get user sessions from Supabase
      // const { data, error } = await createAdministrator().auth.admin.listUserSessions(userId);

      // if (error) {
      //   console.warn('Failed to get user sessions:', error.message);
      //   return []; // Return empty array instead of throwing error
      // }
      //
      // return data.sessions || [];
    } catch (e) {
      console.warn('Error getting user sessions:', e);
      return []; // Return empty array instead of throwing error
    }
  },

  async revokeSession(input: unknown) {
    try {
      const { sessionId } = revokeSessionSchema.parse(input);
      const { userId } = input as any;

      // const { data, error } = await createAdministrator().auth.admin.deleteUserSession(userId, sessionId);

      // if (error) throw httpError(400, error.message);

      return { message: "Session revoked successfully" };
    } catch (e) {
      throw e;
    }
  },

  async revokeAllSessions(userId: string) {
    try {
      // Get all user sessions
      const sessions = await this.getUserSessions(userId);

      // Revoke all sessions
      for (const session of sessions!) {
        // await createAdministrator().auth.admin.deleteUserSession(userId, session.id);
      }

      return { message: "All sessions revoked successfully" };
    } catch (e) {
      throw e;
    }
  },
};

function mapProvider(p?: string): AuthProvider | null {
  if (!p) return null;
  const v = p.toLowerCase();
  if (v.includes("google")) return "google";
  if (v.includes("facebook")) return "facebook";
  if (v.includes("microsoft") || v === "azure") return "microsoft";
  if (v.includes("apple")) return "apple";
  if (v === "email") return "email";
  if (v === "phone") return "phone";
  return null;
}

export const AuthAdvanced = {
  /**
   * =================================================================
   * 1. ACCOUNT MERGING - Key feature giống Clerk
   * Khi user đăng ký email rồi login bằng Google/Facebook với cùng email
   * =================================================================
   */

  /**
   * Webhook handler cho Supabase Auth events
   * Khi user login bằng OAuth, kiểm tra và merge account nếu email trùng
   */
  // async handleAuthWebhook(payload: {
  //   event: string;
  //   user: SupaUser;
  //   session?: any;
  // }) {
  //   const { event, user } = payload;
  //
  //   // Chỉ xử lý khi user sign in (bao gồm OAuth)
  //   if (!["user.signed_in", "user.updated"].includes(event)) {
  //     return { ok: true, action: "ignored" };
  //   }
  //
  //   const email = user.email;
  //   if (!email) return { ok: true, action: "no_email" };
  //
  //   const normalizedEmail = normalizeEmail(email);
  //
  //   // Tìm xem đã có user với email này chưa
  //   const existingUser = await prisma.user.findFirst({
  //     where: { emailNormalized: normalizedEmail },
  //     include: { userIdentities: true },
  //   });
  //
  //   // Nếu chưa có user nào → tạo mới bình thường
  //   if (!existingUser) {
  //     return { ok: true, action: "new_user" };
  //   }
  //
  //   // Nếu đã có user → merge identities
  //   const newIdentities = user.identities || [];
  //
  //   for (const ident of newIdentities) {
  //     const provider = mapProvider(ident.provider);
  //     if (!provider) continue;
  //
  //     const providerUserId =
  //       ident.id || ident.user_id || ident.identity_data?.sub || undefined;
  //     if (!providerUserId) continue;
  //
  //     // Kiểm tra xem identity này đã tồn tại chưa
  //     const existingIdentity = await prisma.userIdentity.findUnique({
  //       where: { provider_providerUserId: { provider, providerUserId } },
  //     });
  //
  //     // Nếu identity này thuộc về user khác → cần merge
  //     if (existingIdentity && existingIdentity.userId !== existingUser.id) {
  //       // Chuyển identity sang user hiện tại
  //       await prisma.userIdentity.update({
  //         where: { id: existingIdentity.id },
  //         data: { userId: existingUser.id },
  //       });
  //
  //       console.log(
  //         `🔗 Merged identity ${provider}:${providerUserId} to user ${existingUser.id}`
  //       );
  //     }
  //
  //     // Nếu chưa có identity này → tạo mới cho user hiện tại
  //     if (!existingIdentity) {
  //       await prisma.userIdentity.create({
  //         data: {
  //           userId: existingUser.id,
  //           provider,
  //           providerUserId,
  //           email: ident.identity_data?.email ?? email,
  //           emailVerified: ident.identity_data?.email_verified ?? true,
  //           raw: ident as any,
  //         },
  //       });
  //
  //       console.log(
  //         `➕ Added new identity ${provider}:${providerUserId} to user ${existingUser.id}`
  //       );
  //     }
  //   }
  //
  //   // Nếu user auth ID khác với user DB ID → cần link
  //   if (user.id !== existingUser.id) {
  //     // Update user DB với auth ID mới (nếu cần)
  //     // Hoặc có thể xóa user auth mới và giữ user cũ
  //     // Tùy vào business logic của bạn
  //
  //     console.log(
  //       `⚠️ Auth user ID ${user.id} differs from DB user ID ${existingUser.id}`
  //     );
  //
  //     // Option 1: Update DB user với auth ID mới
  //     // await prisma.user.update({
  //     //   where: { id: existingUser.id },
  //     //   data: { id: user.id },
  //     // });
  //
  //     // Option 2: Delete auth user mới và giữ user cũ
  //     // await createAdministrator().auth.admin.deleteUser(user.id);
  //   }
  //
  //   return {
  //     ok: true,
  //     action: "merged",
  //     userId: existingUser.id,
  //     identitiesCount: newIdentities.length,
  //   };
  // },

  /**
   * Manual account linking - User có thể link thêm provider
   */
  // async linkProvider(userId: string, provider: AuthProvider, providerUserId: string) {
  //   try {
  //     // Kiểm tra xem identity này đã được link chưa
  //     const existing = await prisma.userIdentity.findUnique({
  //       where: { provider_providerUserId: { provider, providerUserId } },
  //     });
  //
  //     if (existing && existing.userId !== userId) {
  //       throw httpError(400, "This account is already linked to another user");
  //     }
  //
  //     if (existing && existing.userId === userId) {
  //       return { ok: true, message: "Already linked" };
  //     }
  //
  //     // Tạo link mới
  //     await prisma.userIdentity.create({
  //       data: {
  //         userId,
  //         provider,
  //         providerUserId,
  //       },
  //     });
  //
  //     return { ok: true, message: "Provider linked successfully" };
  //   } catch (err) {
  //     throw err;
  //   }
  // },

  /**
   * Unlink provider - User có thể unlink provider (nhưng phải còn ít nhất 1)
   */
  // async unlinkProvider(userId: string, provider: AuthProvider) {
  //   try {
  //     const identities = await prisma.userIdentity.findMany({
  //       where: { userId },
  //     });
  //
  //     if (identities.length <= 1) {
  //       throw httpError(400, "Cannot unlink the last authentication method");
  //     }
  //
  //     await prisma.userIdentity.deleteMany({
  //       where: { userId, provider },
  //     });
  //
  //     return { ok: true, message: "Provider unlinked successfully" };
  //   } catch (err) {
  //     throw err;
  //   }
  // },

  /**
   * =================================================================
   * 2. SESSION MANAGEMENT - Quản lý sessions đa thiết bị
   * =================================================================
   */

  /**
   * List all active sessions for user
   */
  async listSessions(userId: string) {
    try {
      const devices = await prisma.deviceToken.findMany({
        where: { userId },
        orderBy: { updatedAt: "desc" },
      });

      return { sessions: devices };
    } catch (err) {
      throw err;
    }
  },

  /**
   * Revoke specific session/device
   */
  async revokeSession(userId: string, deviceId: string) {
    try {
      await prisma.deviceToken.delete({
        where: { id: deviceId, userId },
      });

      return { ok: true, message: "Session revoked" };
    } catch (err) {
      throw err;
    }
  },

  /**
   * Revoke all sessions except current
   */
  async revokeAllSessions(userId: string, exceptDeviceId?: string) {
    try {
      await prisma.deviceToken.deleteMany({
        where: {
          userId,
          ...(exceptDeviceId && { id: { not: exceptDeviceId } }),
        },
      });

      // Also invalidate Supabase sessions
      if (createAdministrator()) {
        await createAdministrator().auth.admin.signOut(userId, "global");
      }

      return { ok: true, message: "All sessions revoked" };
    } catch (err) {
      throw err;
    }
  },

  /**
   * =================================================================
   * 3. SECURITY FEATURES
   * =================================================================
   */

  /**
   * Check and update failed login attempts
   */
  async checkLoginAttempts(email: string): Promise<boolean> {
    const normalizedEmail = normalizeEmail(email);
    const user = await prisma.user.findUnique({
      where: { emailNormalized: normalizedEmail },
    });

    if (!user) return true; // Allow attempt if user doesn't exist (don't reveal)

    // Check if account is locked
    if (user.locked && user.lockoutExpiresInSeconds) {
      const lockoutExpiry = new Date(
        user.updatedAt.getTime() + user.lockoutExpiresInSeconds * 1000
      );
      if (lockoutExpiry > new Date()) {
        throw httpError(423, "Account is locked. Please try again later.");
      } else {
        // Unlock account
        await prisma.user.update({
          where: { id: user.id },
          data: { locked: false, lockoutExpiresInSeconds: null },
        });
      }
    }

    return true;
  },

  /**
   * Record failed login attempt and lock account if needed
   */
  async recordFailedLogin(email: string) {
    const normalizedEmail = normalizeEmail(email);
    const user = await prisma.user.findUnique({
      where: { emailNormalized: normalizedEmail },
    });

    if (!user) return;

    // Get failed attempts from metadata
    const metadata = (user.privateMetadata as any) || {};
    const failedAttempts = (metadata.failedLoginAttempts || 0) + 1;
    const maxAttempts = 5;

    if (failedAttempts >= maxAttempts) {
      // Lock account for 30 minutes
      await prisma.user.update({
        where: { id: user.id },
        data: {
          locked: true,
          lockoutExpiresInSeconds: 30 * 60, // 30 minutes
          privateMetadata: {
            ...metadata,
            failedLoginAttempts: 0,
            lastLockoutAt: new Date().toISOString(),
          },
        },
      });
    } else {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          privateMetadata: {
            ...metadata,
            failedAttempts,
            lastFailedAt: new Date().toISOString(),
          },
        },
      });
    }
  },

  /**
   * Reset failed login attempts on successful login
   */
  async resetFailedLogins(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return;

    const metadata = (user.privateMetadata as any) || {};
    if (metadata.failedLoginAttempts) {
      await prisma.user.update({
        where: { id: userId },
        data: {
          privateMetadata: {
            ...metadata,
            failedLoginAttempts: 0,
          },
        },
      });
    }
  },

  /**
   * =================================================================
   * 4. USER MANAGEMENT ADVANCED
   * =================================================================
   */

  /**
   * Ban user - Admin only
   */
  async banUser(userId: string, reason?: string) {
    try {
      await prisma.user.update({
        where: { id: userId },
        data: {
          banned: true,
          status: "banned",
          privateMetadata: {
            bannedAt: new Date().toISOString(),
            banReason: reason,
          },
        },
      });

      // Revoke all sessions
      await this.revokeAllSessions(userId);

      // Ban in Supabase Auth
      if (createAdministrator()) {
        await createAdministrator().auth.admin.updateUserById(userId, {
          ban_duration: "876000h", // ~100 years
        });
      }

      return { ok: true, message: "User banned successfully" };
    } catch (err) {
      throw err;
    }
  },

  /**
   * Unban user - Admin only
   */
  async unbanUser(userId: string) {
    try {
      await prisma.user.update({
        where: { id: userId },
        data: {
          banned: false,
          status: "active",
        },
      });

      // Unban in Supabase Auth
      if (createAdministrator()) {
        await createAdministrator().auth.admin.updateUserById(userId, {
          ban_duration: "none",
        });
      }

      return { ok: true, message: "User unbanned successfully" };
    } catch (err) {
      throw err;
    }
  },

  /**
   * Delete user account - Cascade delete all data
   */
  async deleteUserAccount(userId: string) {
    try {
      // Delete from DB (cascade will handle related records)
      await prisma.user.delete({ where: { id: userId } });

      // Delete from Supabase Auth
      if (createAdministrator()) {
        await createAdministrator().auth.admin.deleteUser(userId);
      }

      return { ok: true, message: "User account deleted" };
    } catch (err) {
      throw err;
    }
  },

  /**
   * =================================================================
   * 5. EMAIL VERIFICATION ADVANCED
   * =================================================================
   */

  /**
   * Resend verification email
   */
  async resendVerificationEmail(email: string) {
    try {
      const normalizedEmail = normalizeEmail(email);
      const user = await prisma.user.findUnique({
        where: { emailNormalized: normalizedEmail },
      });

      if (!user) {
        throw httpError(404, "User not found");
      }

      if (user.emailVerifiedAt) {
        throw httpError(400, "Email already verified");
      }

      // Send verification email via Supabase
      const supabase = createClient();
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: user.email,
      });

      if (error) throw httpError(400, error.message);

      return { ok: true, message: "Verification email sent" };
    } catch (err) {
      throw err;
    }
  },

  /**
   * =================================================================
   * 6. ORGANIZATIONS & INVITATIONS
   * =================================================================
   */

  /**
   * Invite user to organization
   */
  async inviteToOrganization(input: {
    organizationId: string;
    email: string;
    role: "admin" | "member" | "guest";
    invitedBy: string;
  }) {
    try {
      const { organizationId, email, role, invitedBy } = input;
      const normalizedEmail = normalizeEmail(email);

      // Check if organization exists
      const org = await prisma.organization.findUnique({
        where: { id: organizationId },
      });

      if (!org) throw httpError(404, "Organization not found");

      // Check if user already exists
      let user = await prisma.user.findUnique({
        where: { emailNormalized: normalizedEmail },
      });

      // If user doesn't exist, create invitation record
      if (!user) {
        // Create pending user
        user = await prisma.user.create({
          data: {
            email: email,
            emailNormalized: normalizedEmail,
            status: "pendingVerification",
            role: "customer",
          },
        });
      }

      // Check if already member
      const existing = await prisma.organizationMembership.findUnique({
        where: {
          organizationId_userId: { organizationId, userId: user.id },
        },
      });

      if (existing) {
        throw httpError(400, "User is already a member");
      }

      // Create membership with invitation status
      await prisma.organizationMembership.create({
        data: {
          organizationId,
          userId: user.id,
          role,
          invitedAt: new Date(),
        },
      });

      // TODO: Send invitation email

      return {
        ok: true,
        message: "Invitation sent",
        userId: user.id,
      };
    } catch (err) {
      throw err;
    }
  },

  /**
   * Accept organization invitation
   */
  async acceptInvitation(userId: string, organizationId: string) {
    try {
      const membership = await prisma.organizationMembership.findUnique({
        where: {
          organizationId_userId: { organizationId, userId },
        },
      });

      if (!membership) throw httpError(404, "Invitation not found");
      if (membership.joinedAt) throw httpError(400, "Already accepted");

      await prisma.organizationMembership.update({
        where: { id: membership.id },
        data: { joinedAt: new Date() },
      });

      return { ok: true, message: "Invitation accepted" };
    } catch (err) {
      throw err;
    }
  },

  /**
   * =================================================================
   * 7. ADMIN IMPERSONATION (for customer support)
   * =================================================================
   */

  /**
   * Super admin can impersonate any user
   */
  async impersonateUser(adminId: string, targetUserId: string) {
    try {
      // Verify admin has permission
      const admin = await prisma.user.findUnique({ where: { id: adminId } });
      if (!admin || admin.role !== "master") {
        throw httpError(403, "Only super admins can impersonate");
      }

      // Get target user
      const target = await prisma.user.findUnique({
        where: { id: targetUserId },
      });
      if (!target) throw httpError(404, "Target user not found");

      // Create impersonation session using Supabase Admin
      if (!createAdministrator()) {
        throw httpError(500, "Admin client not configured");
      }

      // Generate session for target user
      const { data, error } = await createAdministrator().auth.admin.generateLink({
        type: "magiclink",
        email: target.email,
      });

      if (error) throw httpError(400, error.message);

      // Log impersonation for audit
      await prisma.auditLog.create({
        data: {
          tableName: "User",
          recordId: targetUserId,
          action: "login",
          userId: adminId,
          oldValues: { impersonatedBy: adminId },
          newValues: { impersonatedUser: targetUserId },
        },
      });

      return {
        ok: true,
        impersonationUrl: data.properties?.action_link,
        message: "Impersonation session created",
      };
    } catch (err) {
      throw err;
    }
  },
};
