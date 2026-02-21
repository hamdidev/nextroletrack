"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

export default function VerifyClient() {
  const searchParams = useSearchParams();
  const defaultEmail = searchParams.get("email") || "";
  const error = searchParams.get("error");
  const verified = searchParams.get("verified") === "1";
  const [email, setEmail] = useState(defaultEmail);
  const [isSending, setIsSending] = useState(false);

  const message = useMemo(() => {
    if (error) {
      return "Verification link is invalid or expired. Request a new one.";
    }
    if (verified) {
      return "Your email is verified. You can continue to your dashboard.";
    }
    return "Check your email to verify your account.";
  }, [error, verified]);

  const handleResend = async () => {
    if (!email) return;
    setIsSending(true);
    await authClient.sendVerificationEmail(
      {
        email,
        callbackURL: "/auth/verify?verified=1",
      },
      {
        onError: (err) => {
          toast.error(err?.error?.message ?? "Failed to send verification email");
        },
        onSuccess: () => {
          toast.success("Verification email sent");
        },
      },
    );
    setIsSending(false);
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex flex-col items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 w-full max-w-md overflow-hidden">
        <div className="p-8 space-y-4">
          <div className="text-center">
            <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-2xl mx-auto mb-4 shadow-lg shadow-indigo-200">
              T
            </div>
            <h1 className="text-xl font-bold text-gray-900">Verify your email</h1>
            <p className="text-sm text-gray-500 mt-2">{message}</p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="name@company.com"
            />
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleResend}
              disabled={!email || isSending}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-lg shadow-md shadow-indigo-200 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isSending ? "Sending..." : "Resend Verification Email"}
            </button>
            {verified && (
              <a
                href="/dashboard"
                className="block w-full text-center bg-gray-900 hover:bg-gray-800 text-white font-medium py-2.5 rounded-lg transition-all"
              >
                Go to Dashboard
              </a>
            )}
          </div>

          <div className="text-xs text-gray-500 text-center">
            Verification emails can take a minute. Check spam if you don’t see it.
          </div>
        </div>
      </div>
    </div>
  );
}
