import { UserProfile } from "@/types";

const AUTH_SESSION_KEY = "influenceiq_demo_session_v1";

export const DEMO_CREDENTIALS = {
  email: "admin@influenceiq.com",
  password: "Admin@123",
} as const;

export interface AuthSession {
  authenticated: boolean;
  mode: "demo" | "production";
  user: UserProfile;
  loggedInAt: string;
}

/**
 * AuthService
 * -----------
 * Clearly separates Demo Authentication (client-side LocalStorage session)
 * from Production Authentication (NextAuth.js / Supabase Auth / Clerk with HTTP-only cookies).
 *
 * In production, replace `loginDemo` / `signupDemo` with server-verified auth endpoints
 * and remove hardcoded demo credentials.
 */
export const authService = {
  getSession(): AuthSession | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(AUTH_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AuthSession;
      if (!parsed?.authenticated) return null;
      return parsed;
    } catch {
      return null;
    }
  },

  loginDemo(email: string, password: string): { ok: boolean; error?: string; session?: AuthSession } {
    const normalizedEmail = email.trim().toLowerCase();
    // Allow either the primary demo account or any demo user created via Signup
    const registeredRaw =
      typeof window !== "undefined"
        ? window.localStorage.getItem("influenceiq_demo_users_v1")
        : null;
    const registeredUsers: Array<{ email: string; password: string; name: string; agencyName: string }> =
      registeredRaw ? JSON.parse(registeredRaw) : [];

    const matchedRegistered = registeredUsers.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
    );

    const isDefaultDemo =
      normalizedEmail === DEMO_CREDENTIALS.email && password === DEMO_CREDENTIALS.password;

    if (!isDefaultDemo && !matchedRegistered) {
      return {
        ok: false,
        error: "Invalid credentials. Use admin@influenceiq.com / Admin@123 for demo access.",
      };
    }

    const user: UserProfile = matchedRegistered
      ? {
          id: `usr-${Date.now()}`,
          name: matchedRegistered.name,
          email: matchedRegistered.email,
          role: "Campaign Manager",
          agencyName: matchedRegistered.agencyName,
          avatarInitials: matchedRegistered.name
            .split(" ")
            .map((p) => p[0])
            .join("")
            .slice(0, 2)
            .toUpperCase(),
          authMode: "demo",
        }
      : {
          id: "usr-demo-admin",
          name: "Supriya Sharma",
          email: DEMO_CREDENTIALS.email,
          role: "VP of Creator Analytics",
          agencyName: "Apex Growth Studio",
          avatarInitials: "SS",
          authMode: "demo",
        };

    const session: AuthSession = {
      authenticated: true,
      mode: "demo",
      user,
      loggedInAt: new Date().toISOString(),
    };

    if (typeof window !== "undefined") {
      window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
    }

    return { ok: true, session };
  },

  signupDemo(payload: {
    name: string;
    agencyName: string;
    email: string;
    password: string;
  }): { ok: boolean; error?: string; session?: AuthSession } {
    if (typeof window === "undefined") {
      return { ok: false, error: "Client environment required" };
    }
    const normalizedEmail = payload.email.trim().toLowerCase();
    if (normalizedEmail === DEMO_CREDENTIALS.email) {
      return {
        ok: false,
        error: "This demo email is already reserved. Please sign in or use another email.",
      };
    }

    const existingRaw = window.localStorage.getItem("influenceiq_demo_users_v1");
    const users: Array<{ email: string; password: string; name: string; agencyName: string }> =
      existingRaw ? JSON.parse(existingRaw) : [];

    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, error: "A demo account with this email already exists." };
    }

    users.push({
      name: payload.name.trim(),
      agencyName: payload.agencyName.trim(),
      email: normalizedEmail,
      password: payload.password,
    });
    window.localStorage.setItem("influenceiq_demo_users_v1", JSON.stringify(users));

    return this.loginDemo(normalizedEmail, payload.password);
  },

  requestPasswordResetDemo(email: string): { ok: boolean; message: string } {
    return {
      ok: true,
      message: `Demo reset link simulated for ${email.trim()}. In demo mode, use admin@influenceiq.com / Admin@123 to sign in immediately.`,
    };
  },

  logout(): void {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(AUTH_SESSION_KEY);
    }
  },
};
