import axios from "axios";
import { getApiBase } from "./config";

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
  return response.data as { success: boolean; message: string };
}
