import jwt from "jsonwebtoken";

export const JWT_SECRET = process.env.JWT_SECRET ?? "dev-secret-change-me";
if (!process.env.JWT_SECRET) {
  console.warn("[auth] JWT_SECRET is not set; using an insecure development default. Set JWT_SECRET in production.");
}
const TOKEN_TTL = "7d";

export function signToken(userId: number): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: TOKEN_TTL });
}

export function verifyToken(token: string): { userId: number } | null {
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    if (typeof payload === "object" && payload && "userId" in payload) {
      return { userId: Number((payload as { userId: unknown }).userId) };
    }
    return null;
  } catch {
    return null;
  }
}
