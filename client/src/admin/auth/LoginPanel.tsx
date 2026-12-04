import { useState } from "react";
import { requestAdminOtp, verifyAdminOtp } from "../../api/adminAuth";
import { useContentApi } from "../../context/ContentContext";

export default function LoginPanel() {
  const { completeLogin } = useContentApi();
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [challengeId, setChallengeId] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpEmail, setOtpEmail] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSendOtp = async () => {
    if (!password.trim()) {
      setError("Enter your admin password first.");
      return;
    }
    setSendingOtp(true);
    setError("");
    setMessage("");
    try {
      const data = await requestAdminOtp(password);
      if (data.success && data.challengeId) {
        setChallengeId(data.challengeId);
        setOtpSent(true);
        setOtp("");
        setOtpEmail(data.message.replace(/^OTP sent to /i, "") || "your email");
        setMessage(data.message);
      } else {
        setError(data.message || "Could not send OTP.");
      }
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(axiosErr.response?.data?.message || "Failed to send OTP. Is the server running?");
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeId || !otp.trim()) {
      setError("Enter the OTP from your email.");
      return;
    }
    setVerifyingOtp(true);
    setError("");
    try {
      const data = await verifyAdminOtp(challengeId, otp.trim());
      if (data.success) {
        completeLogin(data.token);
        setPassword("");
        setOtp("");
        setChallengeId("");
        setOtpSent(false);
        setMessage("");
      } else {
        setError(data.message || "OTP verification failed.");
      }
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(axiosErr.response?.data?.message || "OTP verification failed.");
    } finally {
      setVerifyingOtp(false);
    }
  };

  return (
    <div className="admin-root flex items-center justify-center p-6">
      <div className="admin-card w-full max-w-md p-8 space-y-4">
        <h1 className="text-2xl font-bold text-white">Portfolio CMS</h1>
        <p className="text-sm text-[var(--admin-muted)]">
          Sign in with your admin password and email OTP.
        </p>
        <label className="block text-xs text-[var(--admin-muted)]">Password</label>
        <input
          className="admin-input"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {!otpSent ? (
          <button
            type="button"
            disabled={sendingOtp}
            className="admin-btn-primary w-full disabled:opacity-60"
            onClick={() => void handleSendOtp()}
          >
            {sendingOtp ? "Sending OTP…" : "Send OTP to email"}
          </button>
        ) : (
          <form onSubmit={(e) => void handleVerifyOtp(e)} className="space-y-3">
            <p className="text-sm text-[var(--admin-accent)]">
              OTP sent to {otpEmail || "your inbox"}.
            </p>
            <label className="block text-xs text-[var(--admin-muted)]">OTP</label>
            <input className="admin-input" value={otp} onChange={(e) => setOtp(e.target.value)} />
            <button
              type="submit"
              disabled={verifyingOtp}
              className="admin-btn-primary w-full disabled:opacity-60"
            >
              {verifyingOtp ? "Verifying…" : "Verify & sign in"}
            </button>
            <button
              type="button"
              className="admin-btn-ghost w-full"
              disabled={sendingOtp}
              onClick={() => void handleSendOtp()}
            >
              Resend OTP
            </button>
          </form>
        )}
        {message && <p className="text-sm text-green-400">{message}</p>}
        {error && <p className="text-sm text-red-400">{error}</p>}
      </div>
    </div>
  );
}