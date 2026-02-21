"use client";

import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import { LoadingSwap } from "@/components/ui/loading-swap";

type Session = {
  user?: {
    email?: string | null;
    emailVerified?: boolean | null;
  } | null;
} | null;

export default function SettingsClient({ session }: { session: Session }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [revokeOtherSessions, setRevokeOtherSessions] = useState(true);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<string | null>(null);

  const email = session?.user?.email ?? "";
  const emailVerified = Boolean(session?.user?.emailVerified);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setIsUpdatingPassword(true);
    await authClient.changePassword(
      {
        currentPassword,
        newPassword,
        revokeOtherSessions,
      },
      {
        onError: (err) => {
          toast.error(err?.error?.message ?? "Failed to change password");
        },
        onSuccess: () => {
          toast.success("Password updated");
          setCurrentPassword("");
          setNewPassword("");
          setConfirmPassword("");
        },
      },
    );
    setIsUpdatingPassword(false);
  };

  const handleResendVerification = async () => {
    if (!email) return;
    setIsResending(true);
    await authClient.sendVerificationEmail(
      {
        email,
        callbackURL: "/auth/verify?verified=1",
      },
      {
        onError: (err) => {
          toast.error(err?.error?.message ?? "Failed to resend email");
        },
        onSuccess: () => {
          toast.success("Verification email sent");
        },
      },
    );
    setIsResending(false);
  };

  const handleExport = (format: "csv" | "json") => {
    window.location.href = `/api/jobs/export?format=${format}`;
  };

  const handleImport = async () => {
    if (!importFile) return;
    setIsImporting(true);
    setImportResult(null);

    const formData = new FormData();
    formData.append("file", importFile);

    try {
      const res = await fetch("/api/jobs/import", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { imported?: number; error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Import failed");
      }
      setImportResult(`Imported ${data.imported ?? 0} jobs`);
      toast.success("Import completed");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Import failed";
      setImportResult(message);
      toast.error(message);
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-sm text-gray-500 mt-1">
            Security, account, and preferences
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Email</h2>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600">Email Address</div>
              <div className="font-medium text-gray-900">{email || "-"}</div>
            </div>
            <span
              className={`text-xs font-semibold px-2 py-1 rounded-full ${
                emailVerified
                  ? "bg-green-100 text-green-700"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              {emailVerified ? "Verified" : "Not verified"}
            </span>
          </div>
          {!emailVerified && email ? (
            <Button
              type="button"
              variant="outline"
              onClick={handleResendVerification}
              disabled={isResending}
              className="w-fit"
            >
              <LoadingSwap isLoading={isResending}>
                Resend verification email
              </LoadingSwap>
            </Button>
          ) : null}
        </div>

        <form
          onSubmit={handlePasswordChange}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4"
        >
          <h2 className="text-lg font-semibold text-gray-900">
            Change Password
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Current Password
              </label>
              <PasswordInput
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                New Password
              </label>
              <PasswordInput
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Confirm New Password
              </label>
              <PasswordInput
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={revokeOtherSessions}
              onChange={(e) => setRevokeOtherSessions(e.target.checked)}
              className="h-4 w-4"
            />
            Sign out from other sessions after changing password
          </label>

          <div className="flex justify-end">
            <Button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
              disabled={isUpdatingPassword}
            >
              <LoadingSwap isLoading={isUpdatingPassword}>
                Update Password
              </LoadingSwap>
            </Button>
          </div>
        </form>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Data Export</h2>
          <p className="text-sm text-gray-500">
            Download your data for backup or migration.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleExport("csv")}
            >
              Export CSV
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleExport("json")}
            >
              Export JSON
            </Button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Data Import</h2>
          <p className="text-sm text-gray-500">
            Import jobs from a CSV export. Required headers: company, title.
          </p>
          <input
            type="file"
            accept=".csv"
            onChange={(e) => setImportFile(e.target.files?.[0] || null)}
            className="text-sm"
          />
          <div className="flex items-center gap-3">
            <Button
              type="button"
              onClick={handleImport}
              disabled={!importFile || isImporting}
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              <LoadingSwap isLoading={isImporting}>Import CSV</LoadingSwap>
            </Button>
            {importResult && (
              <span className="text-xs text-gray-600">{importResult}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
