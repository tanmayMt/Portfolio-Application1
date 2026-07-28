/** Shared API base URL for contact form and admin OTP. */
export function getApiBase(): string {
  return (process.env.REACT_APP_API_URL || "http://localhost:9004").replace(/\/$/, "");
}
