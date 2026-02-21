import VerifyClient from "./VerifyClient";
import { Suspense } from "react";

export default function VerifyPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#F3F4F6] flex items-center justify-center">
        <div className="w-6 h-6 animate-spin rounded-full border-2 border-gray-300 border-t-gray-500" />
      </div>
    }>
      <VerifyClient />
    </Suspense>
  );
}
