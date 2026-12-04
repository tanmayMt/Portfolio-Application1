import axios from "axios";
import { getApiBase } from "./config";
import { getAdminToken, logoutAdmin, setAdminToken } from "../utils/contentStore";

export async function requestAdminOtp(password: string) {
  const response = await axios.post(`${getApiBase()}/admin/otp/request`, { password });
  return response.data as {
    success: boolean;
    message: string;
    challengeId?: string;
  };
}

export async function verifyAdminOtp(challengeId: string, otp: string) {
  const response = await axios.post(`${getApiBase()}/admin/otp/verify`, {
    challengeId,
    otp,
  });
  const data = response.data as { success: boolean; message: string; token?: string };
  if (data.success && data.token) {
    setAdminToken(data.token);
  }
  return data;
}

export function requireAdminToken(): string {
  const token = getAdminToken();
  if (!token) throw new Error("Not authenticated");
  return token;
}

export async function logoutAdminApi() {
  const token = getAdminToken();
  if (token) {
    try {
      await axios.post(
        `${getApiBase()}/admin/logout`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch {
      /* session may already be invalid */
    }
  }
  logoutAdmin();
}