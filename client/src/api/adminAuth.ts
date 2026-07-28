import axios from "axios";

function apiBase(): string {
  return (process.env.REACT_APP_API_URL || "http://localhost:9004").replace(/\/$/, "");
}

export async function requestAdminOtp(password: string) {
  const response = await axios.post(`${apiBase()}/admin/otp/request`, { password });
  return response.data as {
    success: boolean;
    message: string;
    challengeId?: string;
  };
}

export async function verifyAdminOtp(challengeId: string, otp: string) {
  const response = await axios.post(`${apiBase()}/admin/otp/verify`, {
    challengeId,
    otp,
  });
  return response.data as { success: boolean; message: string };
}
