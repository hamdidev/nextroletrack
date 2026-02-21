"use client";

import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingSwap } from "@/components/ui/loading-swap";

type Session = {
  user?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    emailVerified?: boolean | null;
  } | null;
} | null;

export default function ProfileClient({ session }: { session: Session }) {
  const [name, setName] = useState(session?.user?.name ?? "");
  const [image, setImage] = useState(session?.user?.image ?? "");
  const [isSaving, setIsSaving] = useState(false);

  const email = session?.user?.email ?? "";
  const emailVerified = Boolean(session?.user?.emailVerified);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await authClient.updateUser(
      {
        name: name.trim(),
        image: image.trim() ? image.trim() : null,
      },
      {
        onError: (err) => {
          toast.error(err?.error?.message ?? "Failed to update profile");
        },
        onSuccess: () => {
          toast.success("Profile updated");
        },
      },
    );
    setIsSaving(false);
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your personal information
          </p>
        </div>

        <form
          onSubmit={handleSave}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Name</label>
              <Input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Avatar URL
              </label>
              <Input
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://..."
              />
            </div>
          </div>

          <div className="rounded-lg border border-gray-100 bg-gray-50 p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Email</span>
              <span className="font-medium text-gray-900">{email || "-"}</span>
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-gray-600">Email Verified</span>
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
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
              disabled={isSaving}
            >
              <LoadingSwap isLoading={isSaving}>Save Changes</LoadingSwap>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
