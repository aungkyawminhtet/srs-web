import { DefaultSession } from "next-auth";
import type { UserRole } from "@/lib/api/types";

type AuthRole = UserRole | "owner";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: AuthRole;
      accessToken?: string;
    } & DefaultSession["user"];
    accessToken?: string;
  }

  interface User {
    id: string;
    role?: AuthRole;
    accessToken?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: AuthRole;
    accessToken?: string;
  }
}
