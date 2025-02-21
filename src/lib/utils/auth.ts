import { jwtDecode } from "jwt-decode";
import { User } from "@/types/auth";

interface JWTPayload {
  sub: string;
  exp: number;
  role: string;
}

export const isTokenValid = (token: string): boolean => {
  try {
    const decoded = jwtDecode<JWTPayload>(token);
    const currentTime = Date.now() / 1000;

    return decoded.exp > currentTime;
  } catch {
    return false;
  }
};

export const getTokenData = (token: string): JWTPayload | null => {
  try {
    return jwtDecode<JWTPayload>(token);
  } catch {
    return null;
  }
};

export const checkPermission = (
  user: User | null,
  requiredRole: string[],
): boolean => {
  if (!user) return false;
  return requiredRole.includes(user.role);
};
