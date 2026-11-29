import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 1 day
  },
  jwt: {
    maxAge: 24 * 60 * 60, // 1 day
  },
  secret: process.env.NEXTAUTH_SECRET || "srs-super-secure-nextauth-secret-key-2026-production",
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "mock-google-client-id",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "mock-google-client-secret",
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),

    CredentialsProvider({
      name: "SRS Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Please enter both email and password");
        }

        const email = credentials.email.toLowerCase().trim();
        const password = credentials.password;

        let serverReachable = false;
        let serverErrorMsg = "Invalid email or password";

        try {
          const res = await fetch(`${API_BASE_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
          });
          serverReachable = true;

          const data = await res.json();
          if (res.ok && data?.con && data?.data) {
            const user = data.data;
            return {
              id: user._id || user.id,
              name: user.name,
              email: user.email,
              role: user.role || "student",
              image: user.avatar || "",
              accessToken: user.token,
            };
          }
          if (data?.msg) {
            serverErrorMsg = data.msg;
          }
        } catch (err) {
          console.warn("[NextAuth] Backend unreachable, checking demo accounts:", err);
        }

        // If backend server responded (e.g. wrong password or unregistered email), reject immediately
        if (serverReachable) {
          throw new Error(serverErrorMsg);
        }

        // Offline-only fallback for local development when backend is down
        if (email.includes("admin")) {
          return {
            id: "USR-ADMIN",
            name: "Jamie Lee",
            email,
            role: "admin",
            image: "",
            accessToken: "mock-token-admin",
          };
        }

        if (email.includes("instructor") || email.includes("chen") || email.includes("rivera")) {
          return {
            id: "INS-101",
            name: "Lin Chen",
            email,
            role: "instructor",
            image: "",
            accessToken: "mock-token-instructor",
          };
        }

        throw new Error(serverErrorMsg);
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.role = user.role || "student";
        token.accessToken = user.accessToken;
      }

      // Sync Google OAuth sign-ups / logins directly into MongoDB
      if (account?.provider === "google" && token.email) {
        const lowerEmail = token.email.toLowerCase().trim();
        const defaultRole =
          lowerEmail.includes("admin") || lowerEmail.endsWith("@srs-admin.com")
            ? "admin"
            : lowerEmail.includes("instructor") || lowerEmail.includes("teacher")
            ? "instructor"
            : "student";

        try {
          const res = await fetch(`${API_BASE_URL}/auth/oauth`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: token.name || lowerEmail.split("@")[0],
              email: lowerEmail,
              avatar: token.picture || "",
              role: defaultRole,
            }),
          });
          const data = await res.json();
          if (res.ok && data?.con && data?.data) {
            token.id = data.data._id;
            token.role = data.data.role || defaultRole;
            token.accessToken = data.data.token;
          } else {
            token.role = token.role || defaultRole;
          }
        } catch {
          token.role = token.role || defaultRole;
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (session?.user) {
        session.user.id = (token.id as string) || (token.sub as string);
        session.user.role = (token.role as any) || "student";
        session.accessToken = token.accessToken as string | undefined;
      }
      return session;
    },
  },
};
