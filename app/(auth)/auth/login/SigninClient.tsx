"use client";

import { Sparkles, GoogleLogo } from "@/components/Icons";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Button } from "@/components/ui/button";
import { LoadingSwap } from "@/components/ui/loading-swap";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useState } from "react";

const SigninSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type SigninForm = z.infer<typeof SigninSchema>;

export default function SigninClient() {
  const router = useRouter();
  const [verificationEmail, setVerificationEmail] = useState("");
  const [isResending, setIsResending] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);

  const form = useForm<SigninForm>({
    resolver: zodResolver(SigninSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { isSubmitting } = form.formState;

  const handleSignin = async (data: SigninForm) => {
    await authClient.signIn.email(
      {
        email: data.email,
        password: data.password,
        callbackURL: "/dashboard",
      },
      {
        onError: (err) => {
          console.log("SIGNIN ERROR:", err);
          const status = (err as any)?.error?.status ?? (err as any)?.status;
          if (status === 403) {
            setVerificationEmail(data.email);
            setNeedsVerification(true);
            toast.error("Email not verified. Please verify to continue.");
            return;
          }
          toast.error((err as any)?.error?.message ?? "Signin failed");
        },
        onSuccess: () => {
          router.push("/dashboard");
        },
      },
    );
  };

  const handleResend = async () => {
    if (!verificationEmail) return;
    setIsResending(true);
    await authClient.sendVerificationEmail(
      {
        email: verificationEmail,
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

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex flex-col items-center justify-center p-4">
      <div className="mb-8 text-center">
        <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-2xl mx-auto mb-4 shadow-lg shadow-indigo-200">
          T
        </div>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
          NextRoleTrack
        </h1>
        <p className="text-gray-500 mt-2">
          Intelligent Job Application Tracking
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 w-full max-w-md overflow-hidden">
        <div className="p-8">
          <div className="flex items-center gap-2 text-sm font-semibold text-indigo-600 bg-indigo-50 w-fit px-3 py-1 rounded-full mb-6">
            <Sparkles className="w-4 h-4" />
            <span>AI-Powered Career Growth</span>
          </div>

          <h2 className="text-xl font-bold text-gray-800 mb-1">Welcome back</h2>
          <p className="text-sm text-gray-500 mb-6">
            Enter your email below to login to your account
          </p>

          <div className="space-y-4">
            {needsVerification && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                <p className="font-semibold mb-1">Email verification required</p>
                <p className="mb-2">
                  We sent a verification link to{" "}
                  <span className="font-semibold">{verificationEmail}</span>.
                </p>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={isResending}
                  className="text-amber-900 font-semibold hover:underline disabled:opacity-60"
                >
                  {isResending ? "Resending..." : "Resend verification email"}
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() =>
                authClient.signIn.social({
                  provider: "google",
                  callbackURL: "/dashboard",
                })
              }
              className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium py-2.5 rounded-lg transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed group cursor-pointer"
            >
              <GoogleLogo className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span>Sign in with Google</span>
            </button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">
                  Or continue with email
                </span>
              </div>
            </div>

            <Form {...form}>
              <form
                className="space-y-4"
                onSubmit={form.handleSubmit(handleSignin)}
              >
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          {...field}
                          placeholder="name@company.com"
                        />
                      </FormControl>
                      <FormMessage className="text-red-600 text-sm mt-1" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <PasswordInput {...field} placeholder="••••••••" />
                      </FormControl>
                      <FormMessage className="text-red-600 text-sm mt-1" />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-lg shadow-md shadow-indigo-200 transition-all active:scale-95 flex items-center justify-center gap-2 mt-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                  disabled={isSubmitting}
                >
                  <LoadingSwap isLoading={isSubmitting}>
                    Sign In with Email
                  </LoadingSwap>
                </Button>
              </form>
            </Form>
          </div>
        </div>

        <div className="bg-gray-50 px-8 py-4 border-t border-gray-100 text-center">
          <p className="text-sm text-gray-600">
            Don&apos;t have an account?
            <a
              href="/auth/sign-up"
              className="ml-1 font-semibold text-indigo-600 hover:text-indigo-700 hover:underline transition-colors cursor-pointer"
            >
              Sign Up
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
